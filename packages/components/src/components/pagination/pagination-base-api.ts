import { firstUpdated } from './pagination-lifecycle.js';
import { getPaginationHost } from './pagination-host.js';
import { unknownTotal, rowsPerPage, configWarningList, pageIndex, cursorHistory, getPrecisionWarning, getState, getRangeInfo, canPrevious, canNext, isEmpty, pageCount, items, pendingPage } from './pagination-state.js';
import { toIndex, fromIndex, goToIndex, resetCursorHistory, trimCursors, getBigRange, getBigPageItems, goToBig } from './pagination-cursors.js';
import { type WarPaginationSource, type WarPaginationState, type WarPaginationRangeInfo, type WarPaginationSizeStrategy } from './pagination-types.js';
import { type BigRange, type BigNumeric } from './pagination-bigint.js';
import { type WarPaginationItem } from './pagination-items.js';
import { goTo, setPageSize, requestChange, previous, apply, flush, cancelPending, navigate, focusQuickJumper, first, next, last } from './pagination-navigation.js';
import { refresh, retry, getPageResponse as fetchPage, load, readUrl, write, restore, clearPersistedState } from './pagination-loading.js';
import { type WarPaginationResponse } from './pagination-data.js';
import { PaginationStateBase } from './pagination-base-state.js';

