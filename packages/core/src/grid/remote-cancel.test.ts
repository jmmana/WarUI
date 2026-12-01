import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type {
  RequestCancelled,
  WindowRequest,
  WindowResult,
} from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i }));

function make(extra: { cancelOutOfRangeRequests?: boolean } = {}) {
  const calls: {
    request: WindowRequest;
    resolve: (r: WindowResult<Row>) => void;
  }[] = [];
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: {
      fetchWindow: (request) =>
        new Promise<WindowResult<Row>>((resolve) =>
          calls.push({ request, resolve }),
        ),
    },
    ...extra,
  });
  const cancelled: RequestCancelled[] = [];
  api.on('requestCancelled', (event) => cancelled.push(event));
  return { api, calls, cancelled };
}

it('gives each request a unique signal and aborts all on dispose', () => {
  const { api, calls, cancelled } = make();
  api.requestWindow(0, 5);
  api.requestWindow(3, 8);
  expect(calls).toHaveLength(2);
  expect(calls[0]?.request.signal).not.toBe(calls[1]?.request.signal);
  api.dispose();
  expect(calls.every((c) => c.request.signal.aborted)).toBe(true);
  expect(cancelled.map((c) => c.reason)).toEqual(['destroyed', 'destroyed']);
});

it('discards late responses of cancelled requests', async () => {
  const { api, calls, cancelled } = make();
  api.requestWindow(0, 5);
  api.cancelPendingRequests();
  expect(cancelled[0]?.reason).toBe('manual');
  calls[0]?.resolve({ rows: rowsFor(0, 5), totalCount: 5 });
  await settle();
  expect(api.getRemoteRow(0)).toBeUndefined();
  expect(api.getTotalCount()).toBeUndefined();
  expect(api.isRemoteLoading()).toBe(false);
});

it('cancels out-of-range requests and re-requests them when back in view', async () => {
  const { api, calls, cancelled } = make();
  api.requestWindow(0, 5);
  api.requestWindow(10, 15);
  expect(cancelled).toEqual([
    { requestId: 1, startIndex: 0, endIndex: 5, reason: 'outOfRange' },
  ]);
  calls[0]?.resolve({ rows: rowsFor(0, 5), totalCount: 100 });
  await settle();
  expect(api.getRemoteRow(0)).toBeUndefined();
  api.requestWindow(0, 5);
  expect(calls).toHaveLength(3);
});

it('keeps requests when cancelOutOfRangeRequests is false', () => {
  const { api, cancelled } = make({ cancelOutOfRangeRequests: false });
  api.requestWindow(0, 5);
  api.requestWindow(10, 15);
  expect(cancelled).toEqual([]);
});

it('cancels pending requests when the sort changes', () => {
  const { api, cancelled, calls } = make();
  api.requestWindow(0, 5);
  api.setSort([{ columnId: 'id', direction: 'desc' }]);
  expect(cancelled.map((c) => c.reason)).toEqual(['modelChanged']);
  expect(calls[0]?.request.signal.aborted).toBe(true);
});

it('does not treat an AbortError as a failure', async () => {
  const fetchWindow = vi.fn(() =>
    Promise.reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
  );
  const api = createGrid<Row>({
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: { fetchWindow },
  });
  const failed = vi.fn();
  api.on('remoteWindowFailed', failed);
  api.requestWindow(0, 5);
  await settle();
  expect(failed).not.toHaveBeenCalled();
  expect(api.isRemoteLoading()).toBe(false);
  api.requestWindow(0, 5);
  expect(fetchWindow).toHaveBeenCalledTimes(2);
});
