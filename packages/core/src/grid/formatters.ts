import { isDevelopment } from '../listbox/dev.js';
import {
  GridConfigError,
  type ColumnDef,
  type GridApi,
} from './create-grid.js';
import {
  createCsvExport,
  downloadCsv,
  type CsvExport,
  type GridExportOptions,
} from './csv-export.js';
import { formatCellText } from './local-data.js';

/** Parameters passed to a formatter. */
export interface FormatterParams<TRow extends object> {
  readonly value: unknown;
  readonly row: TRow;
  readonly column: ColumnDef<TRow>;
  readonly locale: string;
}

export interface FormattedColumnDef<TRow extends object> {
  readonly id: string;
  /** Pure function from the raw value to display text. */
  readonly formatter?: (params: FormatterParams<TRow>) => unknown;
  /** Filter on the formatted text instead of the raw value. Defaults to false. */
  readonly filterUsesFormatted?: boolean;
}

export interface FormattedColumnsOptions<TRow extends object> {
  readonly columns: readonly FormattedColumnDef<TRow>[];
  readonly locale?: string;
  /** CSV export uses formatted text. Defaults to false (raw values). */
  readonly exportUsesFormatted?: boolean;
  /** Receives one error per column whose formatter failed. Defaults to console.error. */
  readonly onError?: (event: {
    readonly columnId: string;
    readonly error: unknown;
  }) => void;
  readonly development?: boolean;
}

export interface FormattedCell {
  readonly value: unknown;
  /** Display text, also the accessible name of the cell. */
  readonly text: string;
  /** True when the formatter failed and the raw value is shown. */
  readonly error: boolean;
}

export interface FormattedColumns<TRow extends object> {
  formatCell(row: TRow, columnId: string): FormattedCell;
  /** Reads a cell by row id: the raw value, or the formatted text with `formatted`. */
  getCellValue(
    rowId: string,
    columnId: string,
    options?: { readonly formatted?: boolean },
  ): unknown;
  getCellLabel(row: TRow, columnId: string): string;
  setExportUsesFormatted(formatted: boolean): void;
  /** Exports the visible rows as raw or formatted CSV. */
  exportCsv(options?: Omit<GridExportOptions, 'format'>): CsvExport;
  /** Sets a text filter on a column. Empty text clears it. */
  setFilter(columnId: string, text: string): void;
  dispose(): void;
}

const isThenable = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { then?: unknown }).then === 'function';

/**
 * Formats cell values for display without changing the values used by sort,
 * filter and export. A failing formatter shows the raw value and is reported
 * once per column.
 */
export function createFormattedColumns<TRow extends object>(
  api: GridApi<TRow>,
  options: FormattedColumnsOptions<TRow>,
): FormattedColumns<TRow> {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options?.columns))
    throw new GridConfigError('columns', 'expected an array');
  const locale = options.locale ?? 'en-US';
  const development = options.development ?? isDevelopment();
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const defs = new Map<string, FormattedColumnDef<TRow>>();
  options.columns.forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    if (def.formatter !== undefined && typeof def.formatter !== 'function')
      throw new GridConfigError(
        `columns[${i}].formatter`,
        'expected a function',
      );
    defs.set(def.id, def);
  });
  let exportFormatted = options.exportUsesFormatted === true;
  const reported = new Set<string>();
  const filters = new Map<string, string>();
  let disposed = false;

  const report = (columnId: string, error: unknown) => {
    if (reported.has(columnId)) return;
    reported.add(columnId);
    try {
      if (options.onError) options.onError({ columnId, error });
      else if (development || !development)
        console.error(`formatter "${columnId}" failed:`, error);
    } catch (e) {
      console.error(e);
    }
  };
  const requireColumn = (id: string) => {
    if (!known.has(id))
      throw new GridConfigError('columnId', `unknown column "${id}"`);
  };
  const formatCell = (row: TRow, columnId: string): FormattedCell => {
    requireColumn(columnId);
    const value = api.getCellValue(row, columnId);
    const def = defs.get(columnId);
    if (!def?.formatter)
      return { value, text: formatCellText(value), error: false };
    try {
      const result = def.formatter({
        value,
        row,
        column: known.get(columnId) as ColumnDef<TRow>,
        locale,
      });
      if (isThenable(result)) {
        void Promise.resolve(result).catch(() => undefined);
        throw new TypeError('A formatter must not return a Promise');
      }
      const text =
        typeof result === 'string'
          ? result
          : result === null || result === undefined
            ? ''
            : formatCellText(result);
      return { value, text, error: false };
    } catch (error) {
      report(columnId, error);
      return { value, text: formatCellText(value), error: true };
    }
  };
  const applyFilters = () => {
    if (disposed || api.isDisposed()) return;
    const rest: Record<string, unknown> = { ...api.getState().query.pipeline };
    delete rest.filter;
    delete rest.filterText;
    const active = [...filters.entries()];
    api.setPipeline(
      active.length
        ? {
            ...rest,
            filter: (row: TRow) =>
              active.every(([id, text]) => {
                const shown = defs.get(id)?.filterUsesFormatted
                  ? formatCell(row, id).text
                  : formatCellText(api.getCellValue(row, id));
                return shown.toLowerCase().includes(text.toLowerCase());
              }),
          }
        : rest,
    );
  };

  const controller: FormattedColumns<TRow> = {
    formatCell,
    getCellValue(rowId, columnId, opts = {}) {
      requireColumn(columnId);
      const node = api.getRowNode(rowId);
      if (!node) return undefined;
      return opts.formatted
        ? formatCell(node.data, columnId).text
        : api.getCellValue(node.data, columnId);
    },
    getCellLabel: (row, columnId) => formatCell(row, columnId).text,
    setExportUsesFormatted(value) {
      exportFormatted = value;
    },
    exportCsv(opts = {}) {
      const full: GridExportOptions = { ...opts, format: 'csv' };
      if (!exportFormatted) return api.exportData(full);
      const rows = api.getRowModel().visible;
      const file = createCsvExport(
        {
          getColumns: () => api.getColumns(),
          getCellValue: (row: TRow, id: string) => formatCell(row, id).text,
        },
        rows,
        full,
      );
      if (full.download !== false) downloadCsv(file);
      return file;
    },
    setFilter(columnId, text) {
      requireColumn(columnId);
      if (text) filters.set(columnId, text);
      else filters.delete(columnId);
      applyFilters();
    },
    dispose() {
      disposed = true;
      filters.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
