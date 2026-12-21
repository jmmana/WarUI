import { html } from 'lit';
import type { DataListHost } from './data-list-host.js';
import type { RequestRun } from './data-list-types.js';
import { serializeQuery } from './query.js';
import type { WarDataListErrorType,WarDataListItem } from './types.js';
import type { WarDataList } from './war-data-list.js';
import { chips } from './data-list-filters-chips.js';
import { queryActive } from './data-list-swipe-checkboxes.js';

/** Executes load for WarDataList. */
export function load(host: DataListHost, append = false): void {
  const source = host.dataProvider ?? host.dataSource ?? host.sourceFromItems;
  if (!source) {
    cancel(host, 'superseded');
    host.state(host.hasSnapshot ? 'ready' : 'idle');
    return;
  }
  if (!host.isConnected) return;
  // Streams always have exactly one subscription, even with cancelPolicy=none.
  if (append) {
    // keep loaded items; no cancellation of unrelated runs
  } else if (
    host.cancelPolicy === 'latest' ||
    (host.activeSource &&
      typeof host.activeSource === 'object' &&
      ('subscribe' in host.activeSource ||
        Symbol.asyncIterator in host.activeSource))
  )
    cancel(host, 'superseded');
  host.activeSource = host.dataSource ?? host.sourceFromItems;
  const run: RequestRun = {
    source,
    provider: !!host.dataProvider,
    append,
    controller: new AbortController(),
    cleanups: new Set(),
  };
  run.request = host.createRequest(run);
  host.latestRun = run;
  host.runs.add(run);
  host.showLoading = false;
  host.state('loading');
  const timer = setTimeout(() => {
    if (host.runs.has(run) && host.dataState === 'loading') {
      host.showLoading = true;
      host.requestUpdate();
    }
  }, host.loadingDelay);
  run.cleanups.add(() => clearTimeout(timer));
  void host.attempt(run, 1);
}

/** Executes applyRestored for WarDataList. */
export function applyRestored(host: DataListHost, query: Partial<ReturnType<WarDataList['getQuery']>>,): void {
  if (query.sort) host.sortModel = query.sort;
  if (query.filter) host.filterModel = query.filter;
  if (query.search !== undefined) host.searchTerm = query.search;
  if (query.facets) host.facetSelection = query.facets;
  host.forceAll = true;
  host.dirty = true;
}

/** Executes syncUrl for WarDataList. */
export function syncUrl(host: DataListHost): void {
  if (!host.urlSync || !globalThis.history || !globalThis.location) return;
  const include = host.urlSync.include;
  let state: Partial<ReturnType<WarDataList['getQuery']>> = host.getQuery();
  if (include)
    state = Object.fromEntries(
      Object.entries(state).filter(([k]) => include.includes(k)),
    );
  const text = host.urlSync.serialize
    ? host.urlSync.serialize(state)
    : serializeQuery(state, host.urlSync.paramPrefix ?? '');
  const url = `${globalThis.location.pathname}${text ? `?${text}` : ''}${globalThis.location.hash}`;
  if (host.urlSync.historyMode === 'push')
    globalThis.history.pushState(null, '', url);
  else globalThis.history.replaceState(null, '', url);
}

/** Executes requestServer for WarDataList. */
export function requestServer(host: DataListHost): void {
  host.queryAbort?.abort('superseded');
  host.queryAbort = new AbortController();
  const requestId = ++host.queryRequestId;
  host.loading = true;
  host.serverError = undefined;
  host.error = undefined;
  host.event('queryRequest', {
    requestId,
    signal: host.queryAbort.signal,
    sort: host.sortModel,
    filter: host.filterModel,
    search: host.searchTerm,
    facets: host.facetSelection,
  });
}

/** Executes setServerResult for WarDataList. */
export function setServerResult(host: DataListHost, result: { items: WarDataListItem[]; total?: number; facetCounts?: Record<string, { value: unknown; count: number }[]>; requestId?: number; }): boolean {
  if (
    result.requestId !== undefined &&
    result.requestId < host.queryRequestId &&
    host.staleResponsePolicy === 'ignore'
  )
    return false;
  host.loading = false;
  host.items = result.items;
  if (result.total !== undefined) host.total = result.total;
  if (result.facetCounts) host.facetCountsState = result.facetCounts;
  return true;
}

/** Executes setServerError for WarDataList. */
export function setServerError(host: DataListHost, error: unknown, requestId?: number): void {
  if (requestId !== undefined && requestId < host.queryRequestId) return;
  host.loading = false;
  host.error = error as WarDataListErrorType;
  host.serverError = error;
}

/** Executes retryQuery for WarDataList. */
export function handleRetryQuery(host: DataListHost): void {
  host.error = undefined;
  requestServer(host);
}

/** Executes emptyStateView for WarDataList. */
export function getEmptyStateView(host: DataListHost) {
  const hasQuery = queryActive(host);
  if (hasQuery && host.noResultsTemplate)
    return typeof host.noResultsTemplate === 'function'
      ? host.noResultsTemplate({
          query: host.getQuery(),
          reset: () => host.resetQuery(),
        })
      : host.noResultsTemplate;
  if (!hasQuery && host.noDataTemplate) return host.noDataTemplate;
  if (!hasQuery) return undefined;
  const hints = host.suggestRelaxation
    ? chips(host)
        .slice(0, 3)
        .map(
          (chip) =>
            html`<button type="button" class="relax" @click=${chip.remove}>
              Remove ${chip.label}
            </button>`,
        )
    : [];
  return html`<div class="no-results">
    No results match your
    query.${(host.emptyStateActions ?? []).map(
      (action) =>
        html`<button
          type="button"
          @click=${() => {
            if (action.id === 'reset') host.resetQuery();
            host.event('emptyAction', { action: action.id });
          }}
        >
          ${action.label}
        </button>`,
    )}${hints}
  </div>`;
}

/** Executes cancel for WarDataList. */
export function cancel(host: DataListHost, reason: 'superseded' | 'manual' | 'unmount'): void {
  for (const run of host.runs) {
    run.controller.abort(reason);
    for (const cleanup of run.cleanups) cleanup();
    run.cleanups.clear();
    host.event('dataAbort', { reason });
  }
  host.runs.clear();
}

/** Executes abortPending for WarDataList. */
export function getAbortPending(host: DataListHost): void {
  cancel(host, 'manual');
  host.state(host.hasSnapshot ? 'ready' : 'idle');
}

/** Executes retry for WarDataList. */
export function handleRetry(host: DataListHost): void {
  cancel(host, 'superseded');
  host.load();
}
