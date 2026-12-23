/** Data source loading: cache, cursors, retries and prefetch. Loaded once `dataSource` is set. */
import type { WarPaginationResponse } from '../pagination-data.js';
import type { PaginationHost } from '../pagination-host.js';

/** Reads one page from the cache or the data source. */
export async function loadSourcePage(host: PaginationHost, page: number, signal: AbortSignal,): Promise<WarPaginationResponse> {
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

/** Retries a failed fetch with a growing delay; undefined when a newer load took over. */
async function loadWithRetries(host: PaginationHost, page: number, signal: AbortSignal, id: number): Promise<WarPaginationResponse | undefined> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await host.fetchPage(page, signal);
    } catch (error) {
      if (attempt >= host.retries || id !== host.requestId) throw error;
      const delay = host.retryDelay * 2 ** attempt;
      host.emit('retry', { page, attempt: attempt + 1, delay });
      await new Promise((done) => setTimeout(done, delay));
      if (id !== host.requestId) return undefined;
    }
  }
}

/** Loads the current page with retries, then prefetches the next ones. */
export async function loadPage(host: PaginationHost, from: number | undefined): Promise<void> {
  host.abort?.abort();
  const abort = (host.abort = new AbortController());
  const id = ++host.requestId;
  const page = Math.max(1, host.page);
  host.error = undefined;
  host.loading = true;
  host.emit('load', { page, pageSize: host.rowsPerPage });
  try {
    const response = await loadWithRetries(host, page, abort.signal, id);
    if (!response) return;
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
