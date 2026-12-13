/** Offset that keeps content visible inside a tall row while the row is partly clipped. */
export function gridStickyOffset(o: {
  rowTop: number;
  rowHeight: number;
  contentHeight: number;
  scrollTop: number;
  stickyInset?: number;
}): number {
  const inset = o.stickyInset ?? 0;
  const natural = 0;
  const wanted = o.scrollTop + inset - o.rowTop;
  const maxOffset = Math.max(0, o.rowHeight - o.contentHeight);
  return Math.min(maxOffset, Math.max(natural, wanted));
}

/** Row heights are untouched by stickiness: only the content is translated inside its row. */
export function gridStickyKeepsHeights(
  heights: readonly number[],
): readonly number[] {
  return heights;
}
