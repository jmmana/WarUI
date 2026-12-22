import { readJson, writeStored } from '../../features/shared/persistence.js';
import type { WarPaginationControllerState } from './pagination-controller.js';
import { parseUrlState, serializeUrlState, type WarPaginationResponse } from './pagination-data.js';
import type { WarPaginationState } from './pagination-types.js';
import type { PaginationHost } from './pagination-host.js';

/** Executes refresh for WarPagination. */
export function refresh(host: PaginationHost): Promise<void> {
  host.pages.clear();
  host.emit('refresh', host.getState());
  return host.load(host.loadedPage);
}

/** Executes retry for WarPagination. */
export function retry(host: PaginationHost): Promise<void> {
  return host.load(host.loadedPage);
}

/** Executes fetchPage for WarPagination. */
export async function fetchPage(host: PaginationHost, page: number, signal: AbortSignal,): Promise<WarPaginationResponse> {
  const key = `${page}/${host.rowsPerPage}`;
  const hit = host.cache ? host.pages.get(key) : undefined;
  if (hit) {
    host.emit('cache-hit', { page });
    return hit;
  }
  const response = await host.dataSource!({
    page,
    pageSize: host.rowsPerPage,
    cursor: host.cursors.get(page),
    signal,
  });
  if (host.cache) host.pages.set(key, response);
  if (response.nextCursor !== undefined) {
    host.cursors.set(page + 1, response.nextCursor);
    host.trimCursors();
    host.emit('cursor-change', {
      history: host.cursorHistory,
      reason: 'forward',
    });
  }
  return response;
}

/** Executes load for WarPagination. */
export async function load(host: PaginationHost, from: number | undefined): Promise<void> {
  if (!host.dataSource) return;
  host.abort?.abort();
  const abort = (host.abort = new AbortController());
  const id = ++host.requestId;
  const page = Math.max(1, host.page);
  host.error = undefined;
  host.loading = true;
  host.emit('load', { page, pageSize: host.rowsPerPage });
  try {
    let response: WarPaginationResponse;
    for (let attempt = 0; ; attempt++) {
      try {
        response = await host.fetchPage(page, abort.signal);
        break;
      } catch (error) {
        if (attempt >= host.retries || id !== host.requestId) throw error;
        const delay = host.retryDelay * 2 ** attempt;
        host.emit('retry', { page, attempt: attempt + 1, delay });
        await new Promise((done) => setTimeout(done, delay));
        if (id !== host.requestId) return;
      }
    }
    if (id !== host.requestId) {
      host.emit('stale-response', { page });
      return;
    }
    host.loading = false;
    host.loadedPage = page;
    if (response.total !== undefined) host.totalItems = response.total;
    if (response.hasMore !== undefined) host.hasMore = response.hasMore;
    host.emit('loaded', { page, ...response });
    for (let n = page + 1; host.cache && n <= page + host.prefetch; n++) {
      if (host.pageCount < n || host.pages.has(`${n}/${host.rowsPerPage}`))
        break;
      host.emit('prefetch', { page: n });
      await host.fetchPage(n, abort.signal);
    }
  } catch (error) {
    if (id !== host.requestId) return;
    host.loading = false;
    host.error = error;
    host.emit('load-error', { page, error });
    if (host.errorPolicy === 'revert' && from !== undefined) host.page = from;
  }
}

/** Handles readUrl callback for WarPagination. @exception default-path */
export function readUrl(host: PaginationHost): void {
  if (!host.urlSync) return;
  const { page, pageSize } = parseUrlState(
    location.search,
    host.pageParam,
    host.pageSizeParam,
  );
  const previous = host.getState();
  const next = page ?? host.defaults.page;
  const size = pageSize ?? host.defaults.pageSize;
  if (next === previous.page && size === previous.pageSize) return;
  host.page = next;
  host.pageSize = size;
  host.emit('change', {
    ...host.getState(),
    previous,
    reasons: ['page'],
    source: 'history',
  });
}

/** Executes write for WarPagination. */
export function write(host: PaginationHost): void {
  const { page, pageSize } = host.getState();
  if (host.urlSync) {
    const search = serializeUrlState(
      location.search,
      { page, pageSize },
      host.defaults,
      host.pageParam,
      host.pageSizeParam,
    );
    const url = `${location.pathname}${search}${location.hash}`;
    if (host.urlHistory === 'push') history.pushState(history.state, '', url);
    else history.replaceState(history.state, '', url);
  }
  // Storage can be blocked or full; paging still works.
  if (host.persistKey)
    writeStored(
      localStorage,
      host.persistKey,
      JSON.stringify({ page, pageSize }),
    );
}

/** Executes restore for WarPagination. @exception default-path */
export function restore(host: PaginationHost): void {
  if (!host.persistKey) return;
  // Unreadable state is ignored.
  const saved = readJson<{ page?: unknown; pageSize?: unknown }>(
    localStorage,
    host.persistKey,
  );
  if (!saved) return;
  if (typeof saved.pageSize === 'number') host.pageSize = saved.pageSize;
  if (typeof saved.page === 'number') host.page = saved.page;
  host.emit('restored', { page: host.page, pageSize: host.pageSize });
}

/** Executes clearPersistedState for WarPagination. */
export function clearPersistedState(host: PaginationHost): void {
  if (host.persistKey) localStorage.removeItem(host.persistKey);
}

/** Executes bindController for WarPagination. */
export function bindController(host: PaginationHost): void {
  host.unbind?.();
  host.unbind = undefined;
  const controller = host.controller;
  if (!controller) return;
  const pull = (state: WarPaginationControllerState) => {
    if (host.syncing) return;
    host.syncing = true;
    host.pageSize = state.pageSize;
    host.totalItems = state.totalItems;
    if (state.page !== host.page) {
      const previous = host.getState();
      host.page = state.page;
      host.emit('page-change', {
        index: host.toIndex(state.page),
        page: state.page,
        previousPage: previous.page,
        source: 'controller',
      });
    }
    host.syncing = false;
  };
  pull(controller.getState());
  host.unbind = controller.subscribe(pull);
}

/** Executes pushController for WarPagination. */
export function pushController(host: PaginationHost, state: WarPaginationState): void {
  if (!host.controller || host.syncing) return;
  host.syncing = true;
  host.controller.setPageSize(state.pageSize);
  host.controller.setPage(state.page);
  host.syncing = false;
}

/** Executes loadMore for WarPagination. */
export function loadMore(host: PaginationHost): boolean {
  return host.loading ? false : host.goTo(host.page + 1, 'click');
}

/** Executes watchSentinel for WarPagination. @exception default-path */
export function watchSentinel(host: PaginationHost): void {
  const target = host.shadowRoot?.querySelector('.sentinel') ?? undefined;
  if (target === host.watched) return;
  host.sentinel?.disconnect();
  host.watched = target;
  if (!target || typeof IntersectionObserver === 'undefined') return;
  host.sentinel = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) host.loadMore();
  });
  host.sentinel.observe(target);
}
