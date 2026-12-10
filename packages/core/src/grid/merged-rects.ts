export interface MergeRect {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface MergedRects {
  /** False for a single cell or when it overlaps an existing merge. */
  merge(rect: MergeRect): boolean;
  /** Removes the merge that covers the cell. */
  unmerge(row: number, column: number): MergeRect | undefined;
  /** The merge that covers the cell, if any. */
  at(row: number, column: number): MergeRect | undefined;
  /** The top-left cell that owns a covered cell. A cell outside any merge is its own anchor. */
  anchorOf(row: number, column: number): { row: number; column: number };
  /** True for covered cells that are not the anchor. */
  isCovered(row: number, column: number): boolean;
  list(): readonly MergeRect[];
}

const overlaps = (a: MergeRect, b: MergeRect) =>
  a.top <= b.bottom &&
  b.top <= a.bottom &&
  a.left <= b.right &&
  b.left <= a.right;

export function createMergedRects(): MergedRects {
  let rects: MergeRect[] = [];
  const at = (row: number, column: number) =>
    rects.find(
      (r) =>
        row >= r.top &&
        row <= r.bottom &&
        column >= r.left &&
        column <= r.right,
    );
  return {
    merge(input) {
      const rect = {
        top: Math.min(input.top, input.bottom),
        bottom: Math.max(input.top, input.bottom),
        left: Math.min(input.left, input.right),
        right: Math.max(input.left, input.right),
      };
      if (rect.top === rect.bottom && rect.left === rect.right) return false;
      if (rects.some((r) => overlaps(r, rect))) return false;
      rects.push(rect);
      return true;
    },
    unmerge(row, column) {
      const found = at(row, column);
      if (found) rects = rects.filter((r) => r !== found);
      return found;
    },
    at,
    anchorOf(row, column) {
      const r = at(row, column);
      return r ? { row: r.top, column: r.left } : { row, column };
    },
    isCovered(row, column) {
      const r = at(row, column);
      return !!r && (r.top !== row || r.left !== column);
    },
    list: () => [...rects],
  };
}
