/** Sorting and filtering a block of cells. */
import type { Scalar } from '../grid/sheet-functions.js';
import { cellKey, parseRect, type CellRect } from './address.js';
import { isLocked, movedContent, setCell } from './editing.js';
import type { SheetState, WarRangeFilter } from './model.js';
import type { SheetOperation } from './operations.js';

/** Numbers before text before logical values; blanks go last in both directions. */
function compareValues(a: Scalar, b: Scalar, locale: string): number {
  const rank = (v: Scalar) =>
    typeof v === 'number' ? 0 : typeof v === 'boolean' ? 2 : 1;
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  return typeof a === 'number'
    ? a - (b as number)
    : String(a).localeCompare(String(b), locale, { numeric: true });
}

export interface SortRequest {
  readonly rect: CellRect;
  readonly column: number;
  readonly descending: boolean;
  readonly locale: string;
  readonly value: (row: number, column: number) => Scalar;
}

/** Reorders the rows of a block by one column. A block with locked cells is left alone. */
export function sortRange(
  sheet: SheetState,
  { rect, column, descending, locale, value }: SortRequest,
): SheetOperation[] {
  const rows: number[] = [];
  const bottom = Math.min(rect.bottom, sheet.meta.rows - 1);
  for (let row = rect.top; row <= bottom; row++) {
    for (let c = rect.left; c <= rect.right; c++)
      if (isLocked(sheet, row, c)) return [];
    rows.push(row);
  }
  const blank = (v: Scalar) => v === null || v === '';
  const sorted = [...rows].sort((x, y) => {
    const a = value(x, column);
    const b = value(y, column);
    if (blank(a) || blank(b)) return Number(blank(a)) - Number(blank(b));
    return compareValues(a, b, locale) * (descending ? -1 : 1) || x - y;
  });
  const out: SheetOperation[] = [];
  sorted.forEach((from, i) => {
    const to = rows[i]!;
    if (from === to) return;
    for (let c = rect.left; c <= rect.right; c++) {
      const cell = sheet.cells.get(cellKey(from, c));
      out.push(setCell(sheet, to, c, movedContent(cell, to - from, 0)));
    }
  });
  return out;
}

/** Rows a filter hides; the first row of its range is the header. */
export function filteredRows(
  filter: WarRangeFilter | undefined,
  text: (row: number, column: number) => string,
  columnIndex: (letters: string) => number,
): number[] {
  const rect = filter && parseRect(filter.range);
  if (!rect) return [];
  const tests = Object.entries(filter.columns).map(
    ([letters, accepted]) =>
      [columnIndex(letters), new Set(accepted)] as const,
  );
  const out: number[] = [];
  for (let row = rect.top + 1; row <= rect.bottom; row++)
    if (tests.some(([column, accepted]) => !accepted.has(text(row, column))))
      out.push(row);
  return out;
}
