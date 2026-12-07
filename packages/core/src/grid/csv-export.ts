import {
  protectSpreadsheetValue,
  type GridFormulaOptions,
} from './spreadsheet-formulas.js';
import type { ColumnDef } from './create-grid.js';
import { renderValue } from './renderer.js';
import {
  buildHeaderMatrix,
  type ExportHeaderGroup,
  type ExportHeaderGroupMode,
} from './export-headers.js';
import {
  buildExportRows,
  usesRowModel,
  type ExportRecord,
  type ExportRowGrid,
  type ExportRowOptions,
} from './export-rows.js';
import {
  createExportLocaleFormatter,
  hasLocaleOptions,
  type ExportLocaleFormatter,
  type ExportLocaleOptions,
  type ExportLocaleWarning,
} from './export-locale.js';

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

export type GridExportOutput = 'download' | 'blob' | 'string' | 'callback' | 'tab';

export interface GridExportOptions
  extends GridFormulaOptions, ExportLocaleOptions, ExportRowOptions {
  /** Where `runExport` delivers the file. Default `download`. */
  readonly output?: GridExportOutput;
  /** Receives the file in chunks when `output` is `callback`. */
  readonly onChunk?: (
    chunk: string | Uint8Array,
    info: { readonly index: number; readonly last: boolean },
  ) => void | Promise<void>;
  /** Overrides the MIME type of the produced file. */
  readonly mimeType?: string;
  /** Aborts the export; the promise rejects with an `AbortError`. */
  readonly signal?: AbortSignal;
  /** Called after each processed row. */
  readonly progress?: (processed: number, total: number) => void;
  /** Multi-level header groups, built from column ids. */
  readonly headerGroups?: readonly ExportHeaderGroup[];
  readonly headerGroupMode?: ExportHeaderGroupMode;
  readonly flattenSeparator?: string;
  /** What to write for aggregates that have no formula mapping. Default `value`. */
  readonly formulaFallback?: 'value' | 'blank';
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
  locale?: ExportLocaleFormatter,
): unknown {
  const { column, row, value } = context;
  if (column.exportValueGetter) return column.exportValueGetter(context);
  if (mode === 'formatted') {
    const formatted =
      column.exportFormatter?.(value) ?? column.valueFormatter?.(value, row);
    if (formatted !== undefined) return formatted.replace(/<[^<>]*>/gu, '');
    const localized = locale?.format(value);
    if (localized !== undefined) return localized;
  }
  return value;
}

/** The CSV field quoter of `createCsvExport`, shared with streaming exports (GRID-A20-F25). */
export function csvQuoter(dialect: CsvDialect) {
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

export function resolveColumns<TRow extends object>(
  columns: readonly ColumnDef<TRow>[],
  options: Pick<GridExportOptions, 'columns' | 'includeHiddenColumns'>,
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
  grid: ExportRowGrid<TRow>,
  rows: readonly TRow[],
  options: GridExportOptions,
  onError?: (columnId: string, error: unknown) => void,
  onDuplicate?: (ids: readonly string[]) => void,
  onLocaleWarning?: (code: ExportLocaleWarning) => void,
  gridLocale?: string,
): CsvExport {
  const dialect = options.csv ?? {};
  const quoteCsv = csvQuoter(dialect);
  const delimiter = dialect.delimiter ?? ',';
  const exported = resolveColumns(grid.getColumns(), options, onDuplicate);
  const locale =
    options.valueMode === 'formatted' &&
    (hasLocaleOptions(options) || gridLocale !== undefined)
      ? createExportLocaleFormatter(options, gridLocale, onLocaleWarning)
      : undefined;
  const model = usesRowModel(options)
    ? buildExportRows(grid, rows, exported, options)
    : undefined;
  const columns = model?.columns ?? exported;
  const body: readonly ExportRecord<TRow>[] =
    model?.records ??
    rows.map((row) => ({ kind: 'leaf' as const, level: 0, row }));
  const text = (value: unknown): string => quoteCsv(value);
  const records = body.map((record, recordIndex) => {
    options.signal?.throwIfAborted();
    options.progress?.(recordIndex + 1, body.length);
    return columns
      .map((column, columnIndex) => {
        if (record.kind !== 'leaf' || record.row === undefined) {
          if (columnIndex === 0 && record.label !== undefined)
            return text(protectSpreadsheetValue(record.label, options));
          const aggregate = record.aggregates?.get(column.id)?.value;
          return aggregate === undefined || aggregate === null
            ? ''
            : text(aggregate);
        }
        const row = record.row;
        try {
          const value = grid.getCellValue(row, column.id);
          return quoteCsv(
            protectSpreadsheetValue(
              resolveExportValue(
                { row, column, value, format: options.format },
                options.valueMode ?? 'raw',
                locale,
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
      .join(delimiter);
  });
  if (options.includeHeader !== false) {
    const matrix = buildHeaderMatrix(
      columns.map((column) => ({
        id: column.id,
        label: column.exportHeader ?? column.header ?? column.id,
      })),
      options,
      false,
    );
    records.unshift(
      ...matrix.rows.map((labels) =>
        labels
          .map((label) =>
            quoteCsv(protectSpreadsheetValue(label, options)),
          )
          .join(delimiter),
      ),
    );
  }
  const baseName = options.fileName?.trim() || 'export';
  const lineEnding = dialect.lineEnding ?? '\r\n';
  const joined = records.join(lineEnding);
  return {
    fileName: /\.csv$/iu.test(baseName) ? baseName : `${baseName}.csv`,
    text:
      (dialect.includeBom ? '\uFEFF' : '') +
      joined +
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
