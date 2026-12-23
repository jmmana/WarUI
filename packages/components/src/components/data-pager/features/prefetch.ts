/** Asks the application for the next page ahead of time (`prefetch`). */
import type { WarDataPagerHost } from '../data-pager-host.js';

/** Schedules `war-page-prefetch` for the next page when it is a new one. @exception default-path */
export function syncPrefetch(host: WarDataPagerHost): void {
  clearTimeout(host.prefetchTimer);
  if (!host.prefetch || host.loading) return;
  const state = host.state;
  if (!state.hasNext) return;
  const next = state.page + 1;
  const key = `${next}|${state.pageSize}|${host.resetKey}|${host.filterKey}|${host.sortKey}`;
  if (key === host.prefetchKey) return;
  host.prefetchTimer = setTimeout(() => {
    host.prefetchKey = key;
    host.prefetchOpen = true;
    host.emit('page-prefetch', {
      page: next,
      pageSize: state.pageSize,
      cursor: host.cursor,
    });
  }, 0);
}

/** Drops a scheduled or open prefetch and says so. @exception default-path */
export function closePrefetch(host: WarDataPagerHost): void {
  clearTimeout(host.prefetchTimer);
  if (host.prefetchOpen) host.emit('page-prefetch-cancel', {});
  host.prefetchOpen = false;
  host.prefetchKey = '';
}
