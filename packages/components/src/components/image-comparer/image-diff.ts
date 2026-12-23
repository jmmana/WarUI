/** Pixel comparison of two RGBA buffers of the same size. */

export interface WarImageComparerArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WarImageComparerOptions {
  /** Colour distance from 0 to 1 below which a pixel counts as equal. */
  threshold?: number;
  /** Percentage of different pixels still accepted. */
  tolerance?: number;
  ignore?: readonly WarImageComparerArea[];
}

export interface WarImageComparerResult {
  /** Percentage of equal pixels. */
  score: number;
  changed: number;
  total: number;
  passed: boolean;
  /** Mean and largest colour distance of the changed pixels, 0 to 1. */
  meanDelta: number;
  maxDelta: number;
  regions: WarImageComparerArea[];
}

const CELL = 8;

/** Distance weighted by how the eye sees red, green and blue. */
export const colorDelta = (
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  i = 0,
): number =>
  Math.sqrt(
    0.299 * (a[i]! - b[i]!) ** 2 +
      0.587 * (a[i + 1]! - b[i + 1]!) ** 2 +
      0.114 * (a[i + 2]! - b[i + 2]!) ** 2,
  ) / 255;

/** Joins touching cells of the diff grid into regions, each as one pixel box. */
function groupCellsIntoRegions(
  cells: Set<number>,
  columns: number,
  width: number,
  height: number,
): WarImageComparerArea[] {
  const regions: WarImageComparerArea[] = [];
  for (const start of cells) {
    cells.delete(start);
    const queue = [start];
    let [left, top, right, bottom] = [Infinity, Infinity, 0, 0];
    while (queue.length) {
      const cell = queue.pop()!;
      const column = cell % columns;
      const row = Math.floor(cell / columns);
      left = Math.min(left, column);
      right = Math.max(right, column);
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
      for (const next of [
        column ? cell - 1 : -1,
        column < columns - 1 ? cell + 1 : -1,
        cell - columns,
        cell + columns,
      ])
        if (cells.delete(next)) queue.push(next);
    }
    regions.push({
      x: left * CELL,
      y: top * CELL,
      width: Math.min(width, (right + 1) * CELL) - left * CELL,
      height: Math.min(height, (bottom + 1) * CELL) - top * CELL,
    });
  }
  return regions;
}

export function diffPixels(
  before: ArrayLike<number>,
  after: ArrayLike<number>,
  width: number,
  height: number,
  options: WarImageComparerOptions = {},
): WarImageComparerResult {
  const { threshold = 0.05, tolerance = 0, ignore = [] } = options;
  const columns = Math.ceil(width / CELL);
  const cells = new Set<number>();
  let [changed, total, sum, max] = [0, 0, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (
        ignore.some(
          (r) =>
            x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height,
        )
      )
        continue;
      total++;
      const delta = colorDelta(before, after, (y * width + x) * 4);
      if (delta <= threshold) continue;
      changed++;
      sum += delta;
      max = Math.max(max, delta);
      cells.add(Math.floor(y / CELL) * columns + Math.floor(x / CELL));
    }
  const regions = groupCellsIntoRegions(cells, columns, width, height);
  const score = total ? ((total - changed) / total) * 100 : 100;
  return {
    score: Math.round(score * 100) / 100,
    changed,
    total,
    passed: 100 - score <= tolerance,
    meanDelta: changed ? Math.round((sum / changed) * 1000) / 1000 : 0,
    maxDelta: Math.round(max * 1000) / 1000,
    regions,
  };
}
