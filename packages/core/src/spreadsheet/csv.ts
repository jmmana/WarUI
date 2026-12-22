/** CSV text of a sheet, and the cells of a CSV file. */
import { csvQuoter } from '../grid/csv-export.js';
import { parseCsv } from '../grid/csv-import.js';
import { protectSpreadsheetValue } from '../grid/spreadsheet-formulas.js';
import { cellKey, keyColumn, keyRow } from './address.js';
import type { SheetState } from './model.js';

/** The used block as CSV. Text that would start a formula is neutralised. */
export function sheetToCsv(
  sheet: SheetState,
  value: (row: number, column: number) => unknown,
  delimiter: ',' | ';' = ',',
): string {
  let rows = 0;
  let columns = 0;
  for (const key of sheet.cells.keys()) {
    rows = Math.max(rows, keyRow(key) + 1);
    columns = Math.max(columns, keyColumn(key) + 1);
  }
  const quote = csvQuoter({
    delimiter,
    ...(delimiter === ';' && { decimalSeparator: ',' }),
  });
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    const line: string[] = [];
    for (let c = 0; c < columns; c++) {
      const cell = sheet.cells.get(cellKey(r, c));
      line.push(
        cell
          ? quote(protectSpreadsheetValue(value(r, c), {}, undefined, 'csv'))
          : '',
      );
    }
    lines.push(line.join(delimiter));
  }
  return lines.join('\r\n');
}

/** The texts of a CSV file, header row included. */
export function csvRows(file: string | ArrayBuffer): string[][] {
  const parsed = parseCsv(file, { hasHeader: false });
  return parsed.rows.map((row) => row.map((v) => String(v ?? '')));
}
