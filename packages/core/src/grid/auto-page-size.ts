export interface AutoPageSizeInput {
  readonly bodyHeight: number;
  readonly rowHeight: number;
  /** Height taken by pinned rows inside the body. */
  readonly pinnedHeight?: number;
}

/** Whole rows that fit. A zero or hidden container keeps the previous size, or 1. */
export function autoPageSize(input: AutoPageSizeInput, previous = 1): number {
  const room = input.bodyHeight - (input.pinnedHeight ?? 0);
  if (!(room > 0) || !(input.rowHeight > 0)) return Math.max(1, previous);
  return Math.max(1, Math.floor(room / input.rowHeight));
}

export interface AutoPager {
  /** New geometry. Keeps the first visible record on the current page. */
  resize(input: AutoPageSizeInput): {
    pageSize: number;
    page: number;
    changed: boolean;
  };
  readonly page: () => number;
  readonly pageSize: () => number;
  /** The size selector is hidden while auto mode is on. */
  readonly sizeSelectorVisible: () => boolean;
  setPage(page: number): void;
}

export function createAutoPager(
  options: {
    enabled?: boolean;
    pageSize?: number;
    onPageSizeChange?: (event: { pageSize: number; reason: 'auto' }) => void;
  } = {},
): AutoPager {
  const enabled = options.enabled ?? true;
  let size = options.pageSize ?? 10;
  let page = 0;
  return {
    page: () => page,
    pageSize: () => size,
    sizeSelectorVisible: () => !enabled,
    setPage(p) {
      page = Math.max(0, p);
    },
    resize(input) {
      if (!enabled) return { pageSize: size, page, changed: false };
      const next = autoPageSize(input, size);
      if (next === size) return { pageSize: size, page, changed: false };
      const firstRecord = page * size;
      size = next;
      page = Math.floor(firstRecord / size);
      options.onPageSizeChange?.({ pageSize: size, reason: 'auto' });
      return { pageSize: size, page, changed: true };
    },
  };
}
