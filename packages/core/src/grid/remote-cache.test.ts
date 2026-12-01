import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { BlockEvicted, WindowRequest, WindowResult } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i }));

function make(
  extra: {
    maxCachedBlocks?: number;
    evictionPolicy?: 'lru' | 'distance';
    protectBlock?: (info: { index: number }) => boolean;
  } = { maxCachedBlocks: 2 },
) {
  const calls: WindowRequest[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    remoteSource: {
      fetchWindow: (r): WindowResult<Row> => {
        calls.push(r);
        return { rows: rowsFor(r.startIndex, r.endIndex), totalCount: 1000 };
      },
    },
    ...extra,
  });
  const evicted: BlockEvicted[] = [];
  api.on('blockEvicted', (e) => evicted.push(e));
  return { api, calls, evicted };
}
async function visit(api: ReturnType<typeof make>['api'], blocks: number[]) {
  for (const b of blocks) {
    api.requestWindow(b * 10, b * 10 + 10);
    await settle();
  }
}

it('evicts the least recently used unprotected block and refetches it', async () => {
  const { api, calls, evicted } = make();
  await visit(api, [0, 1, 2, 3]);
  expect(evicted.map((e) => e.index)).toEqual([0]);
  expect(api.getRemoteRow(0)).toBeUndefined();
  expect(api.getPlaceholder(0)?.loadState).toBe('loading');
  const before = calls.length;
  await visit(api, [0]);
  expect(calls.length).toBe(before + 1);
  expect(calls.at(-1)?.startIndex).toBe(0);
  expect(api.getRemoteRow(0)).toEqual({ id: 0 });
});

it('reports index, state and lastAccess for each block and never evicts the viewport', async () => {
  const { api } = make();
  await visit(api, [0, 1, 2]);
  const state = api.getCacheState();
  expect(state.maxCachedBlocks).toBe(2);
  expect(state.blocks.map((b) => b.index)).toEqual([0, 1, 2]);
  expect(state.blocks.every((b) => b.state === 'loaded')).toBe(true);
  expect(state.blocks[2]?.protected).toBe(true);
  expect(state.blocks[2]!.lastAccess).toBeGreaterThan(
    state.blocks[0]!.lastAccess,
  );
  expect(state.blocks.filter((b) => !b.protected).length).toBeLessThanOrEqual(
    2,
  );
});

it('keeps blocks selected by protectBlock', async () => {
  const { api, evicted } = make({
    maxCachedBlocks: 2,
    protectBlock: (info) => info.index === 0,
  });
  await visit(api, [0, 1, 2, 3, 4]);
  expect(evicted.map((e) => e.index)).not.toContain(0);
  expect(api.getRemoteRow(0)).toEqual({ id: 0 });
});

it('supports the distance policy', async () => {
  const { api, evicted } = make({
    maxCachedBlocks: 2,
    evictionPolicy: 'distance',
  });
  await visit(api, [5, 4, 3, 2]);
  // Block 0 is loaded first to learn the pagination mode, then it is farthest away.
  expect(evicted[0]?.index).toBe(0);
  expect(evicted[0]?.policy).toBe('distance');
});

it('warns when the viewport spans more blocks than the limit', async () => {
  const warn = vi.fn();
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    maxCachedBlocks: 1,
    development: true,
    onWarning: warn,
    remoteSource: {
      fetchWindow: (r) => ({ rows: rowsFor(r.startIndex, r.endIndex) }),
    },
  });
  api.requestWindow(0, 30);
  await settle();
  expect(warn).toHaveBeenCalledOnce();
  expect(api.getRemoteRow(5)).toEqual({ id: 5 });
  expect(api.getRemoteRow(25)).toEqual({ id: 25 });
});

it('validates the options', () => {
  const base = {
    rows: [],
    columns,
    rowModel: 'remote' as const,
    remoteSource: { fetchWindow: () => ({ rows: [] }) },
  };
  expect(() =>
    createGrid<Row>({ ...base, blockSize: 10, maxCachedBlocks: 0 }),
  ).toThrow(GridConfigError);
  expect(() => createGrid<Row>({ ...base, maxCachedBlocks: 3 })).toThrow(
    'requires blockSize',
  );
  expect(() =>
    createGrid<Row>({
      ...base,
      blockSize: 10,
      evictionPolicy: 'x' as unknown as 'lru',
    }),
  ).toThrow(GridConfigError);
});
