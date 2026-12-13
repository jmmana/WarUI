export interface RowSpacing {
  readonly top: number;
  readonly bottom: number;
}

export type RowSpacingFn<T> = (row: T, index: number) => RowSpacing;

export interface SpacedLayout {
  /** Top of each row's box (the row plus its spacing) from the start of the body. */
  readonly offsets: readonly number[];
  /** Position where the row itself starts, below its top spacing. */
  readonly rowTops: readonly number[];
  readonly heights: readonly number[];
  readonly scrollHeight: number;
}

/** Layout of rows with per-row spacing. Very large values are capped. */
export function layoutSpaced<T>(
  rows: readonly T[],
  rowHeight: number | ((row: T, index: number) => number),
  getRowSpacing?: RowSpacingFn<T>,
  maxSpacing = 200,
): SpacedLayout {
  const offsets: number[] = [];
  const rowTops: number[] = [];
  const heights: number[] = [];
  let y = 0;
  rows.forEach((row, index) => {
    const s = getRowSpacing?.(row, index) ?? { top: 0, bottom: 0 };
    const top = Math.min(maxSpacing, Math.max(0, s.top));
    const bottom = Math.min(maxSpacing, Math.max(0, s.bottom));
    const h = typeof rowHeight === 'number' ? rowHeight : rowHeight(row, index);
    offsets.push(y);
    rowTops.push(y + top);
    heights.push(h);
    y += top + h + bottom;
  });
  return { offsets, rowTops, heights, scrollHeight: y };
}

/** Rows to render for a scroll window, found from the layout. */
export function visibleSpacedRange(
  layout: SpacedLayout,
  scrollTop: number,
  viewport: number,
): { first: number; last: number } {
  const total = layout.offsets.length;
  let first = 0;
  while (first + 1 < total && layout.offsets[first + 1]! <= scrollTop) first++;
  let last = first;
  while (last + 1 < total && layout.offsets[last + 1]! < scrollTop + viewport)
    last++;
  return { first, last };
}

/** The outline box of a row: the row itself, not the gap. */
export function outlineBox(
  layout: SpacedLayout,
  index: number,
): { top: number; height: number } {
  return { top: layout.rowTops[index]!, height: layout.heights[index]! };
}

export function scrollTopForRow(layout: SpacedLayout, index: number): number {
  return layout.offsets[index] ?? 0;
}
