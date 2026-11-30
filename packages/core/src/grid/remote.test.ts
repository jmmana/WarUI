import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  computeWindow,
  type RemoteSource,
  type RemoteWindowFailed,
  type RemoteWindowLoaded,
  type WindowRequest,
  type WindowResult,
} from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const make = (
  fetchWindow: RemoteSource<Row>['fetchWindow'],
  extra: { onWarning?: (message: string) => void } = {},
) =>
  createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: { fetchWindow },
    development: true,
    ...extra,
  });
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i }));

it('computes a window from the viewport plus a buffer', () => {
  expect(computeWindow(0, 9, 10)).toEqual({ startIndex: 0, endIndex: 20 });
  expect(computeWindow(50, 59, 10, 100)).toEqual({
    startIndex: 40,
    endIndex: 70,
  });
  expect(computeWindow(95, 99, 10, 100).endIndex).toBe(100);
  expect(() => computeWindow(5, 2, 0)).toThrow(RangeError);
});

it('never fetches indices that are cached and stores rows at their indices', async () => {
  const fetchWindow = vi.fn((request: WindowRequest) => ({
    rows: rowsFor(request.startIndex, request.endIndex),
  }));
  const api = make(fetchWindow);
  api.requestWindow(0, 10);
  await settle();
  expect(fetchWindow).toHaveBeenCalledTimes(1);
  const request = fetchWindow.mock.calls[0]?.[0];
  expect(request).toMatchObject({ startIndex: 0, endIndex: 10 });
  expect(typeof request?.requestId).toBe('number');
  expect(api.getRemoteRow(3)).toEqual({ id: 3 });
  api.requestWindow(5, 15);
  await settle();
  expect(fetchWindow).toHaveBeenCalledTimes(2);
  expect(fetchWindow.mock.calls[1]?.[0]).toMatchObject({
    startIndex: 10,
    endIndex: 15,
  });
  api.requestWindow(0, 15);
  expect(fetchWindow).toHaveBeenCalledTimes(2);
  expect(api.isRemoteLoading()).toBe(false);
});

it('treats a short result without a total as the end of data and ignores extra rows', async () => {
  const onWarning = vi.fn();
  const short = make(() => ({ rows: rowsFor(0, 7) }), { onWarning });
  short.requestWindow(0, 10);
  await settle();
  expect(short.getRemoteRowCount()).toBe(7);
  const fetchWindow = vi.fn(() => ({ rows: rowsFor(0, 7) }));
  const more = make(() => ({ rows: rowsFor(0, 20), totalCount: 50 }), {
    onWarning,
  });
  more.requestWindow(0, 10);
  await settle();
  expect(onWarning).toHaveBeenCalledOnce();
  expect(more.getRemoteRow(9)).toEqual({ id: 9 });
  expect(more.getRemoteRow(10)).toBeUndefined();
  expect(more.getRemoteRowCount()).toBe(50);
  expect(fetchWindow).not.toHaveBeenCalled();
});

it('emits remoteWindowLoaded for sync sources and an empty dataset', async () => {
  const api = make(() => ({ rows: [], totalCount: 0 }));
  const loaded: RemoteWindowLoaded[] = [];
  api.on('remoteWindowLoaded', (event) => loaded.push(event));
  api.requestWindow(0, 10);
  expect(api.isRemoteLoading()).toBe(true);
  await settle();
  expect(loaded).toHaveLength(1);
  expect(loaded[0]).toMatchObject({
    startIndex: 0,
    endIndex: 10,
    rowCount: 0,
    totalCount: 0,
  });
  expect(api.getRemoteRowCount()).toBe(0);
});

it('emits remoteWindowFailed for rejections and sync throws without throwing', async () => {
  const failures: RemoteWindowFailed[] = [];
  const problem = new Error('offline');
  let mode = 0;
  const api = make((): WindowResult<Row> => {
    if (mode++ === 0) throw problem;
    return Promise.reject(problem) as unknown as WindowResult<Row>;
  });
  api.on('remoteWindowFailed', (event) => failures.push(event));
  expect(() => api.requestWindow(0, 5)).not.toThrow();
  await settle();
  api.requestWindow(0, 5);
  await settle();
  expect(failures).toHaveLength(2);
  expect(failures[0]).toMatchObject({
    startIndex: 0,
    endIndex: 5,
    error: problem,
  });
  expect(api.isRemoteLoading()).toBe(false);
});

it('discards responses that arrive after a reset', async () => {
  let finish: ((value: WindowResult<Row>) => void) | undefined;
  let signal: AbortSignal | undefined;
  const loaded = vi.fn();
  const api = make((request) => {
    signal = request.signal;
    return new Promise<WindowResult<Row>>((resolve) => {
      finish = resolve;
    });
  });
  api.on('remoteWindowLoaded', loaded);
  api.requestWindow(0, 5);
  api.resetRemote();
  expect(signal?.aborted).toBe(true);
  finish?.({ rows: rowsFor(0, 5) });
  await settle();
  expect(loaded).not.toHaveBeenCalled();
  expect(api.getRemoteRow(0)).toBeUndefined();
  expect(api.isRemoteLoading()).toBe(false);
});

it('validates remote configuration and window ranges', () => {
  expect(() =>
    createGrid<Row>({ rows: [], columns, rowModel: 'remote' }),
  ).toThrow(GridConfigError);
  const local = createGrid<Row>({ rows: [], columns });
  expect(() => local.requestWindow(0, 1)).toThrow(GridConfigError);
  const api = make(() => ({ rows: [] }));
  expect(() => api.requestWindow(2, 2)).toThrow(GridConfigError);
  expect(() => api.requestWindow(0.5, 3)).toThrow(GridConfigError);
});
