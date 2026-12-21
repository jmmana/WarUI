import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import type { WarDataListRequest,WarDataListResponse } from './types.js';
import { localBatching } from './data-list-drag-reorder.js';
import { handleSetItems } from './data-list-items-source.js';
import { trackBottom } from './data-list-scroll-grouping-persist.js';

/** Executes acceptMore for WarDataList. */
export function applyAcceptMore(host: DataListHost, response: WarDataListResponse, request: WarDataListRequest,): void {
  const known = new Set(
    host.rawItems.map((item, index) => host.getKey(item, index)),
  );
  const fresh = response.items.filter((item, index) => {
    const key = host.getKey(item, host.rawItems.length + index);
    if (host.itemKey !== undefined && known.has(key)) {
      console.warn(
        `WarDataList skipped an already loaded key: ${String(key)}`,
      );
      return false;
    }
    return true;
  });
  host.loadingMore = false;
  host.moreFailed = false;
  host.hasMore =
    response.hasMore ??
    (response.total !== undefined
      ? host.rawItems.length + fresh.length < response.total
      : response.items.length >= request.count);
  if (response.items.length === 0) host.hasMore = false;
  handleSetItems(host, [...host.rawItems, ...fresh]);
  host.state('ready');
  host.moreAnnouncement = `${fresh.length} more items loaded`;
  host.announcement = host.moreAnnouncement;
}

/** Executes loadMore for WarDataList. */
export function loadMore(host: DataListHost): void {
  if (localBatching(host)) {
    if (host.localLimit >= host.unfilteredCount) return;
    host.localLimit += host.pageSize;
    host.event('loadMoreRequested', { limit: host.localLimit });
    host.dirty = true;
    host.forceAll = true;
    host.requestUpdate();
    return;
  }
  if (
    !host.dataProvider ||
    host.loadingMore ||
    host.dataState === 'loading' ||
    host.hasMore === false
  )
    return;
  host.loadingMore = true;
  host.moreFailed = false;
  host.load(true);
}

/** Executes onListScroll for WarDataList. */
export function handleListScroll(host: DataListHost, event: Event): void {
  if (!host.restoring) host.lastUserScroll = Date.now();
  trackBottom(host);
  if (host.loadMode !== 'scroll') return;
  const list = event.currentTarget as HTMLElement;
  const row = list.querySelector<HTMLElement>(ITEM_SELECTOR);
  const height = row?.offsetHeight || 32;
  const remaining =
    (list.scrollHeight - list.scrollTop - list.clientHeight) / height;
  if (remaining <= host.loadThreshold) host.loadMore();
}

/** Executes validateResponse for WarDataList. */
export function validateResponse(host: DataListHost, value: unknown, count: number): WarDataListResponse {
  if (
    !value ||
    typeof value !== 'object' ||
    !('items' in value) ||
    !Array.isArray(value.items)
  )
    throw new TypeError('Provider response.items must be an array.');
  const response = value as WarDataListResponse;
  if (
    response.total !== undefined &&
    (!Number.isFinite(response.total) ||
      !Number.isInteger(response.total) ||
      response.total < response.items.length)
  )
    throw new TypeError(
      'Provider total must be a non-negative integer at least as large as items.length.',
    );
  if (response.hasMore !== undefined && typeof response.hasMore !== 'boolean')
    throw new TypeError('Provider hasMore must be boolean.');
  if (response.items.length > count) {
    console.warn(
      'WarDataList provider returned more items than requested; truncating.',
    );
    return {
      ...response,
      items: response.items.slice(0, Math.max(0, count)),
    };
  }
  return response;
}

/** Marks a failed load-more run and releases its resources. */
function failLoadMore(host: DataListHost, run: RequestRun, error: unknown, attempt: number): void {
  host.loadingMore = false;
  host.moreFailed = true;
  host.loadError = error;
  host.runs.delete(run);
  for (const cleanup of run.cleanups) cleanup();
  run.cleanups.clear();
  host.state('ready');
  host.event('dataError', { error, attempt, willRetry: false });
}

/** Schedules the next attempt with backoff, waiting for the network when asked. */
function scheduleRetry(host: DataListHost, run: RequestRun, policy: NonNullable<DataListHost['retryPolicy']>, attempt: number): void {
  const jitter = Math.max(0, Math.min(1, policy.jitter ?? 0));
  const delay =
    Math.min(
      policy.maxDelay ?? 30000,
      (policy.baseDelay ?? 500) * 2 ** (attempt - 1),
    ) *
    (1 + jitter * (Math.random() * 2 - 1));
  const schedule = () => {
    const timer = setTimeout(() => {
      if (!host.runs.has(run)) return;
      host.state('loading');
      void host.attempt(run, attempt + 1);
    }, delay);
    run.cleanups.add(() => clearTimeout(timer));
  };
  if (policy.waitForOnline && !navigator.onLine) {
    window.addEventListener('online', schedule, { once: true });
    run.cleanups.add(() => window.removeEventListener('online', schedule));
  } else schedule();
}

/** Executes failure for WarDataList. */
export function failure(host: DataListHost, run: RequestRun, error: unknown, attempt: number): void {
  if (!host.runs.has(run)) return;
  const policy = host.retryPolicy;
  const status =
    error && typeof error === 'object' && 'status' in error
      ? error.status
      : undefined;
  let allowed = status !== 404;
  try {
    allowed = policy?.retryOn?.(error) ?? allowed;
  } catch {
    allowed = false;
  }
  const willRetry = !!policy && attempt < policy.maxAttempts && allowed;
  if (run.append) {
    failLoadMore(host, run, error, attempt);
    return;
  }
  host.loadError = error;
  const hadFocus = !!host.shadowRoot?.activeElement;
  host.state('error');
  host.event('dataError', { error, attempt, willRetry });
  if (hadFocus)
    void host.updateComplete.then(() =>
      host.shadowRoot
        ?.querySelector<HTMLButtonElement>('[role="alert"] button')
        ?.focus(),
    );
  for (const cleanup of run.cleanups) cleanup();
  run.cleanups.clear();
  if (!willRetry) {
    host.runs.delete(run);
    return;
  }
  scheduleRetry(host, run, policy, attempt);
}
