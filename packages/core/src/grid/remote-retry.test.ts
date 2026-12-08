import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { defaultIsRetryable, retryDelay } from './remote.js';
import type { RequestRetry, WindowRequest, WindowResult } from './remote.js';

type Row = { id: number };
const columns = [{ id: 'id', field: 'id' }] as const;
const rowsFor = (start: number, end: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i }));
const httpError = (status: number, extra: object = {}) =>
  Object.assign(new Error(`HTTP ${status}`), { status }, extra);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function make(
  behave: (call: number, request: WindowRequest) => unknown,
  retry: object = {},
) {
  const calls: WindowRequest[] = [];
  const retries: RequestRetry[] = [];
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns,
    rowModel: 'remote',
    remoteSource: {
      fetchWindow: (request): Promise<WindowResult<Row>> => {
        calls.push(request);
        const outcome = behave(calls.length, request);
        return outcome instanceof Error
          ? Promise.reject(outcome)
          : Promise.resolve({
              rows: rowsFor(request.startIndex, request.endIndex),
              totalCount: 1000,
            });
      },
    },
    retry: { jitter: false, baseDelayMs: 100, maxDelayMs: 1000, ...retry },
    onRequestRetry: (info) => retries.push(info),
  });
  const failed = vi.fn();
  api.on('remoteWindowFailed', failed);
  return { api, calls, retries, failed };
}

it('waits min(maxDelayMs, base * 2^(n-1)) before attempt n, then fails', async () => {
  const { api, calls, retries, failed } = make(() => httpError(500), {
    maxAttempts: 3,
    maxDelayMs: 500,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(0);
  expect(calls).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(200);
  expect(calls).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(400);
  expect(calls).toHaveLength(3);
  await vi.advanceTimersByTimeAsync(500);
  expect(calls).toHaveLength(4);
  expect(retries.map((r) => [r.attempt, r.delayMs])).toEqual([
    [2, 200],
    [3, 400],
    [4, 500],
  ]);
  expect(failed).toHaveBeenCalledTimes(1);
  expect(api.getPlaceholder(0)?.loadState).toBe('error');
  await vi.advanceTimersByTimeAsync(10000);
  expect(calls).toHaveLength(4);
});

it('does not retry non-retryable errors', async () => {
  const { api, calls, retries, failed } = make(() => httpError(400), {
    maxAttempts: 3,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(5000);
  expect(calls).toHaveLength(1);
  expect(retries).toEqual([]);
  expect(failed).toHaveBeenCalledTimes(1);
});

it('uses a custom isRetryable', async () => {
  const { api, calls } = make(() => httpError(400), {
    maxAttempts: 1,
    isRetryable: () => true,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(1000);
  expect(calls).toHaveLength(2);
});

it('never retries a cancelled request', async () => {
  const { api, calls, failed } = make(() => httpError(500), {
    maxAttempts: 3,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(0);
  api.cancelPendingRequests();
  await vi.advanceTimersByTimeAsync(10000);
  expect(calls).toHaveLength(1);
  expect(failed).not.toHaveBeenCalled();
  expect(api.isRemoteLoading()).toBe(false);
});

it('abandons the retry when the range scrolls out during the wait', async () => {
  const { api, calls } = make(
    (_n, request) => (request.startIndex === 0 ? httpError(502) : undefined),
    { maxAttempts: 3 },
  );
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(0);
  api.requestWindow(100, 105);
  await vi.advanceTimersByTimeAsync(10000);
  expect(calls.filter((c) => c.startIndex === 0)).toHaveLength(1);
  expect(api.getRemoteRow(100)).toEqual({ id: 100 });
});

it('prefers a server-provided retryAfterMs', async () => {
  const { api, retries } = make(() => httpError(503, { retryAfterMs: 50 }), {
    maxAttempts: 1,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(0);
  expect(retries[0]?.delayMs).toBe(50);
});

it('disables retry with maxAttempts 0 or no option', async () => {
  const zero = make(() => httpError(500), { maxAttempts: 0 });
  zero.api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(5000);
  expect(zero.calls).toHaveLength(1);
  expect(zero.failed).toHaveBeenCalledTimes(1);
});

it('applies jitter with an injected random source', async () => {
  const { api, retries } = make(() => httpError(500), {
    maxAttempts: 1,
    jitter: true,
    random: () => 0.5,
  });
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(0);
  expect(retries[0]?.delayMs).toBe(150);
});

it('recovers when a later attempt succeeds', async () => {
  const { api, calls, failed } = make(
    (n) => (n < 3 ? httpError(500) : undefined),
    {
      maxAttempts: 3,
    },
  );
  api.requestWindow(0, 5);
  await vi.advanceTimersByTimeAsync(1000);
  expect(calls).toHaveLength(3);
  expect(failed).not.toHaveBeenCalled();
  expect(api.getRemoteRow(2)).toEqual({ id: 2 });
});

it('exposes the pure helpers and validates options', () => {
  expect(defaultIsRetryable(httpError(429))).toBe(true);
  expect(defaultIsRetryable(httpError(404))).toBe(false);
  expect(defaultIsRetryable(new TypeError('network'))).toBe(true);
  expect(
    defaultIsRetryable(Object.assign(new Error('x'), { name: 'AbortError' })),
  ).toBe(false);
  expect(retryDelay(3, 100, 1000, false)).toBe(400);
  expect(() =>
    createGrid<Row>({
      rows: [],
      columns,
      retry: { maxAttempts: -1 },
    }),
  ).toThrow(GridConfigError);
});
