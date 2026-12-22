/**
 * The exporting of `<war-grid>`: CSV, TSV, JSON, clipboard and XLSX. Loaded
 * with `import()` the first time an export runs, so it is not part of the
 * grid's first load.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridColumnFormat } from './element-format.js';
import type {
  WarGridExportData,
  WarGridExportFormat,
  WarGridExportOptions,
} from './element-workspace.js';
import { formatExcelNumberCode } from './export-excel-format.js';
import { formatCellText } from './local-data.js';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';

type Row = Record<string, unknown>;
type Grid = WarGridElement<Row>;
type Api = NonNullable<Grid['api']>;
type Column = ColumnDef<Row> & { readonly format?: WarGridColumnFormat };

interface ExportTarget {
  readonly element: Grid;
  readonly api: Api;
  readonly emit: (name: string, detail: unknown) => void;
}

const XLSX_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** The rows the scope selects, in the order the grid shows. */
function getScopeRows(
  api: Api,
  options: WarGridExportOptions,
): readonly Row[] {
  const scope = options.scope ?? 'filtered';
  if (scope === 'all') return api.getState().rows;
  if (scope !== 'selected') return api.getVisibleRows();
  return api.getState().selection.rowIds.flatMap((id) => {
    const row = api.getRowNode(id)?.data;
    return row ? [row] : [];
  });
}

/** A text cell that a spreadsheet would run as a formula gets a leading quote. */
function applyTextGuard(written: unknown): unknown {
  return protectSpreadsheetValue(written, { formulaGuard: 'prefix' });
}

/** Whether a value is data that a spreadsheet never reads as a formula. */
const isTypedValue = (value: unknown): boolean =>
  typeof value === 'number' ||
  typeof value === 'bigint' ||
  typeof value === 'boolean' ||
  value instanceof Date;

/** The text of a cell without a formatter; a date is ISO, not quoted JSON. */
function formatExportText(value: unknown): string {
  return value instanceof Date && !Number.isNaN(value.getTime())
    ? value.toISOString()
    : formatCellText(value);
}

/** One array of written values per row. */
function createMatrix(
  api: Api,
  rows: readonly Row[],
  columns: readonly Column[],
  isRaw: boolean,
  isGuarded: boolean,
): unknown[][] {
  return rows.map((row) =>
    columns.map((column) => {
      const value = api.getCellValue(row, column.id);
      const written = isRaw
        ? value
        : column.valueFormatter
          ? column.valueFormatter(value, row)
          : formatExportText(value);
      return isGuarded && !isTypedValue(value)
        ? applyTextGuard(written)
        : written;
    }),
  );
}

