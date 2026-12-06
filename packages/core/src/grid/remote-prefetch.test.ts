import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { PrefetchIssued, WindowRequest, WindowResult } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: Math.max(0, end - start) }, (_, i) => ({
    id: start + i,
  }));

function make(
  extra: {
    prefetchBlocks?: number;
    prefetchDirectionAware?: boolean;
    maxCachedBlocks?: number;
  },
  total = 1000,
) {
  const calls: WindowRequest[] = [];
  const issued: PrefetchIssued[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    remoteSource: {
      fetchWindow: (r): WindowResult<Row> => {
        calls.push(r);
        return {
          rows: rowsFor(r.startIndex, Math.min(r.endIndex, total)),
          totalCount: total,
        };
      },
    },
    onPrefetchIssued: (info) => issued.push(info),
    ...extra,
  });
  return { api, calls, issued };
}

it('prefetches the next block with prefetch priority', async () => {
  const { api, calls, issued } = make({ prefetchBlocks: 1 });
  api.requestWindow(0, 10);
  await settle();
  expect(calls.map((c) => [c.startIndex, c.priority])).toEqual([
    [0, 'visible'],
    [10, 'prefetch'],
  ]);
  expect(issued).toHaveLength(1);
  expect(issued[0]).toMatchObject({
    blockIndex: 1,
    startIndex: 10,
    direction: 'down',
  });
  expect(api.getRemoteRow(15)).toEqual({ id: 15 });
});

it('issues no prefetch requests when prefetchBlocks is 0', async () => {
  const { api, calls, issued } = make({ prefetchBlocks: 0 });
  api.requestWindow(0, 10);
  await settle();
  expect(calls.every((c) => c.priority === 'visible')).toBe(true);
  expect(issued).toHaveLength(0);
});

it('never prefetches beyond a known totalCount', async () => {
  const { api, calls } = make({ prefetchBlocks: 5 }, 25);
  api.requestWindow(0, 10);
  await settle();
  expect(calls.map((c) => c.startIndex).sort((a, b) => a - b)).toEqual([
    0, 10, 20,
  ]);
});

it('stops prefetching once the end is known without a total', async () => {
  const calls: WindowRequest[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    prefetchBlocks: 3,
    remoteSource: {
      fetchWindow: (r) => {
        calls.push(r);
        return { rows: rowsFor(r.startIndex, r.startIndex + 5) };
      },
    },
  });
  api.requestWindow(0, 10);
  await settle();
  expect(calls).toHaveLength(1);
});

it('waits for pending visible requests before prefetching', async () => {
  const calls: WindowRequest[] = [];
  const resolvers: (() => void)[] = [];
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    prefetchBlocks: 1,
    remoteSource: {
      fetchWindow: (r) =>
        new Promise<WindowResult<Row>>((resolve) => {
          calls.push(r);
          resolvers.push(() =>
            resolve({
              rows: rowsFor(r.startIndex, r.endIndex),
              totalCount: 1000,
            }),
          );
        }),
    },
  });
  api.requestWindow(0, 10);
  await settle();
  expect(calls).toHaveLength(1);
  resolvers[0]?.();
  await settle();
  expect(calls.map((c) => c.priority)).toEqual(['visible', 'prefetch']);
});

it('moves prefetch upward when the scroll direction reverses', async () => {
  const { api, issued } = make({ prefetchBlocks: 1 });
  api.requestWindow(0, 10);
  await settle();
  api.requestWindow(50, 60);
  await settle();
  expect(issued.at(-1)).toMatchObject({ blockIndex: 6, direction: 'down' });
  api.requestWindow(30, 40);
  await settle();
  expect(issued.at(-1)).toMatchObject({ blockIndex: 2, direction: 'up' });
});

it('always prefetches downward when not direction aware', async () => {
  const { api, issued } = make({
    prefetchBlocks: 1,
    prefetchDirectionAware: false,
  });
  api.requestWindow(50, 60);
  await settle();
  api.requestWindow(30, 40);
  await settle();
  expect(issued.every((i) => i.direction === 'down')).toBe(true);
});

it('caps prefetch depth by maxCachedBlocks', async () => {
  const { api, calls } = make({ prefetchBlocks: 5, maxCachedBlocks: 2 });
  api.requestWindow(0, 10);
  await settle();
  expect(calls.map((c) => c.startIndex).sort((a, b) => a - b)).toEqual([
    0, 10, 20,
  ]);
  expect(api.getCacheState().blocks.filter((b) => !b.protected).length).toBe(2);
});

it('validates the options', () => {
  const base = {
    rows: [],
    columns,
    rowModel: 'remote' as const,
    remoteSource: { fetchWindow: () => ({ rows: [] }) },
  };
  expect(() => createGrid<Row>({ ...base, prefetchBlocks: 1 })).toThrow(
    'requires blockSize',
  );
  expect(() =>
    createGrid<Row>({ ...base, blockSize: 10, prefetchBlocks: -1 }),
  ).toThrow(GridConfigError);
  expect(() =>
    createGrid<Row>({
      ...base,
      blockSize: 10,
      prefetchDirectionAware: 'x' as unknown as boolean,
    }),
  ).toThrow(GridConfigError);
});
