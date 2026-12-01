import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type { RemoteFocusRestore } from './remote.js';

type Row = { id: string | number };
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const base = (): Row[] =>
  Array.from({ length: 30 }, (_, i) => ({ id: `r${i}` }));

function make(
  data: () => Row[],
  extra: { withId?: boolean; onWarning?: (m: string) => void } = {},
) {
  const { withId = true, onWarning = () => undefined } = extra;
  return createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
    rowModel: 'remote',
    blockSize: 10,
    development: true,
    onWarning,
    ...(withId && { getRowId: (row: Row) => row.id }),
    remoteSource: {
      fetchWindow: (r) => ({
        rows: data().slice(r.startIndex, r.endIndex),
        totalCount: 30,
      }),
    },
  });
}

it('keeps selection by id after blocks are evicted and reloaded', async () => {
  const api = make(base);
  api.on('blockEvicted', () => undefined);
  api.requestWindow(0, 10);
  await settle();
  api.setSelection(['r3']);
  api.requestWindow(10, 20);
  await settle();
  api.requestWindow(20, 30);
  await settle();
  expect(api.getRowNodeById('r3')).toBeDefined();
  const small = createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
    rowModel: 'remote',
    blockSize: 10,
    maxCachedBlocks: 1,
    getRowId: (row) => row.id,
    remoteSource: {
      fetchWindow: (r) => ({
        rows: base().slice(r.startIndex, r.endIndex),
        totalCount: 30,
      }),
    },
  });
  for (const b of [0, 1, 2]) {
    small.requestWindow(b * 10, b * 10 + 10);
    await settle();
    if (b === 0) small.setSelection(['r3']);
  }
  expect(small.getRowNodeById('r3')).toBeUndefined();
  expect(small.getState().selection.rowIds).toEqual(['r3']);
  small.requestWindow(0, 10);
  await settle();
  expect(small.getRowNodeById('r3')).toEqual({
    id: 'r3',
    index: 3,
    data: { id: 'r3' },
  });
});

it('returns undefined for rows that are not loaded', async () => {
  const api = make(base);
  expect(api.getRowNodeById('r1')).toBeUndefined();
  api.requestWindow(0, 10);
  await settle();
  expect(api.getRowNodeById('r1')?.index).toBe(1);
  expect(api.getRowNodeById('r25')).toBeUndefined();
});

it('warns about duplicate ids and keeps the first occurrence', async () => {
  const onWarning = vi.fn();
  const api = make(() => [{ id: 'a' }, { id: 'b' }, { id: 'a' }], {
    onWarning,
  });
  api.requestWindow(0, 3);
  await settle();
  expect(onWarning).toHaveBeenCalledWith(
    expect.stringContaining('duplicateRowId'),
  );
  expect(api.getRowNodeById('a')?.index).toBe(0);
  expect(api.getRemoteRow(2)).toEqual({ id: 'a' });
});

it('treats numeric and string ids as the same id', async () => {
  const onWarning = vi.fn();
  const api = make(() => [{ id: 1 }, { id: '1' }], { onWarning });
  api.requestWindow(0, 2);
  await settle();
  expect(onWarning).toHaveBeenCalledWith(
    expect.stringContaining('duplicateRowId'),
  );
  expect(api.getRowNodeById('1')?.index).toBe(0);
});

it('falls back to index identity when getRowId returns no id', async () => {
  const onWarning = vi.fn();
  const api = make(
    () => [{ id: 'a' }, { id: undefined as unknown as string }],
    { onWarning },
  );
  api.requestWindow(0, 2);
  await settle();
  expect(onWarning).toHaveBeenCalledWith(
    expect.stringContaining('invalidRowId'),
  );
  expect(api.getRowNodeById('1')?.index).toBe(1);
});

it('uses index identity without getRowId', async () => {
  const api = make(base, { withId: false });
  api.requestWindow(0, 10);
  await settle();
  expect(api.getRowNodeById('4')?.data).toEqual({ id: 'r4' });
});

it('restores focus by id first, then by index', async () => {
  let data = base();
  const api = make(() => data);
  api.requestWindow(0, 10);
  await settle();
  expect(api.resolveRemoteFocus()).toBeUndefined();
  api.setRemoteFocus(4, 'id');
  data = [...base()].reverse();
  api.resetRemote();
  api.requestWindow(0, 30);
  await settle();
  let focus: RemoteFocusRestore | undefined = api.resolveRemoteFocus();
  expect(focus).toMatchObject({ index: 25, by: 'id', id: 'r4' });
  api.resetRemote();
  focus = api.resolveRemoteFocus();
  expect(focus).toMatchObject({ index: 4, by: 'index' });
  expect(() => api.setRemoteFocus(-1, 'id')).toThrow();
  expect(() => api.setRemoteFocus(1, 'nope')).toThrow();
});