/** Rows as delimited text, quoted as RFC 4180 asks. */
function formatDelimited(
  lines: readonly (readonly unknown[])[],
  delimiter: string,
): string {
  return lines
    .map((line) =>
      line
        .map((value) => {
          const text =
            value instanceof Date ? value.toISOString() : formatCellText(value);
          return text.includes(delimiter) || /["\r\n]/u.test(text)
            ? `"${text.replaceAll('"', '""')}"`
            : text;
        })
        .join(delimiter),
    )
    .join('\r\n');
}

/** Downloads a blob through a temporary link. */
function emitDownload(doc: Document, blob: Blob, fileName: string): void {
  const link = doc.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Writes the text formats: CSV, TSV, clipboard and JSON. */
async function emitText(
  element: Grid,
  data: WarGridExportData,
  options: WarGridExportOptions,
): Promise<void> {
  const doc = element.ownerDocument;
  if (data.format === 'json') {
    const records = data.rows.map((row) =>
      Object.fromEntries(
        data.columns.map((column, index) => [column.id, row[index]]),
      ),
    );
    const text = JSON.stringify(records, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    return emitDownload(doc, blob, data.fileName);
  }
  const isGuarded = options.formulaGuard !== false;
  const headers = data.columns.map((column) =>
    isGuarded ? applyTextGuard(column.header) : column.header,
  );
  const lines =
    options.includeHeaders === false ? data.rows : [headers, ...data.rows];
  if (data.format === 'clipboard') {
    const clipboard = doc.defaultView?.navigator.clipboard;
    await clipboard?.writeText(formatDelimited(lines, '\t'));
    return;
  }
  const isTsv = data.format === 'tsv';
  const text = formatDelimited(lines, isTsv ? '\t' : ',');
  const type = isTsv ? 'text/tab-separated-values' : 'text/csv;charset=utf-8';
  const blob = new Blob([options.bom ? `\uFEFF${text}` : text], { type });
  emitDownload(doc, blob, data.fileName);
}

/** Excel number formats that follow the column `format`, row by row. */
function createCellStyle(columns: readonly Column[], locale: string) {
  const byId = new Map(columns.map((column) => [column.id, column]));
  return (context: { row: object; column: { id: string } }) => {
    const column = byId.get(context.column.id);
    const format = column?.format;
    if (!format || column.exportNumberFormat !== undefined) return undefined;
    const own = format.currencyField
      ? (context.row as Row)[format.currencyField]
      : undefined;
    const currency = typeof own === 'string' && own ? own : format.currency;
    const numberFormat = formatExcelNumberCode(format, locale, currency);
    return numberFormat === undefined ? undefined : { numberFormat };
  };
}

/** Writes the workbook. The writer is loaded only here; it types its own cells. */
async function emitWorkbook(
  target: ExportTarget,
  rows: readonly Row[],
  columns: readonly Column[],
  fileName: string,
  options: WarGridExportOptions,
): Promise<void> {
  const { createXlsxExport } = await import('./xlsx-export.js');
  const { element, api } = target;
  const locale =
    element.locale ?? element.closest('[lang]')?.getAttribute('lang') ?? 'en';
  // ISO date strings of a date column become real Excel dates.
  const typed = (column: Column): Column =>
    column.format?.type === 'date' && !column.exportType
      ? { ...column, exportType: 'date' }
      : column;
  const file = createXlsxExport(
    {
      getColumns: () => (api.getColumns() as readonly Column[]).map(typed),
      getCellValue: (row, id) => api.getCellValue(row, id),
      getVisibleRows: () => api.getVisibleRows(),
    },
    {
      format: 'xlsx',
      fileName,
      columns: columns.map((column) => column.id),
      includeHeader: options.includeHeaders !== false,
      exportCellStyle: createCellStyle(columns, locale),
    },
    () => undefined,
    () => undefined,
    rows,
  );
  const blob = new Blob([file.bytes], { type: XLSX_TYPE });
  emitDownload(element.ownerDocument, blob, file.fileName);
}

/** Writes the rows as a file or to the clipboard; false when cancelled. */
export async function createGridExport(
  target: ExportTarget,
  format: WarGridExportFormat,
  options: WarGridExportOptions,
): Promise<boolean> {
  const { element, api } = target;
  // No await without `loadRows`: the clipboard needs the user gesture.
  const source = options.loadRows
    ? ((await options.loadRows()) as readonly Row[])
    : getScopeRows(api, options);
  const shown = (api.getColumns() as readonly Column[]).filter(
    (column) =>
      column.exportable !== false &&
      column.utility === undefined &&
      (options.columns ? options.columns.includes(column.id) : !column.hidden),
  );
  const isData = format === 'json' || format === 'xlsx';
  const isGuarded = options.formulaGuard !== false && !isData;
  const isRaw = isData || options.useRawValues === true;
  const base = (options.fileName ?? 'export').replace(/\.[a-z]+$/iu, '');
  let data: WarGridExportData = {
    format,
    fileName: format === 'clipboard' ? base : `${base}.${format}`,
    columns: shown.map((column) => ({
      id: column.id,
      header: column.exportHeader ?? column.header ?? column.id,
    })),
    rows: createMatrix(api, source, shown, isRaw, isGuarded),
  };
  const answer = options.onBeforeExport?.(data);
  if (answer === false) return false;
  if (answer && typeof answer === 'object') {
    // Rows the application replaced are guarded too; a second pass is harmless.
    const rows = isGuarded
      ? answer.rows.map((row) => row.map(applyTextGuard))
      : answer.rows;
    data = { ...data, rows };
  }
  if (format === 'xlsx')
    await emitWorkbook(target, source, shown, base, options);
  else await emitText(element, data, options);
  options.onAfterExport?.(data);
  target.emit('war-export', {
    format,
    fileName: data.fileName,
    rows: data.rows.length,
  });
  return true;
}
