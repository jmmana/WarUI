import {
  protectSpreadsheetValue,
  type GridFormulaOptions,
} from './spreadsheet-formulas.js';
import type { ColumnDef, GridApi } from './create-grid.js';
import { renderValue } from './renderer.js';

export type GridExportScope = 'all' | 'filtered' | 'visible' | 'selected';
export type GridExportValueMode = 'raw' | 'formatted';

export interface GridExportValueContext<TRow extends object> {
  readonly row: TRow;
  readonly column: ColumnDef<TRow>;
  readonly value: unknown;
  readonly format: 'csv' | 'json' | 'xlsx';
}

export interface CsvDialect {
  readonly delimiter?: string;
  readonly quoteChar?: string;
  readonly quoteMode?: 'minimal' | 'all' | 'nonNumeric';
  readonly lineEnding?: '\n' | '\r\n';
  readonly includeBom?: boolean;
  readonly decimalSeparator?: '.' | ',';
}

export interface GridExportOptions extends GridFormulaOptions {
  readonly csv?: CsvDialect;
  readonly download?: boolean;
  readonly valueMode?: GridExportValueMode;
  readonly format: 'csv';
  readonly fileName?: string;
  readonly includeHeader?: boolean;
  readonly scope?: GridExportScope;
  readonly columns?: readonly string[];
  readonly includeHiddenColumns?: boolean;
}

export interface CsvExport {
  readonly fileName: string;
  readonly text: string;
}

export function resolveExportValue<TRow extends object>(
  context: GridExportValueContext<TRow>,
  mode: GridExportValueMode,
): unknown {
  const { column, row, value } = context;
  if (column.exportValueGetter) return column.exportValueGetter(context);
  if (mode === 'formatted') {
    const formatted =
      column.exportFormatter?.(value) ?? column.valueFormatter?.(value, row);
    if (formatted !== undefined) return formatted.replace(/<[^<>]*>/gu, '');
  }
  return value;
}

function csvQuoter(dialect: CsvDialect) {
  const delimiter = dialect.delimiter ?? ',';
  const quote = dialect.quoteChar ?? '"';
  if (
    [...delimiter].length !== 1 ||
    [...quote].length !== 1 ||
    /[\r\n]/u.test(delimiter + quote)
  ) {
    throw new RangeError(
      'CSV delimiter and quote must each be one character other than a line break.',
    );
  }
  if (delimiter === quote)
    throw new RangeError('CSV delimiter and quote must differ.');

  return (value: unknown): string => {
    const numeric = typeof value === 'number' && Number.isFinite(value);
    const string =
      value instanceof Date
        ? Number.isNaN(value.getTime())
          ? ''
          : value.toISOString()
        : typeof value === 'object' && value !== null
          ? (JSON.stringify(value) ?? '')
          : String(renderValue(value) ?? '');
    const text =
      numeric && dialect.decimalSeparator === ','
        ? string.replace('.', ',')
        : string;
    if (
      dialect.quoteMode === 'all' ||
      (dialect.quoteMode === 'nonNumeric' && !numeric) ||
      text.includes(delimiter) ||
      text.includes(quote) ||
      /[\r\n]/u.test(text)
    ) {
      return `${quote}${text.replaceAll(quote, quote + quote)}${quote}`;
    }
    return text;
  };
}

function resolveColumns<TRow extends object>(
  columns: readonly ColumnDef<TRow>[],
  options: GridExportOptions,
  onDuplicate?: (ids: readonly string[]) => void,
): readonly ColumnDef<TRow>[] {
  const exportable = (column: ColumnDef<TRow>) =>
    column.exportable !== false && column.utility === undefined;
  if (options.columns) {
    if (!options.columns.length)
      throw new RangeError('CSV export requires at least one column.');
    const index = new Map(columns.map((column) => [column.id, column]));
    const unknown = [
      ...new Set(options.columns.filter((id) => !index.has(id))),
    ];
    if (unknown.length)
      throw new RangeError(
        `Unknown CSV export columns: ${unknown.join(', ')}.`,
      );
    const unique = new Set<string>();
    const duplicates = new Set<string>();
    for (const id of options.columns) {
      if (unique.has(id)) duplicates.add(id);
      else unique.add(id);
    }
    if (duplicates.size) onDuplicate?.([...duplicates]);
    return [...unique].flatMap((id) => {
      const column = index.get(id);
      return column && exportable(column) ? [column] : [];
    });
  }

  const visible = columns.filter(
    (column) => !column.hidden && exportable(column),
  );
  const ordered = visible
    .map((column, index) => ({ column, index }))
    .sort(
      (a, b) =>
        (a.column.exportOrder ?? a.index) - (b.column.exportOrder ?? b.index),
    )
    .map(({ column }) => column);
  return options.includeHiddenColumns
    ? [
        ...ordered,
        ...columns.filter((column) => column.hidden && exportable(column)),
      ]
    : ordered;
}

export function createCsvExport<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>,
  rows: readonly TRow[],
  options: GridExportOptions,
  onError?: (columnId: string, error: unknown) => void,
  onDuplicate?: (ids: readonly string[]) => void,
): CsvExport {
  const dialect = options.csv ?? {};
  const quoteCsv = csvQuoter(dialect);
  const delimiter = dialect.delimiter ?? ',';
  const columns = resolveColumns(grid.getColumns(), options, onDuplicate);
  const records = rows.map((row) =>
    columns
      .map((column) => {
        try {
          const value = grid.getCellValue(row, column.id);
          return quoteCsv(
            protectSpreadsheetValue(
              resolveExportValue(
                { row, column, value, format: options.format },
                options.valueMode ?? 'raw',
              ),
              options,
              { row, columnId: column.id, format: 'csv' },
            ),
          );
        } catch (error) {
          if (!onError) throw error;
          onError(column.id, error);
          return '';
        }
      })
      .join(delimiter),
  );
  if (options.includeHeader !== false) {
    records.unshift(
      columns
        .map((column) =>
          quoteCsv(
            protectSpreadsheetValue(
              column.exportHeader ?? column.header ?? column.id,
              options,
            ),
          ),
        )
        .join(delimiter),
    );
  }
  const baseName = options.fileName?.trim() || 'export';
  const lineEnding = dialect.lineEnding ?? '\r\n';
  const body = records.join(lineEnding);
  return {
    fileName: /\.csv$/iu.test(baseName) ? baseName : `${baseName}.csv`,
    text:
      (dialect.includeBom ? '\uFEFF' : '') +
      body +
      (dialect.lineEnding && records.length ? lineEnding : ''),
  };
}

export function downloadCsv(
  file: CsvExport,
  format: 'csv' | 'json' = 'csv',
): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(
    new Blob([file.text], {
      type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = file.fileName;
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
