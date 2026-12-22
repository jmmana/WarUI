/** Finding text in the cells of a sheet, row by row. */
import { keyColumn, keyRow, type CellPoint } from './address.js';
import type { SheetState } from './model.js';

export interface FindOptions {
  readonly matchCase?: boolean;
  /** The whole text of the cell must match. */
  readonly wholeCell?: boolean;
}

/** Cells whose shown text holds the query, in reading order. */
export function findCells(
  sheet: SheetState,
  query: string,
  text: (row: number, column: number) => string,
  options: FindOptions = {},
): CellPoint[] {
  if (!query) return [];
  const fold = (s: string) => (options.matchCase ? s : s.toLocaleLowerCase());
  const wanted = fold(query);
  const out: CellPoint[] = [];
  for (const key of [...sheet.cells.keys()].sort((a, b) => a - b)) {
    const row = keyRow(key);
    const column = keyColumn(key);
    const shown = fold(text(row, column));
    if (options.wholeCell ? shown === wanted : shown.includes(wanted))
      out.push({ row, column });
  }
  return out;
}
