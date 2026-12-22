import { readJson, writeStored } from '../../features/shared/persistence.js';
import type { WarPaginationControllerState } from './pagination-controller.js';
import { parseUrlState, serializeUrlState, type WarPaginationResponse } from './pagination-data.js';
import { loadFeature } from '../../base/features.js';
import type * as Source from './features/source.js';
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

/** Calls the data source for one page; `load` has the code there before it runs. */
export function getPageResponse(host: PaginationHost, page: number, signal: AbortSignal,): Promise<WarPaginationResponse> {
  return host.feature<typeof Source>('source')!.loadSourcePage(host, page, signal);
}

/** The load waiting for the source code of each pager; later calls join it. */
const pending = new WeakMap<PaginationHost, { from: number | undefined; done?: Promise<void> }>();

/** Loads the current page from the data source, whose code arrives with `dataSource`. */
export async function load(host: PaginationHost, from: number | undefined): Promise<void> {
  if (!host.dataSource) return;
  let wait = pending.get(host);
  if (wait) {
    wait.from = from ?? wait.from;
    return wait.done;
  }
  const source = host.feature<typeof Source>('source');
  if (source) return source.loadPage(host, from);
  pending.set(host, (wait = { from }));
  return (wait.done = loadSource(host, wait));
}

/** Shows loading while the source code is on its way, then loads the page asked for last. */
async function loadSource(host: PaginationHost, wait: { from: number | undefined }): Promise<void> {
  host.error = undefined;
  host.loading = true;
  const source = await loadFeature<typeof Source>(host, 'source');
  pending.delete(host);
  if (source && host.dataSource) return source.loadPage(host, wait.from);
  host.loading = false;
  if (!host.dataSource) return;
  host.error = new Error('The page loader could not be fetched.');
  host.emit('load-error', { page: host.page, error: host.error });
  if (host.errorPolicy === 'revert' && wait.from !== undefined) host.page = wait.from;
}

/** Handles readUrl callback for WarPagination. */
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

/** Restores the persisted page and size. */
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
