import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { RemoteRefreshed, WindowRequest, WindowResult } from './remote.js';

type Row = { id: number; v: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number, v: number): Row[] =>
  Array.from({ length: Math.max(0, end - start) }, (_, i) => ({
    id: start + i,
    v,
  }));

function make(
  extra: { refreshDisplay?: 'staleWhileRevalidate' | 'placeholders' } = {},
  groups = false,
) {
  const state = { version: 0, total: 100 };
  const calls: WindowRequest[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    ...extra,
    remoteSource: {
      fetchWindow: (r): WindowResult<Row> => {
        calls.push(r);
        return {
          rows: rowsFor(
            r.startIndex,
            Math.min(r.endIndex, state.total),
            state.version,
          ),
          totalCount: state.total,
        };
      },
      ...(groups && {
        groupRange: (path: readonly string[]) =>
          path[0] === 'b' ? { startIndex: 10, endIndex: 20 } : undefined,
      }),
    },
  });
  return { api, calls, state };
}
type Harness = ReturnType<typeof make>;
async function visit(h: Harness, blocks: number[]) {
  for (const b of blocks) {
    h.api.requestWindow(b * 10, b * 10 + 10);
    await settle();
  }
}
const staleBlocks = (h: Harness) =>
  h.api
    .getCacheState()
    .blocks.filter((b) => b.stale)
    .map((b) => b.index);

it('refetches only viewport blocks on a visible refresh and the rest when they become visible', async () => {
  const h = make();
  await visit(h, [0, 1, 2]);
  const before = h.calls.length;
  h.state.version = 1;
  h.api.refreshRemote();
  await settle();
  expect(h.calls.slice(before).map((r) => r.startIndex)).toEqual([20]);
  expect(staleBlocks(h)).toEqual([0, 1]);
  expect(h.api.getRemoteRow(0)?.v).toBe(0);
  expect(h.api.getRemoteRow(20)?.v).toBe(1);
  h.api.requestWindow(0, 10);
  await settle();
  expect(h.api.getRemoteRow(0)?.v).toBe(1);
  expect(staleBlocks(h)).toEqual([1]);
});

it('refetches every loaded block on an all refresh', async () => {
  const h = make();
  await visit(h, [0, 1, 2]);
  const before = h.calls.length;
  h.api.refreshRemote({ mode: 'all' });
  await settle();
  expect(
    h.calls
      .slice(before)
      .map((r) => r.startIndex)
      .sort((a, b) => a - b),
  ).toEqual([0, 10, 20]);
  expect(staleBlocks(h)).toEqual([]);
});

it('shows placeholders while refreshing when configured', async () => {
  const h = make({ refreshDisplay: 'placeholders' });
  await visit(h, [0, 1, 2]);
  h.state.version = 1;
  h.api.refreshRemote();
  await Promise.resolve();
  expect(h.api.getPlaceholder(0)?.loadState).toBe('loading');
  expect(h.api.getPlaceholder(25)?.loadState).toBe('loading');
  await settle();
  expect(h.api.getRemoteRow(25)?.v).toBe(1);
  expect(h.api.getPlaceholder(0)?.loadState).toBe('loading');
});

it('supersedes in-flight requests on refresh', async () => {
  const waiting: {
    request: WindowRequest;
    resolve: (result: WindowResult<Row>) => void;
  }[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    remoteSource: {
      fetchWindow: (request) =>
        new Promise<WindowResult<Row>>((resolve) =>
          waiting.push({ request, resolve }),
        ),
    },
  });
  api.requestWindow(0, 10);
  api.refreshRemote();
  await Promise.resolve();
  expect(waiting[0]?.request.signal.aborted).toBe(true);
  expect(waiting).toHaveLength(2);
  waiting[0]?.resolve({ rows: rowsFor(0, 10, 1), totalCount: 10 });
  await settle();
  expect(api.getRemoteRow(0)).toBeUndefined();
  waiting[1]?.resolve({ rows: rowsFor(0, 10, 2), totalCount: 10 });
  await settle();
  expect(api.getRemoteRow(0)?.v).toBe(2);
});

