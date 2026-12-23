import { wholeOr, visibleRows } from './paging.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseApi } from './data-pager-base-api.js';

/** Page cache, visible rows and export requests of the data pager. */
export abstract class DataPagerBaseCache extends DataPagerBaseApi {
  // --- integration ---------------------------------------------------------

  /**
   * Cached value of a page (page-base units), or undefined when absent or expired.
   */
  cacheGet(page: number, key = ''): unknown {
    const host = getDataPagerHost(this);
    this.syncCache();
    return host.pageCache.get(`${key}|${host.perPage}|${page}`);
  }


  /** Caches the value of a page for the current page size and key. */
  cachePut(page: number, value: unknown, key = ''): void {
    const host = getDataPagerHost(this);
    this.syncCache();
    host.pageCache.set(`${key}|${host.perPage}|${page}`, value);
  }


  /** Forgets every cached page. */
  clearCache(): void {
    const host = getDataPagerHost(this);
    host.pageCache.clear();
  }


  private syncCache(): void {
    const host = getDataPagerHost(this);
    host.pageCache.limit = wholeOr(host.cache, 0);
    host.pageCache.ttl = wholeOr(host.cacheTtl, 0);
  }


  /**
   * Rows to render for a virtual list inside the current page.
   */
  visibleRows(scrollTop: number, rowHeight: number, viewport: number) {
    const host = getDataPagerHost(this);
    return visibleRows(
      host.state.range?.count ?? 0,
      scrollTop,
      rowHeight,
      viewport,
    );
  }


  /**
   * Asks the host to export; nothing is sent anywhere by the library.
   */
  requestExport(scope: 'page' | 'all'): boolean {
    const host = getDataPagerHost(this);
    const state = host.state;
    return host.emit(
      'export',
      {
        scope,
        page: state.page,
        pageSize: state.pageSize,
        total: state.total,
        range: state.range,
      },
      { cancelable: true },
    );
  }
}
