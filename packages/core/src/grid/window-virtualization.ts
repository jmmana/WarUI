/** Rendered row interval when the page (window) is the scroll container. */
export function gridWindowRowRange(o: {
  pageScroll: number;
  windowHeight: number;
  gridTop: number;
  rowHeight: number;
  rowCount: number;
  overscan?: number;
}): { first: number; last: number } {
  const rel = o.pageScroll - o.gridTop;
  const over = o.overscan ?? 2;
  const first = Math.max(0, Math.floor(rel / o.rowHeight) - over);
  const last = Math.min(
    o.rowCount - 1,
    Math.ceil((rel + o.windowHeight) / o.rowHeight) + over - 1,
  );
  return first > last ? { first: 0, last: -1 } : { first, last };
}

/** Page offset for a row, to feed window.scrollTo. */
export function gridPageOffsetForRow(
  index: number,
  rowHeight: number,
  gridTop: number,
  stickyTop = 0,
): number {
  return Math.max(0, gridTop + index * rowHeight - stickyTop);
}