it('coalesces repeated refresh calls into one fetch and one event', async () => {
  const h = make();
  await visit(h, [0, 1, 2]);
  const events: RemoteRefreshed[] = [];
  h.api.on('remoteRefreshed', (e) => events.push(e));
  const before = h.calls.length;
  h.api.refreshRemote();
  h.api.refreshRemote({ mode: 'visible' });
  h.api.refreshRemote();
  expect(h.api.isRemoteRefreshing()).toBe(true);
  await settle();
  expect(h.calls.length - before).toBe(1);
  expect(events).toEqual([
    { mode: 'visible', display: 'staleWhileRevalidate', calls: 3 },
  ]);
  expect(h.api.isRemoteRefreshing()).toBe(false);
});

it('keeps scroll, total and focus identity through a purge', async () => {
  const h = make();
  await visit(h, [0, 1, 2]);
  h.api.setRemoteFocus(14, 'id');
  const scroll = h.api.getState().scroll;
  h.api.refreshRemote({ mode: 'purge' });
  await Promise.resolve();
  expect(h.api.getTotalCount()).toBe(100);
  expect(h.api.getRemoteRow(14)).toBeUndefined();
  expect(h.api.resolveRemoteFocus()).toMatchObject({ index: 14, by: 'index' });
  await settle();
  expect(h.api.getRemoteRow(25)).toBeDefined();
  expect(h.api.getState().scroll).toBe(scroll);
  await visit(h, [1]);
  expect(h.api.resolveRemoteFocus()).toMatchObject({ index: 14, by: 'id' });
});

it('handles a refresh that returns fewer rows than the scroll position', async () => {
  const h = make();
  await visit(h, [0, 1, 2]);
  h.state.total = 15;
  h.api.refreshRemote();
  await settle();
  expect(h.api.getTotalCount()).toBe(15);
  expect(h.api.getRemoteRow(25)).toBeUndefined();
  expect(h.api.getRemoteRow(5)).toBeDefined();
});

it('invalidates only the overlapping blocks of a range', async () => {
  const h = make();
  await visit(h, [0, 1, 2, 3]);
  const before = h.calls.length;
  h.state.version = 1;
  h.api.invalidateRange(10, 25);
  await settle();
  expect(staleBlocks(h)).toEqual([1, 2]);
  expect(h.calls).toHaveLength(before);
  h.api.requestWindow(10, 20);
  await settle();
  expect(h.api.getRemoteRow(10)?.v).toBe(1);
  expect(staleBlocks(h)).toEqual([2]);
});

it('invalidates a group path, even when it is collapsed', async () => {
  const h = make({}, true);
  await visit(h, [0, 1, 2, 3]);
  const before = h.calls.length;
  h.api.invalidateGroup(['b']);
  await settle();
  expect(staleBlocks(h)).toEqual([1]);
  expect(h.calls).toHaveLength(before);
  h.api.requestWindow(10, 20);
  await settle();
  expect(staleBlocks(h)).toEqual([]);
  h.api.invalidateGroup(['unknown']);
  await settle();
  expect(staleBlocks(h)).toEqual([0, 2, 3]);
});

it('validates arguments and requires the remote row model', () => {
  const h = make();
  expect(() => h.api.refreshRemote({ mode: 'x' as never })).toThrow(
    GridConfigError,
  );
  expect(() => h.api.invalidateRange(5, 5)).toThrow(GridConfigError);
  expect(() => h.api.invalidateGroup([])).toThrow(GridConfigError);
  expect(() => make({ refreshDisplay: 'x' as never })).toThrow(GridConfigError);
  const local = createGrid<Row>({ rows: [], columns });
  expect(() => local.refreshRemote()).toThrow(GridConfigError);
});
