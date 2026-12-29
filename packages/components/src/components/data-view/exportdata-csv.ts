import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewExportContext, WarDataViewItem, WarDataViewRowColumn } from './types.js';
import { dataViewFeatures } from './features.js';
import { getExportCell, handleExportFailures, type WarDataViewExportFailures } from './exportcell.js';
import { formatJsonText } from './exportjsontext.js';

export interface WarDataViewCsvOptions {
  delimiter?: string;
  lineEnding?: '\r\n' | '\n';
  bom?: boolean;
  quoteAll?: boolean;
  escapeFormulas?: boolean;
  fileName?: string;
}

export interface WarDataViewJsonOptions {
  shape?: 'array' | 'grouped';
  includeMeta?: boolean;
  space?: number;
  dateFormat?: 'iso' | 'epoch';
}

export interface WarDataViewExportOptions {
  format?: string;
  scope?: 'page' | 'view' | 'selection' | 'all';
  columns?: 'visible' | 'all' | string[];
  values?: 'formatted' | 'raw';
  /** `all` and `selection` keep the order of the data and of `selectedKeys` instead of the current sort. */
  ignoreSort?: boolean;
  columnMap?: Record<
    string,
    {
      header?: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- public API: same `any` row as develop's exportdata.ts (file-level disable there), so typed user callbacks keep compiling
      value?: (row: any, ctx: WarDataViewExportContext) => unknown;
    }
  >;
  csvOptions?: WarDataViewCsvOptions;
  jsonOptions?: WarDataViewJsonOptions;
  xlsxOptions?: {
    sheetName?: string;
    freezeHeader?: boolean;
    autoWidth?: boolean;
    /** Marks formula-like text so it stays text when edited; false leaves the 2.0.0 style. */
    escapeFormulas?: boolean;
    /** One collapsible outline level for each group (`groupBy`, or the view's grouping). */
    outlineGroups?: boolean;
  };
  fileName?: string;
  /** Rows to export instead of a scope (used by chunked exports). */
  items?: unknown[];
  /** Trigger a browser download of the result. */
  download?: boolean;
  [extra: string]: unknown;
}

export interface WarDataViewExportResult {
  content: string;
  /** Binary payload for formats such as xlsx (content is its base64). */
  bytes?: Uint8Array;
  mimeType: string;
  fileName: string;
  rowCount: number;
  /** The export stopped at a failed part and holds the rows got until then. */
  partial?: boolean;
  format: string;
}

/** The row object behind each exported row, kept only for the outline, which may group by a field that is no column. */
export const rowItems = new WeakMap<unknown[], Record<string, unknown>>();

export interface ExportTable {
  /** The view state, for JSON metadata. */
  state?: unknown;
  /** The fields the view is grouped by, for XLSX outlines. */
  groupBy?: string[];
  /** The zone each column's dates are shown in; none is the machine's own. */
  timeZones?: (string | undefined)[];
  headers: string[];
  columns: WarDataViewRowColumn[];
  rows: unknown[][];
  items: Record<string, unknown>[];
  options: WarDataViewExportOptions;
}

export type WarDataViewExporter = (table: ExportTable) => {
  content: string;
  bytes?: Uint8Array;
  mimeType: string;
  extension: string;
  /** Each is reported as `war-export-warning`. */
  warnings?: string[];
};

export type Host = DataViewHost;

export const exporters = new Map<string, WarDataViewExporter>();

export function registerExporter(
  name: string,
  exporter: WarDataViewExporter,
): void {
  exporters.set(name, exporter);
}

/** Spreadsheet-safe CSV cell: formulas are neutralised unless escapeFormulas is false. */
export function getCsvField(
  value: unknown,
  options: WarDataViewCsvOptions = {},
): string {
  const delimiter = options.delimiter ?? ',';
  let text =
    value == null
      ? ''
      : value instanceof Date
        ? value.toISOString()
        : typeof value === 'object'
          ? formatJsonText(value).content
          : typeof value === 'string'
            ? value
            : (value as { toString(): string }).toString();
  if (options.escapeFormulas !== false && /^[=+\-@\t\r]/.test(text))
    text = `'${text}`;
  const quote =
    options.quoteAll ||
    text.includes('"') ||
    text.includes(delimiter) ||
    /[\r\n]/.test(text);
  return quote ? `"${text.replaceAll('"', '""')}"` : text;
}

