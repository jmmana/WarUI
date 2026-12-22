import { wholeOr, DEFAULT_PAGE_SIZE, totalOf, pageCountOf, pageKeepingItem } from './paging.js';
import type { WarPagerState, WarPageResult } from './data-pager-types.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseSync } from './data-pager-base-sync.js';

/** Page numbers, state and navigation methods of the data pager. */
export abstract class DataPagerBasePaging extends DataPagerBaseSync {
  // --- model ---------------------------------------------------------------

  /** Base URL; defaults to the current location. */
  private get base(): 0 | 1 {
    const host = getDataPagerHost(this);
    return Number(host.pageBase) === 0 ? 0 : 1;
  }


  /** Page size in effect, falling back to the default when invalid. */
  private get perPage(): number {
    const host = getDataPagerHost(this);
    return wholeOr(host.pageSize, DEFAULT_PAGE_SIZE);
  }


  /** Total number of items when known, from `items`, the filtered total or `total`. */
  private get knownTotal(): number | undefined {
    const host = getDataPagerHost(this);
    if (host.items) return host.items.length;
    const filtered = totalOf(host.filteredTotal);
    return filtered ?? totalOf(host.total);
  }


  /** Zero-based page as the host set it, before clamping. */
  private get rawIndex(): number {
    const host = getDataPagerHost(this);
    return Math.max(0, wholeOr(Number(host.page) - this.base, 0));
  }


  /** Index in the filtered list. */
  private get index(): number {
    const host = getDataPagerHost(this);
    const count = pageCountOf(this.knownTotal, this.perPage);
    return host.clamp && count !== undefined
      ? Math.min(this.rawIndex, Math.max(0, count - 1))
      : this.rawIndex;
  }


  /** The current, clamped state. Safe to read before the element is connected. */
  get state(): WarPagerState {
    const host = getDataPagerHost(this);
    const total = this.knownTotal;
    const size = this.perPage;
    const count = pageCountOf(total, size);
    const index = this.index;
    const base = this.base;
    const firstItem = size === 0 ? 0 : index * size;
    const shown =
      total === undefined
        ? 0
        : size === 0
          ? total
          : Math.max(0, Math.min(size, total - firstItem));
    return {
      page: index + base,
      pageSize: size,
      pageCount: count,
      total,
      pageBase: base,
      hasPrevious:
        count === undefined ? (host.hasPrevious ?? index > 0) : index > 0,
      hasNext: count === undefined ? host.hasNext === true : index < count - 1,
      range:
        total === undefined
          ? undefined
          : {
              first: firstItem + base,
              last: firstItem + shown - 1 + base,
              count: shown,
            },
      cursor: host.cursor,
      loading: host.loading,
    };
  }


  /**
   * The slice of `items` on the current page (empty without `items`).
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-config.ts, war-data-pager.test.ts.
   */
  get pageItems(): readonly unknown[] {
    const host = getDataPagerHost(this);
    if (!host.items) return [];
    const size = this.perPage;
    return size === 0
      ? host.items
      : host.items.slice(this.index * size, (this.index + 1) * size);
  }


  // --- imperative API ------------------------------------------------------

  /**
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  first(): WarPagerState {
    const host = getDataPagerHost(this);
    return host.change('first', 0, this.perPage, 'api');
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  previous(): WarPagerState {
    const host = getDataPagerHost(this);
    return host.change('previous', this.index - 1, this.perPage, 'api');
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: paging.ts, war-data-pager-a05.test.ts.
   */
  next(): WarPagerState {
    const host = getDataPagerHost(this);
    return host.change('next', this.index + 1, this.perPage, 'api');
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  last(): WarPagerState {
    const host = getDataPagerHost(this);
    const count = pageCountOf(this.knownTotal, this.perPage);
    return count === undefined
      ? this.state
      : host.change('last', Math.max(0, count - 1), this.perPage, 'api');
  }


  /**
   * Goes to a page in `pageBase` units; invalid numbers are ignored and the rest clamped.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager-a08.test.ts, war-data-pager.test.ts.
   */
  goTo(page: number): WarPagerState {
    const host = getDataPagerHost(this);
    const number = Number(page);
    if (!Number.isFinite(number)) return this.state;
    return host.change(
      'goto',
      Math.max(0, Math.floor(number) - this.base),
      this.perPage,
      'api',
    );
  }


  /**
   * Changes the page size using the `keep-position` rule; 0 means All.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  setPageSize(size: number): WarPagerState {
    const host = getDataPagerHost(this);
    const next = wholeOr(size, -1);
    if (next < 0) return this.state;
    return host.change('size', this.pageFor(next), next, 'api');
  }


  /**
   * Server mode: the reply for `requestId` arrived. Stale replies return false and are ignored.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  complete(requestId: number, result: WarPageResult = {}): boolean {
    const host = getDataPagerHost(this);
    if (host.pending !== requestId) return false;
    host.pending = undefined;
    host.loading = false;
    if (result.total !== undefined) host.total = result.total;
    if (result.hasNext !== undefined) host.hasNext = result.hasNext;
    if (result.hasPrevious !== undefined) host.hasPrevious = result.hasPrevious;
    if (result.cursor !== undefined) host.cursor = result.cursor;
    host.confirmed = {
      page: this.index,
      pageSize: this.perPage,
      cursor: host.cursor,
    };
    return true;
  }


  /**
   * Server mode: the request failed. Returns to the last confirmed page; stale failures return false.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager.test.ts.
   */
  fail(requestId: number, message = ''): boolean {
    const host = getDataPagerHost(this);
    if (host.pending !== requestId) return false;
    host.pending = undefined;
    host.loading = false;
    host.failed = { page: this.index + this.base, pageSize: this.perPage };
    host.error = message || host.text('pagerError');
    host.emit('page-error', {
      requestId,
      page: host.failed.page,
      message: host.error,
    });
    const back = host.confirmed;
    if (back && !host.controlled) {
      host.emit('page-correct', {
        from: this.index + this.base,
        to: back.page + this.base,
        reason: 'failed' as const,
      });
      host.page = back.page + this.base;
      host.pageSize = back.pageSize;
      host.cursor = back.cursor;
    }
    return true;
  }


  private pageFor(newSize: number): number {
    const host = getDataPagerHost(this);
    return host.keepPosition === 'start'
      ? 0
      : pageKeepingItem(
          this.perPage === 0 ? 0 : this.index * this.perPage,
          newSize,
        );
  }
}
