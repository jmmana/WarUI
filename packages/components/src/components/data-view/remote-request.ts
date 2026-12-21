import type { WarDataViewCacheStore, WarDataViewLoadState, WarDataViewQuery, WarDataViewItem, WarDataViewProvider } from './types.js';
import { normalizeError } from './errors.js';

import type { DataViewHost } from './data-view-host.js';
import { setLoadState } from './data-view-masonry-strip-index.js';
import { getAccept } from './data-view-remote-requery.js';
import { getDataViewHost } from './data-view-host.js';
import { syncPoll } from './data-view-group-paging-polling.js';
import { handleFail } from './data-view-remote-mutations.js';

export type H = DataViewHost;

interface RequestRun {
  controller: AbortController;
  previous: WarDataViewLoadState;
}

const stableKey = (query: WarDataViewQuery): string => {
  try {
    return JSON.stringify(query, Object.keys(query).sort());
  } catch {
    return String(Object.keys(query));
  }
};

/** Serves a cache hit; returns 'fresh', 'stale' (needs revalidation) or undefined. */
function getServeFromCache(
  host: H,
  cacheKey: string,
  store: WarDataViewCacheStore,
): 'fresh' | 'stale' | undefined {
  const hit = store.get(cacheKey);
  if (!hit) return undefined;
  const ttl = host.cache?.ttl ?? Infinity;
  const fresh = Date.now() - hit.at < ttl;
  if (fresh || host.cache?.staleWhileRevalidate) {
    host.cancel();
    getAccept(host, hit.items, 'cache');
    host.onCacheHit?.({ key: cacheKey, stale: !fresh });
    host.emit('cache-hit', { key: cacheKey, stale: !fresh });
    return fresh ? 'fresh' : 'stale';
  }
  store.delete(cacheKey);
  return undefined;
}

/** Creates the run record, remembering the state to restore on cancel. */
function startRun(host: H): RequestRun {
  return {
    controller: new AbortController(),
    previous:
      host.state === 'loaded' || host.state === 'refreshing'
        ? 'loaded'
        : host.state === 'empty'
          ? 'empty'
          : 'idle',
  };
}

/** Resolves after the retry delay, or at once when the run is aborted. */
function waitRetryDelay(signal: AbortSignal, delay: number): Promise<void> {
  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, delay);
    signal.addEventListener('abort', finish, { once: true });
    if (signal.aborted) finish();
  });
}

/** Accepts resolved rows and caches them under the query key. */
function getStoreRows(
  host: H,
  store: WarDataViewCacheStore,
  cacheKey: string | undefined,
  rows: WarDataViewItem[],
): void {
  getAccept(host, rows, 'resolved');
  if (cacheKey === undefined) return;
  store.set(cacheKey, { items: rows, at: Date.now() });
  if (!host.cacheKeys.includes(cacheKey)) host.cacheKeys.push(cacheKey);
}

/** Reports a failed attempt; returns the retry delay, or undefined when giving up. */
function handleFailAttempt(
  host: H,
  cause: unknown,
  attempt: number,
  max: number,
  canRetry: boolean,
): number | undefined {
  const error = normalizeError(cause);
  host.onError?.(error);
  host.emit('error', error);
  const retryable = host.retryPolicy.shouldRetry?.(error) ?? error.retryable;
  if (attempt === max || !retryable || !canRetry) {
    handleFail(host, error);
    return undefined;
  }
  const delay = retryDelay.call(host, attempt, cause);
  host.attempt = attempt + 1;
  const detail = { attempt: host.attempt, delay, error };
  host.onRetry?.(detail);
  host.emit('retry', detail);
  host.requestUpdate();
  return delay;
}

/** Registers the run, resets failure state and enters the loading state. */
function applyRun(
  host: H,
  run: RequestRun,
  query: WarDataViewQuery,
  refresh: boolean,
): { scrollTop: number; scrollLeft: number } {
  host.runs.add(run);
  host.currentSignal = run.controller.signal;
  host.lastQuery = query;
  host.failure = undefined;
  host.announcement = '';
  const { scrollTop, scrollLeft } = host;
  setLoadState(host, refresh ? 'refreshing' : 'loading', 'request');
  return { scrollTop, scrollLeft };
}

/** Runs a provider request and applies its result to the rows. */
export async function handleRequest(
this: H,
  source: Promise<WarDataViewItem[]> | WarDataViewProvider,
  refresh: boolean,
  query: WarDataViewQuery,
  revalidate = false,
): Promise<void> {
  const cacheKey = this.cache
    ? stableKey({ ...query, ...this.remoteQuery() })
    : undefined;
  const store = this.cache?.store ?? this.localCache;
  const lookup =
    cacheKey !== undefined && !refresh && !revalidate && typeof source === 'function';
  const served = lookup ? getServeFromCache(this, cacheKey, store) : undefined;
  if (served === 'fresh') return;
  if (served === 'stale') {
    await this.updateComplete;
    return this.request(source, true, query, true);
  }
  const run = startRun(this);
  const signal = run.controller.signal;
  const { scrollTop, scrollLeft } = applyRun(this, run, query, refresh);
  const max = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
  try {
    for (let attempt = 1; attempt <= max; attempt++) {
      try {
        const rows = await (typeof source === 'function'
          ? source({ signal, query })
          : source);
        if (signal.aborted || !this.isConnected) return;
        getStoreRows(this, store, cacheKey, rows);
        await this.updateComplete;
        if (refresh && this.preserveScroll) {
          this.scrollTop = scrollTop;
          this.scrollLeft = scrollLeft;
        }
        return;
      } catch (cause) {
        if (signal.aborted || !this.isConnected) return;
        const delay = handleFailAttempt(this, cause, attempt, max, typeof source === 'function');
        if (delay === undefined) return;
        await waitRetryDelay(signal, delay);
        if (signal.aborted) return;
      }
    }
  } finally {
    this.runs.delete(run);
    syncPoll(this);
  }
}


export function retryDelay(this: H, attempt: number, cause: unknown): number {
  const policy = this.retryPolicy;
  const base = Math.max(0, policy.baseDelay ?? 1000);
  let delay =
    policy.backoff === 'none'
      ? 0
      : base * (policy.backoff === 'exponential' ? 2 ** (attempt - 1) : 1);
  const jitter =
    policy.jitter === true
      ? 0.2
      : Math.min(1, Math.max(0, policy.jitter || 0));
  delay *= 1 + (Math.random() * 2 - 1) * jitter;
  if (
    cause &&
    typeof cause === 'object' &&
    'headers' in cause &&
    cause.headers instanceof Headers
  ) {
    const after = cause.headers.get('Retry-After');
    if (after) {
      const ms = Number.isFinite(Number(after))
        ? Number(after) * 1000
        : Date.parse(after) - Date.now();
      if (Number.isFinite(ms)) delay = Math.max(delay, ms);
    }
  }
  return Math.round(delay);
}
