export interface CursorPage<TRow> {
  readonly rows: readonly TRow[];
  readonly previousCursor?: string;
  readonly nextCursor?: string;
}

export interface BidirectionalCursors<TRow> {
  start(page: CursorPage<TRow>): void;
  prepend(page: CursorPage<TRow>): void;
  append(page: CursorPage<TRow>): void;
  rows(): readonly TRow[];
  /** Cursor to fetch for each direction, or undefined when that end is reached. */
  cursors(): { previous: string | undefined; next: string | undefined };
}

export function createBidirectionalCursors<TRow>(): BidirectionalCursors<TRow> {
  let rows: TRow[] = [];
  let previous: string | undefined;
  let next: string | undefined;
  return {
    start(page) {
      rows = [...page.rows];
      previous = page.previousCursor;
      next = page.nextCursor;
    },
    prepend(page) {
      rows = [...page.rows, ...rows];
      previous = page.previousCursor;
    },
    append(page) {
      rows = [...rows, ...page.rows];
      next = page.nextCursor;
    },
    rows: () => rows,
    cursors: () => ({ previous, next }),
  };
}

/**
 * New scrollTop after rows changed above the viewport: the anchor row keeps the same offset from
 * the top of the viewport. Returns undefined when the anchor is gone, so the caller keeps the scroll.
 */
export function restoreAnchorScroll<TRow>(
  newRows: readonly TRow[],
  getKey: (row: TRow) => string,
  anchor: { key: string; offset: number },
  rowHeight: number,
): number | undefined {
  const index = newRows.findIndex((r) => getKey(r) === anchor.key);
  return index < 0 ? undefined : Math.max(0, index * rowHeight - anchor.offset);
}
