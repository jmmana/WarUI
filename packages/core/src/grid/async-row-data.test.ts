import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createOverlay } from './overlay.js';
import { createRowDataLoader } from './async-row-data.js';

type Row = { id: number };
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (row) => row.id,
  });
const tick = () => new Promise((resolve) => setTimeout(resolve));
function deferred() {
  const calls: {
    signal: AbortSignal;
    resolve: (rows: Row[]) => void;
    reject: (e: unknown) => void;
  }[] = [];
  const loader = (signal: AbortSignal) =>
    new Promise<Row[]>((resolve, reject) => {
      calls.push({ signal, resolve, reject });
    });
  return { calls, loader };
}

it('ignores a stale resolution and aborts the superseded signal', async () => {
  const api = make();
  const { calls, loader } = deferred();
  const loaded = vi.fn();
  const cancelled = vi.fn();
  const ctl = createRowDataLoader(api, {
    rowDataLoader: loader,
    onRowDataLoaded: loaded,
    onRowDataLoadCancelled: cancelled,
  });
  ctl.reload();
  ctl.reload();
  expect(calls[0]?.signal.aborted).toBe(true);
  expect(calls[1]?.signal.aborted).toBe(true);
  expect(cancelled).toHaveBeenCalledWith({ requestId: 1 });
  calls[2]?.resolve([{ id: 3 }]);
  calls[1]?.resolve([{ id: 2 }]);
  calls[0]?.resolve([{ id: 1 }]);
  await tick();
  expect(api.getVisibleRows()).toEqual([{ id: 3 }]);
  expect(loaded).toHaveBeenCalledOnce();
  expect(ctl.isBusy()).toBe(false);
});

it('drives the loading overlay and fires start and loaded events', async () => {
  const api = make();
  const overlay = createOverlay(api, { loadingDelayMs: 0 });
  const { calls, loader } = deferred();
  const order: string[] = [];
  const ctl = createRowDataLoader(api, {
    rowDataLoader: loader,
    overlay,
    onRowDataLoadStart: () => order.push('start'),
    onRowDataLoaded: (e) => order.push(`loaded ${e.rowCount}`),
  });
  expect(overlay.getOverlay()).toBe('loading');
  expect(ctl.isBusy()).toBe(true);
  calls[0]?.resolve([{ id: 1 }]);
  await tick();
  expect(overlay.getOverlay()).toBe('none');
  expect(order).toEqual(['start', 'loaded 1']);
});

it('routes rejections and synchronous throws to the error callback', async () => {
  const api = make();
  const onError = vi.fn();
  const problem = new Error('x');
  createRowDataLoader(api, {
    rowDataLoader: () => {
      throw problem;
    },
    onRowDataLoadError: onError,
  });
  expect(onError).toHaveBeenCalledWith({ requestId: 1, error: problem });
  const { calls, loader } = deferred();
  const ctl = createRowDataLoader(api, {
    rowDataLoader: loader,
    onRowDataLoadError: onError,
  });
  calls[0]?.reject(problem);
  await tick();
  expect(ctl.getState().error).toBe(problem);
  expect(onError).toHaveBeenCalledTimes(2);
});

it('handles a synchronous loader and a non-array result', () => {
  const api = make();
  const warn = vi.fn();
  createRowDataLoader(api, { rowDataLoader: () => [{ id: 1 }] });
  expect(api.getVisibleRows()).toEqual([{ id: 1 }]);
  createRowDataLoader(api, {
    rowDataLoader: () => 5 as unknown as Row[],
    development: true,
    onWarning: warn,
  });
  expect(api.getVisibleRows()).toEqual([]);
  expect(warn).toHaveBeenCalledOnce();
});

it('fires no callbacks when the grid is destroyed mid-request', async () => {
  const api = make();
  const { calls, loader } = deferred();
  const loaded = vi.fn();
  const cancelled = vi.fn();
  createRowDataLoader(api, {
    rowDataLoader: loader,
    onRowDataLoaded: loaded,
    onRowDataLoadCancelled: cancelled,
  });
  api.dispose();
  expect(calls[0]?.signal.aborted).toBe(true);
  calls[0]?.resolve([{ id: 1 }]);
  await tick();
  expect(loaded).not.toHaveBeenCalled();
  expect(cancelled).not.toHaveBeenCalled();
});

it('binds a promise and ignores the same in-flight promise passed twice', async () => {
  const api = make();
  const start = vi.fn();
  const promise = Promise.resolve([{ id: 7 }]);
  const ctl = createRowDataLoader(api, {
    rowData: promise,
    onRowDataLoadStart: start,
  });
  ctl.setRowData(promise);
  expect(start).toHaveBeenCalledOnce();
  await tick();
  expect(api.getVisibleRows()).toEqual([{ id: 7 }]);
});