/** Holds the lifecycle, navigation API and data loading members of the pagination. */
export class PaginationApiBase extends PaginationStateBase {
  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasUpdated)
      getPaginationHost(this).defaults = {
        page: Number(this.getAttribute('page') ?? 1),
        pageSize: Number(this.getAttribute('page-size') ?? 10),
      };
    if (!this.hasUpdated) {
      const { defaultPageSize, defaultPage } = getPaginationHost(this);
      if (defaultPageSize !== undefined) getPaginationHost(this).pageSize = defaultPageSize;
      if (defaultPage !== undefined) getPaginationHost(this).page = defaultPage;
    }
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(([entry]) => {
        const width = entry?.contentRect.width ?? 0;
        getPaginationHost(this).narrow = width > 0 && width < getPaginationHost(this).condenseBelow;
        getPaginationHost(this).width = width;
      });
      getPaginationHost(this).resize = observer;
      observer.observe(this);
    }
    window.addEventListener('resize', getPaginationHost(this).onViewport);
    window.addEventListener('popstate', this.readUrl);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    getPaginationHost(this).resize?.disconnect();
    window.removeEventListener('popstate', this.readUrl);
    window.removeEventListener('resize', getPaginationHost(this).onViewport);
    getPaginationHost(this).sentinel?.disconnect();
    getPaginationHost(this).unbind?.();
    getPaginationHost(this).unbind = undefined;
    clearTimeout(getPaginationHost(this).announceTimer);
    this.cancelPending();
    getPaginationHost(this).guard++;
    getPaginationHost(this).abort?.abort();
  }

  /** Restores the saved page and reads the URL after the first render. */
  protected override firstUpdated(): void { firstUpdated(getPaginationHost(this)); }

  /** Whether no total is known and paging follows `hasMore`. */
  protected get unknownTotal(): boolean { return unknownTotal(getPaginationHost(this)); }

  /** Page size in effect; all rows while everything is selected. */
  protected get rowsPerPage(): number { return rowsPerPage(getPaginationHost(this)); }

  /**
   * Warnings raised while normalising `page`, `pageSize` and `totalItems`.
   */
  get configWarningList(): readonly string[] { return configWarningList(getPaginationHost(this)); }

  /**
   * Converts a page (1-based) to the configured `indexBase`.
   */
  toIndex(page: number): number { return toIndex(getPaginationHost(this), page); }

  /**
   * Converts a value in `indexBase` to a page (1-based).
   */
  fromIndex(index: number): number { return fromIndex(getPaginationHost(this), index); }

  /**
   * The current page in `indexBase`.
   */
  get pageIndex(): number { return pageIndex(getPaginationHost(this)); }

  /**
   * Moves to a page given in `indexBase`.
   */
  goToIndex(index: number, source: WarPaginationSource = 'api'): boolean { return goToIndex(getPaginationHost(this), index, source); }

  /**
   * Cursors kept for pages after the first, oldest first.
   */
  get cursorHistory(): readonly string[] { return cursorHistory(getPaginationHost(this)); }

  /**
   * Drops every kept cursor; the next load starts from the beginning.
   */
  resetCursorHistory(): void { resetCursorHistory(getPaginationHost(this)); }

  protected trimCursors(): void { trimCursors(getPaginationHost(this)); }

  /**
   * The exact range in bigint mode, from `bigTotal`, `bigPage` and `bigPageSize`.
   */
  getBigRange(): BigRange { return getBigRange(getPaginationHost(this)); }

  /** Page numbers around the current bigint page; `null` is an ellipsis. */
  getBigPageItems(): (bigint | null)[] { return getBigPageItems(getPaginationHost(this)); }

  /** Moves to a bigint page, exact at any size. Returns whether it moved. */
  goToBig(page: BigNumeric): boolean { return goToBig(getPaginationHost(this), page); }

  /** Explains what number mode would lose for the current `bigTotal`. */
  get precisionWarning(): string | undefined { return getPrecisionWarning(getPaginationHost(this)); }

  /** Current page, page size, page count and total. */
  getState(): WarPaginationState { return getState(getPaginationHost(this)); }

  /** First and last row of the current page with the total. */
  getRangeInfo(): WarPaginationRangeInfo { return getRangeInfo(getPaginationHost(this)); }

  get canPrevious(): boolean { return canPrevious(getPaginationHost(this)); }

  get canNext(): boolean { return canNext(getPaginationHost(this)); }

  /** Whether the tooltip has no content of its own (the `empty` slot then shows). */
  get isEmpty(): boolean { return isEmpty(getPaginationHost(this)); }

  /** Number of pages for the current total. */
  get pageCount(): number { return pageCount(getPaginationHost(this)); }

  /** The page controls and page numbers, in display order. */
  get items(): WarPaginationItem[] { return items(getPaginationHost(this)); }

  /**
   * Moves to a page, clamped to the valid range. Returns whether it moved.
   */
  goTo(page: number, source: WarPaginationSource = 'api'): boolean { return goTo(getPaginationHost(this), page, source); }

  /**
   * Changes the page size; `'all'` shows every item.
   */
  setPageSize(size: number | 'all', strategy: WarPaginationSizeStrategy = getPaginationHost(this).pageSizeStrategy, source: WarPaginationSource = 'api',): boolean { return setPageSize(getPaginationHost(this), size, strategy, source); }

  protected requestChange(page: number, pageSize: number, source: WarPaginationSource, all = getPaginationHost(this).allSelected && pageSize === this.rowsPerPage,): boolean { return requestChange(getPaginationHost(this), page, pageSize, source, all); }

  protected apply(page: number, pageSize: number, all: boolean, previous: WarPaginationState, source: WarPaginationSource,): void { apply(getPaginationHost(this), page, pageSize, all, previous, source); }

  /**
   * Applies a debounced navigation now.
   */
  flush(): boolean { return flush(getPaginationHost(this)); }

  /** Drops the page change waiting for the debounce delay. */
  cancelPending(): void { cancelPending(getPaginationHost(this)); }

  /** The page waiting for the debounce delay, if any. */
  get pendingPage(): number | undefined { return pendingPage(getPaginationHost(this)); }

  protected navigate(page: number, source: WarPaginationSource): void { navigate(getPaginationHost(this), page, source); }

  /** Drops cached pages and loads the current one again. */
  refresh(): Promise<void> { return refresh(getPaginationHost(this)); }

  /** Loads the current page again after a failure. */
  retry(): Promise<void> { return retry(getPaginationHost(this)); }

  protected async fetchPage(page: number, signal: AbortSignal,): Promise<WarPaginationResponse> { return fetchPage(getPaginationHost(this), page, signal); }

  protected async load(from: number | undefined): Promise<void> { return load(getPaginationHost(this), from); }

  /** Applies the page and size found in the URL. */
  protected readonly readUrl = (): void => readUrl(getPaginationHost(this));

  protected write(): void { write(getPaginationHost(this)); }

  /** Restores the persisted page and size. */
  protected restore(): void { restore(getPaginationHost(this)); }

  clearPersistedState(): void { clearPersistedState(getPaginationHost(this)); }

  focusQuickJumper(): void { focusQuickJumper(getPaginationHost(this)); }

  /** Goes to the first page; false when the page did not change. */
  first(): boolean { return first(getPaginationHost(this)); }

  /** Goes to the previous page; false when the page did not change. */
  previous(): boolean { return previous(getPaginationHost(this)); }

  /** Goes to the next page; false when the page did not change. */
  next(): boolean { return next(getPaginationHost(this)); }

  /** Goes to the last page; false when the page did not change. */
  last(): boolean { return last(getPaginationHost(this)); }
}
