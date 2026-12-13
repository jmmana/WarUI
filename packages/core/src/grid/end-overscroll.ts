export interface GridOverscrollEnd {
  readonly overscrollEndX?: number;
  readonly overscrollEndY?: number;
}

/** Scroll extents with trailing gaps; row and column counts never change. */
export function gridScrollExtent(
  content: { width: number; height: number },
  viewport: { width: number; height: number },
  o: GridOverscrollEnd,
): { maxX: number; maxY: number; scrollWidth: number; scrollHeight: number } {
  const scrollWidth = content.width + (o.overscrollEndX ?? 0);
  const scrollHeight = content.height + (o.overscrollEndY ?? 0);
  return {
    scrollWidth,
    scrollHeight,
    maxX: Math.max(0, scrollWidth - viewport.width),
    maxY: Math.max(0, scrollHeight - viewport.height),
  };
}

/** End key focuses the last real cell, never the gap. */
export function gridEndTarget(
  rowCount: number,
  colCount: number,
): { row: number; col: number } {
  return { row: Math.max(0, rowCount - 1), col: Math.max(0, colCount - 1) };
}
