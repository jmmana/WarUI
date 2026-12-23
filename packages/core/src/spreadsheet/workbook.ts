/** Reading the JSON value into sheets, and writing it back. */
import {
  cellKey,
  columnLettersToIndex,
  formatAddress,
  indexToColumnLetters,
  keyColumn,
  keyRow,
  maxSheetColumns,
  maxSheetRows,
  parseAddress,
} from './address.js';
import type {
  BookState,
  SheetMeta,
  SheetState,
  WarCellValue,
  WarSheetCell,
  WarSheetData,
  WarWorkbook,
} from './model.js';

export const defaultRows = 100;
export const defaultColumns = 26;

let nextId = 1;

const clamp = (n: number | undefined, fallback: number, max: number) =>
  Number.isFinite(n) ? Math.min(Math.max(Math.trunc(n!), 0), max) : fallback;

/** The stored form of a cell given as an object or as a bare value. */
export function normalizeCell(
  input: WarSheetCell | WarCellValue | null | undefined,
): WarSheetCell | undefined {
  if (input === null || input === undefined || input === '') return undefined;
  if (typeof input !== 'object')
    return typeof input === 'string' && input.length > 1 && input[0] === '='
      ? { f: input }
      : { v: input };
  const { v, f, s, note, locked } = input;
  const cell: WarSheetCell = {
    ...(f
      ? { f: f.startsWith('=') ? f : `=${f}` }
      : v !== undefined && v !== '' && { v }),
    ...(s && Object.keys(s).length > 0 && { s }),
    ...(note && { note }),
    ...(locked !== undefined && { locked }),
  };
  return Object.keys(cell).length ? cell : undefined;
}

function sizes(
  input: Readonly<Record<string, number>> | undefined,
  index: (key: string) => number,
): Record<number, number> {
  const out: Record<number, number> = {};
  for (const [key, size] of Object.entries(input ?? {})) {
    const at = index(key);
    if (at >= 0 && Number.isFinite(size) && size > 0) out[at] = size;
  }
  return out;
}

function readCells(data: WarSheetData): Map<number, WarSheetCell> {
  const cells = new Map<number, WarSheetCell>();
  for (const [address, input] of Object.entries(data.cells ?? {})) {
    const at = parseAddress(address);
    const cell = normalizeCell(input);
    if (at && cell) cells.set(cellKey(at.row, at.column), cell);
  }
  return cells;
}

function readMeta(
  data: WarSheetData,
  cells: ReadonlyMap<number, WarSheetCell>,
): SheetMeta {
  let lastRow = 0;
  let lastColumn = 0;
  for (const key of cells.keys()) {
    lastRow = Math.max(lastRow, keyRow(key) + 1);
    lastColumn = Math.max(lastColumn, keyColumn(key) + 1);
  }
  const rows = clamp(data.rows, Math.max(defaultRows, lastRow), maxSheetRows);
  const columns = clamp(
    data.columns,
    Math.max(defaultColumns, lastColumn),
    maxSheetColumns,
  );
  return {
    rows: Math.max(rows, 1),
    columns: Math.max(columns, 1),
    widths: sizes(data.columnWidths, columnLettersToIndex),
    heights: sizes(data.rowHeights, (row) => Number(row) - 1),
    hiddenColumns: (data.hiddenColumns ?? []).map(columnLettersToIndex),
    hiddenRows: (data.hiddenRows ?? []).map((row) => row - 1),
    frozenRows: clamp(data.frozenRows, 0, rows),
    frozenColumns: clamp(data.frozenColumns, 0, columns),
    merges: data.merges ?? [],
    conditionalFormats: data.conditionalFormats ?? [],
    validations: data.validations ?? [],
    ...(data.filter && { filter: data.filter }),
    protected: data.protected === true,
  };
}

/** A sheet of the in-memory form. */
export function createSheet(data: WarSheetData): SheetState {
  const cells = readCells(data);
  return {
    id: nextId++,
    name: data.name,
    meta: readMeta(data, cells),
    cells,
  };
}

/** A sheet name that is not taken, without the characters a formula cannot quote. */
export function freeSheetName(
  book: BookState,
  wanted: string,
  except?: SheetState,
): string {
  const base =
    wanted
      .replace(/[\\/?*[\]:!]/g, ' ')
      .trim()
      .slice(0, 31) || 'Sheet';
  const taken = new Set(
    book.sheets.filter((s) => s !== except).map((s) => s.name.toLowerCase()),
  );
  let name = base;
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${base} (${i})`;
  return name;
}

/** Sheets of a JSON value; an empty value gives one empty sheet. */
export function readWorkbook(value: WarWorkbook | null | undefined): BookState {
  const book: BookState = { sheets: [] };
  for (const data of value?.sheets ?? []) {
    const name = freeSheetName(
      book,
      data.name || `Sheet${book.sheets.length + 1}`,
    );
    book.sheets.push(createSheet({ ...data, name }));
  }
  if (!book.sheets.length) book.sheets.push(createSheet({ name: 'Sheet1' }));
  return book;
}

const named = <T>(
  input: Readonly<Record<number, T>>,
  key: (index: number) => string,
) =>
  Object.fromEntries(
    Object.entries(input).map(([i, v]) => [key(Number(i)), v]),
  );

/** The JSON form of one sheet; defaults are left out. */
export function writeSheet(sheet: SheetState): WarSheetData {
  const m = sheet.meta;
  const cells: Record<string, WarSheetCell> = {};
  for (const key of [...sheet.cells.keys()].sort((a, b) => a - b))
    cells[formatAddress(keyRow(key), keyColumn(key))] = sheet.cells.get(key)!;
  const some = (o: object) => Object.keys(o).length > 0;
  return {
    name: sheet.name,
    rows: m.rows,
    columns: m.columns,
    cells,
    ...(some(m.widths) && {
      columnWidths: named(m.widths, indexToColumnLetters),
    }),
    ...(some(m.heights) && {
      rowHeights: named(m.heights, (i) => String(i + 1)),
    }),
    ...(m.hiddenColumns.length && {
      hiddenColumns: m.hiddenColumns.map(indexToColumnLetters),
    }),
    ...(m.hiddenRows.length && { hiddenRows: m.hiddenRows.map((r) => r + 1) }),
    ...(m.frozenRows && { frozenRows: m.frozenRows }),
    ...(m.frozenColumns && { frozenColumns: m.frozenColumns }),
    ...(m.merges.length && { merges: m.merges }),
    ...(m.conditionalFormats.length && {
      conditionalFormats: m.conditionalFormats,
    }),
    ...(m.validations.length && { validations: m.validations }),
    ...(m.filter && { filter: m.filter }),
    ...(m.protected && { protected: true }),
  };
}

export const writeWorkbook = (
  book: BookState,
  activeSheet = 0,
): WarWorkbook => ({
  sheets: book.sheets.map(writeSheet),
  activeSheet,
});
