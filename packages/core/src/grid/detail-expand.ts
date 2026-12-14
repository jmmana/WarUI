export interface DetailExpandOptions {
  readonly detailExpandMode?: 'single' | 'multiple';
  readonly showExpandAllButton?: boolean;
  readonly onWarn?: (message: string) => void;
}

export interface DetailExpand {
  readonly open: () => readonly string[];
  toggle(rowId: string): readonly string[];
  /** Several programmatic opens in single mode keep the last and warn. */
  expand(rowIds: readonly string[]): readonly string[];
  /** Expand or collapse every detail. Only active in multiple mode. */
  toggleAll(allRowIds: readonly string[]): readonly string[];
  readonly expandAllVisible: () => boolean;
  /** Row that keeps focus after the toggle. */
  readonly focusedRow: () => string | null;
}

export function createDetailExpand(
  options: DetailExpandOptions = {},
): DetailExpand {
  const single = (options.detailExpandMode ?? 'single') === 'single';
  let open: string[] = [];
  let focused: string | null = null;
  return {
    open: () => open,
    expandAllVisible: () => !single && (options.showExpandAllButton ?? true),
    focusedRow: () => focused,
    toggle(id) {
      focused = id;
      open = open.includes(id)
        ? open.filter((x) => x !== id)
        : single
          ? [id]
          : [...open, id];
      return open;
    },
    expand(ids) {
      if (ids.length === 0) return open;
      if (single) {
        if (ids.length > 1)
          options.onWarn?.(
            'Single detail mode: only the last of ' +
              ids.length +
              ' rows stays open.',
          );
        open = [ids[ids.length - 1]!];
      } else open = [...new Set([...open, ...ids])];
      return open;
    },
    toggleAll(all) {
      if (single || options.showExpandAllButton === false) return open;
      open = open.length === all.length ? [] : [...all];
      return open;
    },
  };
}
