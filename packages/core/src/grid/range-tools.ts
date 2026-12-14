import type { CellPosition, CellRange } from './range-selection.js';

const normalizeRange = (r: CellRange): CellRange => ({
  startRow: Math.min(r.startRow, r.endRow),
  endRow: Math.max(r.startRow, r.endRow),
  startColumn: Math.min(r.startColumn, r.endColumn),
  endColumn: Math.max(r.startColumn, r.endColumn),
});

export type RangeAxis = 'both' | 'row' | 'column';

/** Removes `cut` from every range, returning the remaining rectangles (subtractive selection). */
export function subtractRange(
  ranges: readonly CellRange[],
  cut: CellRange,
): CellRange[] {
  const out: CellRange[] = [];
  for (const r of ranges) {
    if (
      cut.endRow < r.startRow ||
      cut.startRow > r.endRow ||
      cut.endColumn < r.startColumn ||
      cut.startColumn > r.endColumn
    ) {
      out.push(r);
      continue;
    }
    if (cut.startRow > r.startRow) out.push({ ...r, endRow: cut.startRow - 1 });
    if (cut.endRow < r.endRow) out.push({ ...r, startRow: cut.endRow + 1 });
    const top = Math.max(r.startRow, cut.startRow);
    const bottom = Math.min(r.endRow, cut.endRow);
    if (cut.startColumn > r.startColumn)
      out.push({
        ...r,
        startRow: top,
        endRow: bottom,
        endColumn: cut.startColumn - 1,
      });
    if (cut.endColumn < r.endColumn)
      out.push({
        ...r,
        startRow: top,
        endRow: bottom,
        startColumn: cut.endColumn + 1,
      });
  }
  return out;
}

/** Locks a drag to one axis: the cell keeps the anchor's other coordinate. */
export function restrictToAxis(
  anchor: CellPosition,
  cell: CellPosition,
  axis: RangeAxis,
): CellPosition {
  if (axis === 'row')
    return { rowIndex: anchor.rowIndex, columnIndex: cell.columnIndex };
  if (axis === 'column')
    return { rowIndex: cell.rowIndex, columnIndex: anchor.columnIndex };
  return cell;
}

/** Row and column indices that cover at least one selected cell, for header highlighting. */
export function highlightedHeaders(ranges: readonly CellRange[]): {
  rows: number[];
  columns: number[];
} {
  const rows = new Set<number>();
  const columns = new Set<number>();
  for (const r of ranges) {
    for (let i = r.startRow; i <= r.endRow; i++) rows.add(i);
    for (let i = r.startColumn; i <= r.endColumn; i++) columns.add(i);
  }
  const sort = (s: Set<number>) => [...s].sort((a, b) => a - b);
  return { rows: sort(rows), columns: sort(columns) };
}

/** Range for a header click: a whole column, a whole row, or select-all. */
export function headerRange(
  kind: 'column' | 'row' | 'all',
  index: number,
  rowCount: number,
  columnCount: number,
): CellRange {
  if (kind === 'column')
    return {
      startRow: 0,
      endRow: rowCount - 1,
      startColumn: index,
      endColumn: index,
    };
  if (kind === 'row')
    return {
      startRow: index,
      endRow: index,
      startColumn: 0,
      endColumn: columnCount - 1,
    };
  return {
    startRow: 0,
    endRow: rowCount - 1,
    startColumn: 0,
    endColumn: columnCount - 1,
  };
}

/** Cell count without visiting the cells, safe for huge ranges. */
export function rangeCellCount(range: CellRange): number {
  const r = normalizeRange(range);
  return (r.endRow - r.startRow + 1) * (r.endColumn - r.startColumn + 1);
}

/** Maps a range over the displayed rows to the row ids it covers, so sort and filter keep it valid. */
export function rangeToRowIds<T>(
  range: CellRange,
  displayedIds: readonly T[],
): T[] {
  const r = normalizeRange(range);
  return displayedIds.slice(r.startRow, r.endRow + 1);
}

/** Splits a range into the writable cells' columns and the ones refused, by column permission. */
export function splitWritableColumns(
  range: CellRange,
  isWritable: (columnIndex: number) => boolean,
): { writable: number[]; refused: number[] } {
  const r = normalizeRange(range);
  const writable: number[] = [];
  const refused: number[] = [];
  for (let c = r.startColumn; c <= r.endColumn; c++)
    (isWritable(c) ? writable : refused).push(c);
  return { writable, refused };
}

/** Repeats a pasted block over a larger target, or expands the target to the block. */
export function expandPaste(
  block: readonly (readonly string[])[],
  target: { rows: number; columns: number },
  mode: 'tile' | 'expand',
): string[][] {
  const h = block.length;
  const w = block[0]?.length ?? 0;
  if (h === 0 || w === 0) return [];
  const rows =
    mode === 'expand'
      ? Math.max(h, target.rows)
      : Math.max(h, Math.ceil(target.rows / h) * h);
  const cols =
    mode === 'expand'
      ? Math.max(w, target.columns)
      : Math.max(w, Math.ceil(target.columns / w) * w);
  const out: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++)
      row.push(
        mode === 'expand' && (r >= h || c >= w) ? '' : block[r % h]![c % w]!,
      );
    out.push(row);
  }
  return out;
}

/** Applies pasted records by key: existing keys update, new keys are appended. */
export function upsertRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  pasted: readonly T[],
  key: keyof T,
): { rows: T[]; updated: number; added: number } {
  const next = rows.map((r) => ({ ...r }));
  const index = new Map(next.map((r, i) => [r[key], i]));
  let updated = 0;
  let added = 0;
  for (const p of pasted) {
    const at = index.get(p[key]);
    if (at === undefined) {
      index.set(p[key], next.length);
      next.push({ ...p });
      added++;
    } else {
      Object.assign(next[at]!, p);
      updated++;
    }
  }
  return { rows: next, updated, added };
}

/** Pixels to scroll per frame while a drag is near an edge; zero outside the edge zone. */
export function autoScrollStep(
  distanceFromEdge: number,
  options: { zone?: number; maxSpeed?: number; curve?: number } = {},
): number {
  const { zone = 40, maxSpeed = 24, curve = 1 } = options;
  if (distanceFromEdge >= zone) return 0;
  const t = 1 - Math.max(0, distanceFromEdge) / zone;
  return Math.round(maxSpeed * t ** curve);
}