export const csvField = getCsvField;

/** The current sort, for rows that do not come out of the sorted view. */
function getSortedItems(host: Host, items: WarDataViewItem[], isAsGiven?: boolean): WarDataViewItem[] {
  if (isAsGiven) return items;
  const entries = items.map((item): [number, WarDataViewItem] => [0, item]);
  return (dataViewFeatures.sortEntries?.(host as never, entries) ?? entries).map(([, item]) => item);
}

/** The rows a scope stands for, in the current sort. */
export function getScopeItems(host: Host, scope: string, ignoreSort?: boolean): Record<string, unknown>[] {
  if (scope === 'selection')
    return getSortedItems(
      host,
      host.selectedKeys
        .map((key: string | number) => host.getItemByKey(key))
        .filter((item): item is WarDataViewItem => item !== undefined),
      ignoreSort,
    );
  if (scope === 'all' && Array.isArray(host.data)) return getSortedItems(host, [...host.data], ignoreSort);
  return host.visible().map(([, item]: [unknown, WarDataViewItem]) => item);
}

function getPickedColumns(
  host: Host,
  options: WarDataViewExportOptions,
): WarDataViewRowColumn[] {
  const format = options.format ?? 'csv';
  const all: WarDataViewRowColumn[] = host.rowColumns?.length
    ? host.rowColumns
    : [];
  const wanted = options.columns ?? 'visible';
  const base = Array.isArray(wanted)
    ? wanted.map((field) => all.find((c) => c.field === field) ?? { field })
    : wanted === 'all'
      ? all
      : (host.shownColumns?.() ?? all);
  const fallback: WarDataViewRowColumn[] = base.length
    ? base
    : Object.keys(getScopeItems(host, 'view')[0] ?? {}).map((field) => ({
        field,
      }));
  return fallback.filter(
    (column) =>
      column.exportable !== false &&
      (!column.exportFormats || column.exportFormats.includes(format)),
  );
}

/** Builds the export table: headers, mapped values and the source items. */
export function createTable(
  host: Host,
  options: WarDataViewExportOptions,
  failures?: WarDataViewExportFailures,
): ExportTable {
  const items =
    (options.items as Record<string, unknown>[] | undefined) ??
    getScopeItems(host, options.scope ?? 'view', options.ignoreSort);
  const columns = getPickedColumns(host, options);
  const headers = columns.map(
    (column) =>
      options.columnMap?.[column.field]?.header ??
      column.exportHeader ??
      column.header ??
      column.field,
  );
  const failed: WarDataViewExportFailures = failures ?? new Map<string, { message: string; rowCount: number }>();
  // 100,000 weak entries make the garbage collector hold the page, so none is made unasked.
  const isOutlined = options.xlsxOptions?.outlineGroups;
  const rows = items.map((item) => {
    const row = columns.map((column) => getExportCell(host, options, item, column, failed));
    if (isOutlined) rowItems.set(row, item);
    return row;
  });
  // A caller that gathers several parts reports once itself.
  if (!failures) handleExportFailures(host, failed);
  return { headers, columns, rows, items, options };
}

export const buildTable = createTable;

/** How many rows a scope would export. */
export function getExportRowCount(
  host: Host,
  options: WarDataViewExportOptions = {},
): number {
  return getScopeItems(host, options.scope ?? 'view').length;
}

/** The table as delimited text. */
export function getCsvExport(table: ExportTable): {
  content: string;
  mimeType: string;
  extension: string;
} {
  const csv = table.options.csvOptions ?? {};
  const eol = csv.lineEnding ?? '\r\n';
  const delimiter = csv.delimiter ?? ',';
  const lines = [table.headers, ...table.rows].map((row) =>
    row.map((cell) => getCsvField(cell, csv)).join(delimiter),
  );
  return {
    content: `${csv.bom ? '﻿' : ''}${lines.join(eol)}`,
    mimeType: 'text/csv;charset=utf-8',
    extension: 'csv',
  };
}

export const toCsv = getCsvExport;
