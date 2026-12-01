import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { WindowRequest, WindowResult } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: Math.max(0, end - start) }, (_, i) => ({
    id: start + i,
  }));
const make = (
  fetchWindow: (
    request: WindowRequest,
  ) => WindowResult<Row> | Promise<WindowResult<Row>>,
  extra: { blockSize?: number; infiniteGrowthRows?: number } = {
    blockSize: 10,
  },
) =>
  createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: { fetchWindow },
    ...extra,
  });

it('aligns every request to block boundaries', async () => {
  const calls: [number, number][] = [];
  const api = make((r) => {
    calls.push([r.startIndex, r.endIndex]);
    return { rows: rowsFor(r.startIndex, r.endIndex) };
  });
  api.requestWindow(5, 25);
  await settle();
  expect(calls).toEqual([
    [0, 10],
    [10, 20],
    [20, 30],
  ]);
});

it('finalises the count on a short block and fires endOfDataReached once', async () => {
  const calls: number[] = [];
  const api = make((r) => {
    calls.push(r.startIndex);
    return { rows: rowsFor(r.startIndex, Math.min(r.endIndex, 25)) };
  });
  const ended = vi.fn();
  api.on('endOfDataReached', ended);
  api.requestWindow(0, 30);
  await settle();
  expect(api.getTotalCount()).toBe(25);
  expect(api.getCountKind()).toBe('exact');
  expect(api.getScrollableRowCount()).toBe(25);
  api.requestWindow(0, 40);
  await settle();
  expect(calls).toHaveLength(3);
  expect(ended).toHaveBeenCalledOnce();
  expect(ended).toHaveBeenCalledWith({ totalCount: 25 });
});

it('ends on an empty block when the total is a multiple of the block size', async () => {
  const calls: number[] = [];
  const api = make((r) => {
    calls.push(r.startIndex);
    return { rows: rowsFor(r.startIndex, Math.min(r.endIndex, 20)) };
  });
  const ended = vi.fn();
  api.on('endOfDataReached', ended);
  api.requestWindow(0, 30);
  await settle();
  expect(calls).toEqual([0, 10, 20]);
  expect(api.getTotalCount()).toBe(20);
  expect(ended).toHaveBeenCalledOnce();
});

it('finalises the count with isLastBlock on a full block', async () => {
  const api = make((r) => ({
    rows: rowsFor(r.startIndex, r.endIndex),
    isLastBlock: r.endIndex >= 30,
  }));
  api.requestWindow(0, 30);
  await settle();
  expect(api.getTotalCount()).toBe(30);
  expect(api.getCountKind()).toBe('exact');
});

it('requests cursor blocks in order during a far jump', async () => {
  const calls: WindowRequest[] = [];
  const api = make((r) => {
    calls.push(r);
    return {
      rows: rowsFor(r.startIndex, r.endIndex),
      nextCursor: `c${r.endIndex}`,
    };
  });
  api.requestWindow(0, 10);
  await settle();
  api.requestWindow(35, 45);
  await settle();
  expect(calls.map((r) => r.startIndex)).toEqual([0, 10, 20, 30, 40]);
  expect(calls.map((r) => r.cursor)).toEqual([
    undefined,
    'c10',
    'c20',
    'c30',
    'c40',
  ]);
});

it('restarts from the last valid cursor after a failure', async () => {
  const calls: WindowRequest[] = [];
  let fail = true;
  const api = make((r) => {
    calls.push(r);
    if (r.startIndex === 10 && fail) {
      fail = false;
      throw new Error('expired');
    }
    return {
      rows: rowsFor(r.startIndex, r.endIndex),
      nextCursor: `c${r.endIndex}`,
    };
  });
  api.requestWindow(0, 10);
  await settle();
  api.requestWindow(15, 25);
  await settle();
  api.requestWindow(15, 25);
  await settle();
  expect(calls.filter((r) => r.startIndex === 10).map((r) => r.cursor)).toEqual(
    ['c10', 'c10'],
  );
  expect(calls.at(-1)?.startIndex).toBe(20);
});

it('adds a growth zone while the total is unknown and validates options', async () => {
  const api = make(
    (r) => ({ rows: rowsFor(r.startIndex, Math.min(r.endIndex, 25)) }),
    { blockSize: 10, infiniteGrowthRows: 5 },
  );
  expect(api.getScrollableRowCount()).toBe(5);
  api.requestWindow(0, 10);
  await settle();
  expect(api.getScrollableRowCount()).toBe(15);
  expect(() => make(() => ({ rows: [] }), { blockSize: 0 })).toThrow(
    GridConfigError,
  );
  expect(() =>
    make(() => ({ rows: [] }), { blockSize: 10, infiniteGrowthRows: -1 }),
  ).toThrow(GridConfigError);
  api.resetRemote();
  expect(api.getScrollableRowCount()).toBe(5);
});
