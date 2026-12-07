import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type { BlockFailed } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function make(extra: { errorRowRenderer?: never } | object = {}) {
  const calls: number[] = [];
  const state = { broken: true, message: 'Timeout' as unknown };
  const onBlockFailed = vi.fn<(info: BlockFailed) => void>();
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    onBlockFailed,
    remoteSource: {
      fetchWindow: (request) => {
        calls.push(request.startIndex);
        if (state.broken && request.startIndex === 20)
          throw new Error(String(state.message));
        return {
          rows: Array.from(
            { length: request.endIndex - request.startIndex },
            (_, i) => ({ id: request.startIndex + i }),
          ),
          totalCount: 40,
        };
      },
    },
    ...extra,
  });
  return { api, calls, state, onBlockFailed };
}

it('isolates a failed block from the others', async () => {
  const { api, onBlockFailed } = make();
  api.requestWindow(0, 40);
  await settle();
  expect(api.getRemoteRow(5)).toEqual({ id: 5 });
  expect(api.getRemoteRow(35)).toEqual({ id: 35 });
  expect(api.getRemoteRow(25)).toBeUndefined();
  expect(api.getRemoteRowNode(25).loadState).toBe('error');
  expect(api.getRemoteRowNode(5).loadState).toBe('loaded');
  const bands = api.getErrorBands();
  expect(bands).toHaveLength(1);
  expect(bands[0]).toMatchObject({
    index: 2,
    startIndex: 20,
    endIndex: 30,
    message: 'Timeout',
    retryLabel: 'Retry loading rows 21 to 30',
    role: 'alert',
  });
  expect(onBlockFailed).toHaveBeenCalledTimes(1);
  expect(onBlockFailed.mock.calls[0]?.[0].blockIndex).toBe(2);
});

it('retries only the requested block, then all failed blocks', async () => {
  const { api, calls, state } = make();
  api.requestWindow(0, 40);
  await settle();
  calls.length = 0;
  state.broken = false;
  expect(api.retryBlock(1)).toBe(false);
  expect(calls).toEqual([]);
  expect(api.retryBlock(2)).toBe(true);
  await settle();
  expect(calls).toEqual([20]);
  expect(api.getRemoteRow(25)).toEqual({ id: 25 });
  expect(api.getErrorBands()).toEqual([]);
  expect(api.retryFailedBlocks()).toBe(0);
});

it('retryFailedBlocks re-requests every failed block', async () => {
  const calls: number[] = [];
  let broken = true;
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    blockSize: 10,
    remoteSource: {
      fetchWindow: (request) => {
        calls.push(request.startIndex);
        if (request.startIndex >= 10 && broken) throw new Error('bad');
        return {
          rows: Array.from(
            { length: request.endIndex - request.startIndex },
            (_, i) => ({ id: request.startIndex + i }),
          ),
          totalCount: 30,
        };
      },
    },
  });
  api.requestWindow(0, 30);
  await settle();
  expect(api.getErrorBands().map((b) => b.index)).toEqual([1, 2]);
  calls.length = 0;
  broken = false;
  expect(api.retryFailedBlocks()).toBe(2);
  await settle();
  expect(calls.sort()).toEqual([10, 20]);
  expect(api.getErrorBands()).toEqual([]);
});

it('keeps server messages as text and supports a custom renderer', async () => {
  const { api, state } = make({
    errorRowRenderer: ({ blockIndex, message }: never) =>
      `Custom ${String(blockIndex)} ${String(message)}`,
  });
  state.message = '<img src=x onerror=alert(1)>';
  api.requestWindow(0, 40);
  await settle();
  const band = api.getErrorBands()[0];
  expect(band?.message).toBe('<img src=x onerror=alert(1)>');
  expect(band?.text).toBe('Custom 2 <img src=x onerror=alert(1)>');
});

it('forgets the error on reset and ignores grids without blocks', async () => {
  const { api } = make();
  api.requestWindow(0, 40);
  await settle();
  expect(api.getErrorBands()).toHaveLength(1);
  api.resetRemote();
  expect(api.getErrorBands()).toEqual([]);
  const plain = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: { fetchWindow: () => ({ rows: [] }) },
  });
  expect(plain.retryFailedBlocks()).toBe(0);
  expect(plain.getErrorBands()).toEqual([]);
});
