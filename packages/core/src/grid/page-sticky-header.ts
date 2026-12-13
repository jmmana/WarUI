/** Header translate so it sticks below `stickyHeaderInset` while the page scrolls, stopping at the grid bottom. */
export function gridPageStickyHeaderOffset(o: {
  gridTop: number;
  gridHeight: number;
  headerHeight: number;
  pageScroll: number;
  stickyHeaderInset?: number;
}): number {
  const inset = o.stickyHeaderInset ?? 0;
  const wanted = o.pageScroll + inset - o.gridTop;
  const max = Math.max(0, o.gridHeight - o.headerHeight);
  return Math.min(max, Math.max(0, wanted));
}

/** Header and body columns share one horizontal offset so their edges stay aligned. */
export function gridAlignedColumnEdges(
  widths: readonly number[],
  scrollLeft: number,
): number[] {
  let x = -scrollLeft;
  return widths.map((w) => {
    const left = x;
    x += w;
    return left;
  });
}
