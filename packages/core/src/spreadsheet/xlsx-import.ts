/** The workbook of an XLSX file, read with the shared XLSX importer. */
import { toSerial } from '../grid/sheet-date-functions.js';
import {
  listXlsxSheets,
  parseXlsxImport,
  XlsxImportError,
} from '../grid/xlsx-import.js';
import { readZip } from '../grid/zip-read.js';
import { columnLettersToIndex, formatAddress, formatRect } from './address.js';
import type { WarSheetCell, WarSheetData, WarWorkbook } from './model.js';

export interface ImportLimits {
  readonly maxBytes: number;
  readonly maxCells: number;
}

/**
 * Refuses a file whose used area is larger than the limit before any table is
 * built: one far-away cell is enough to ask for billions of blanks.
 */
function checkArea(bytes: Uint8Array, limits: ImportLimits): void {
  const decoder = new TextDecoder();
  for (const entry of readZip(bytes, {
    maxTotalSize: limits.maxBytes,
  }).values()) {
    if (!/^xl\/worksheets\/[^/]+\.xml$/.test(entry.name)) continue;
    let rows = 0;
    let columns = 0;
    for (const m of decoder
      .decode(entry.read())
      .matchAll(/<(?:\w+:)?c\s[^>]*?\br="([A-Z]{1,3})(\d{1,7})"/g)) {
      columns = Math.max(columns, columnLettersToIndex(m[1]!) + 1);
      rows = Math.max(rows, Number(m[2]));
    }
    if (rows * columns > limits.maxCells)
      throw new XlsxImportError('The sheet has too many cells.', 'too-large');
  }
}

function importedCell(value: unknown): WarSheetCell | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (value instanceof Date)
    return { v: toSerial(value), s: { format: 'date' } };
  if (typeof value === 'string' && value.length > 1 && value.startsWith('='))
    return { f: value.replaceAll('_xlfn.', '') };
  return { v: value as string | number | boolean };
}

function importedSheet(
  bytes: Uint8Array,
  index: number,
  name: string,
  limits: ImportLimits,
): WarSheetData {
  const table = parseXlsxImport(bytes, {
    sheet: index,
    hasHeader: false,
    readFormulas: 'formulaText',
    maxBytes: limits.maxBytes,
  });
  const cells: Record<string, WarSheetCell> = {};
  const { row: top, column: left } = table.origin;
  table.rows.forEach((line, r) =>
    line.forEach((value, c) => {
      const cell = importedCell(value);
      if (cell) cells[formatAddress(top - 1 + r, left + c)] = cell;
    }),
  );
  return {
    name,
    cells,
    merges: table.merges.map((m) =>
      formatRect({
        top: m.firstRow,
        left: m.firstColumn,
        bottom: m.lastRow,
        right: m.lastColumn,
      }),
    ),
  };
}

/** Values, formulas, dates and merged cells of every visible sheet. Styles are not read. */
export function xlsxToWorkbook(
  bytes: Uint8Array,
  limits: ImportLimits,
): WarWorkbook {
  if (bytes.length > limits.maxBytes)
    throw new XlsxImportError('The file is too large.', 'too-large');
  checkArea(bytes, limits);
  return {
    sheets: listXlsxSheets(bytes)
      .filter((sheet) => !sheet.hidden)
      .map((sheet) => importedSheet(bytes, sheet.index, sheet.name, limits)),
  };
}
