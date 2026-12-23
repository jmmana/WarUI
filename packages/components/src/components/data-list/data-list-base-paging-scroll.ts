import { DataListBaseObserversFocus } from './data-list-base-observers-focus.js';
import { getDataListHost } from './data-list-host.js';
import { getPageInfo,getScrollState,updateGoToPage,nextPage,previousPage,restoreScrollState,scrollToBottom,scrollToIndex,scrollToItem,scrollToTop,scroller,setPageSize } from './data-list-paging-scroll.js';
import { type WarDataListScrollOptions,type WarDataListScrollState } from './paging.js';
import type { WarDataListKey } from './types.js';

export class DataListBasePagingScroll extends DataListBaseObserversFocus {
  /** Current 1-based page and derived paging information. */
  getPageInfo(): { page: number; pageSize: number; pageCount: number; total: number; from: number; to: number; } { return getPageInfo(getDataListHost(this)); }

  goToPage(page: number): void { updateGoToPage(getDataListHost(this), page); }

  nextPage(): void { nextPage(getDataListHost(this)); }

  previousPage(): void { previousPage(getDataListHost(this)); }

  setPageSize(size: number): void { setPageSize(getDataListHost(this), size); }

  private scroller(): HTMLElement | null { return scroller(getDataListHost(this)); }

  /** Scrolls an item (by key or index) into view; resolves false when it does not exist. */
  scrollToItem(target: WarDataListKey | number, options: WarDataListScrollOptions = {},): boolean { return scrollToItem(getDataListHost(this), target, options); }

  scrollToIndex(index: number, options?: WarDataListScrollOptions): boolean { return scrollToIndex(getDataListHost(this), index, options); }

  scrollToTop(behavior: ScrollBehavior = 'auto'): void { scrollToTop(getDataListHost(this), behavior); }

  scrollToBottom(behavior: ScrollBehavior = 'auto'): void { scrollToBottom(getDataListHost(this), behavior); }

  getScrollState(): WarDataListScrollState { return getScrollState(getDataListHost(this)); }

  /** Restores a state object or its serialized string. */
  restoreScrollState(state: WarDataListScrollState | string): boolean { return restoreScrollState(getDataListHost(this), state); }
}
