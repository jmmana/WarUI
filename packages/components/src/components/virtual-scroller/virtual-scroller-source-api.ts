import { VirtualScrollerLayoutProps } from './virtual-scroller-layout-props.js';
import type { VirtualScrollerSource, VirtualScrollerSourceOptions } from './virtual-scroller-source.js';

/** The data source and paging API. */
export abstract class VirtualScrollerSourceApi extends VirtualScrollerLayoutProps {
  /** The number of items in the list. */
  get totalItems(): number {
    if (this.fetchRange) {
      const known = this.knownTotal();
      if (known !== null) return known;
      const size = Math.max(1, this.blockSize);
      return Math.max(
        this.estimatedTotal ?? 0,
        this.src.extent +
          (this.hasMore ? Math.max(0, this.overshootBlocks) * size : 0),
      );
    }
    if (this.rows) return this.rows.length;
    return Math.max(0, this.itemCount ?? this.list?.length ?? 0);
  }

  protected get paged(): boolean {
    return this.paginationMode === 'paged' && !!this.fetchRange;
  }

  protected get pageBase(): number {
    return this.paged
      ? Math.max(0, this.currentPage) * Math.max(1, this.pageSize)
      : 0;
  }

  protected knownTotal(): number | null {
    const all = this.totalCount ?? (this.paged ? null : this.src.total);
    if (!this.paged) return all;
    const rest =
      this.totalCount === null ? null : this.totalCount - this.pageBase;
    const page = Math.max(1, this.pageSize);
    return rest === null
      ? (this.src.total ?? null)
      : Math.max(0, Math.min(page, rest));
  }

  /** Whether the number of items is known. */
  get totalKnown(): boolean {
    return !this.fetchRange || this.knownTotal() !== null;
  }

  /** The item at an index, from the array, the iterator or the loaded blocks. */
  itemAt(index: number): unknown {
    if (this.fetchRange) return this.src.row(index);
    return this.rows ? this.rows[index]?.item : this.items?.[index];
  }

  protected sourceOptions(): VirtualScrollerSourceOptions {
    const base = this.pageBase;
    const user = this.fetchRange;
    return {
      fetchRange: (request) =>
        user
          ? user({
              ...request,
              start: request.start + base,
              end: request.end + base,
            })
          : Promise.resolve([]),
      blockSize: this.blockSize,
      maxCachedBlocks: this.maxCachedBlocks,
      policy: this.evictionPolicy,
      maxConcurrent: this.maxConcurrentRequests,
      prefetch: this.prefetchBlocks,
      debounce: this.fetchDebounce,
      debounceMode: this.fetchDebounceMode,
      velocityThreshold: this.scrollVelocityThreshold,
      retryAttempts: this.retryAttempts,
      retryBase: this.retryBase,
      retryMax: this.retryMax,
      paused: this.paused || (this.pauseWhenOffline && this.offline),
      cursor: this.cursorMode,
    };
  }

  /** Every block with its status and when it was last used. */
  getCacheState(): ReturnType<VirtualScrollerSource['getCacheState']> {
    return this.src.getCacheState();
  }

  /** Forgets every loaded block and cancels the requests in flight. */
  purgeCache(): void {
    this.src.purge('manual');
    this.needKey = '';
    this.requestUpdate();
  }

  /** Marks blocks as stale; their rows stay until fresh ones arrive. */
  invalidateBlocks(blocks: number[]): void {
    this.src.invalidate(blocks);
  }

  /** Reloads in place: stale rows show until the new ones arrive. */
  refreshData(): void {
    this.src.refresh();
  }

  /** Asks again for every block that failed. */
  retryFailed(): void {
    this.src.retryFailed();
  }

  /** Cancels what is in flight. */
  cancelRequests(): void {
    this.src.cancelAll('manual');
  }

  /** Whether anything is loading. */
  get isLoading(): boolean {
    return this.loading || this.pulling || this.src.inFlight > 0;
  }

  /** Whether the list is empty, and why. */
  get emptyReason(): 'no-data' | 'filtered' | null {
    const settled = this.fetchRange
      ? this.src.done
      : this.items !== null || this.itemCount !== null;
    if (!settled || this.isLoading || this.totalItems > 0) return null;
    return this.filtered ? 'filtered' : 'no-data';
  }

  /** Switches to a page and starts at its top. */
  goToPage(page: number): void {
    const from = this.currentPage;
    this.currentPage = Math.max(0, Math.floor(page));
    if (from !== this.currentPage)
      this.send('pagechanged', { from, to: this.currentPage });
  }

  /** Tells the list that a load it asked for has finished. */
  loadMoreDone(): void {
    this.pendingEnd = false;
    this.pendingStart = false;
    this.requestUpdate();
  }

  protected abstract get list(): unknown[] | null;
}
