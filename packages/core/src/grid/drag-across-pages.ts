export interface DragAcrossPagesOptions {
  readonly rowDragAcrossPages?: boolean;
  readonly pageHoverDelay?: number;
  readonly pageCount: () => number;
  readonly goToPage: (page: number) => void;
  /** Server-side pagination: the app handles the switch. */
  readonly onServerPageRequest?: (page: number) => void;
  readonly serverSide?: boolean;
}

export interface DragAcrossPages {
  begin(rowIds: readonly string[], fromPage: number, fromIndex: number): void;
  /** Pointer over a pager button. The page switches after the delay. */
  hoverPager(button: 'previous' | 'next' | null): void;
  /** Advances the hover timer. */
  tick(ms: number): void;
  /** Final position: page and index within the page. */
  drop(
    index: number,
  ): { rowIds: readonly string[]; page: number; index: number } | null;
  /** Back to the original page and position. */
  cancel(): { page: number; index: number } | null;
  readonly page: () => number;
}

export function createDragAcrossPages(
  options: DragAcrossPagesOptions,
  startPage = 0,
): DragAcrossPages {
  const delay = options.pageHoverDelay ?? 600;
  let page = startPage;
  let drag: {
    rowIds: readonly string[];
    fromPage: number;
    fromIndex: number;
  } | null = null;
  let hover: 'previous' | 'next' | null = null;
  let waited = 0;
  const go = (target: number) => {
    page = target;
    if (options.serverSide) options.onServerPageRequest?.(target);
    options.goToPage(target);
  };
  return {
    page: () => page,
    begin(rowIds, fromPage, fromIndex) {
      drag = { rowIds, fromPage, fromIndex };
      page = fromPage;
      hover = null;
      waited = 0;
    },
    hoverPager(button) {
      if (button !== hover) waited = 0;
      hover = button;
    },
    tick(ms) {
      if (!drag || !options.rowDragAcrossPages || !hover) return;
      waited += ms;
      while (waited >= delay) {
        waited -= delay;
        const target = hover === 'next' ? page + 1 : page - 1;
        if (target < 0 || target >= options.pageCount()) {
          waited = 0;
          return;
        }
        go(target);
      }
    },
    drop(index) {
      if (!drag) return null;
      const result = { rowIds: drag.rowIds, page, index };
      drag = null;
      hover = null;
      return result;
    },
    cancel() {
      if (!drag) return null;
      const back = { page: drag.fromPage, index: drag.fromIndex };
      drag = null;
      hover = null;
      if (page !== back.page) go(back.page);
      return back;
    },
  };
}
