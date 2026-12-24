import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewExportContext, WarDataViewItem, WarDataViewRowColumn } from './types.js';
import { dataViewFeatures } from './features.js';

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
  format: string;
}

export interface ExportTable {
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
export function csvField(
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
          ? JSON.stringify(value)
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
): ExportTable {
  const items =
    (options.items as Record<string, unknown>[] | undefined) ??
    getScopeItems(host, options.scope ?? 'view', options.ignoreSort);
  const columns = getPickedColumns(host, options);
  const values = options.values ?? 'formatted';
  const format = options.format ?? 'csv';
  const headers = columns.map(
    (column) =>
      options.columnMap?.[column.field]?.header ??
      column.exportHeader ??
      column.header ??
      column.field,
  );
  const rows = items.map((item) =>
    columns.map((column) => {
      const context: WarDataViewExportContext = { column, format, values };
      const mapped = options.columnMap?.[column.field]?.value;
      if (mapped) return mapped(item, context);
      if (column.exportValue) return column.exportValue(item, context);
      if (values === 'formatted' && column.format) {
        const text = dataViewFeatures.formatValue?.(host as never, item, column);
        if (typeof text === 'string') return text;
      }
      return item[column.field];
    }),
  );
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

export function toCsv(table: ExportTable): {
  content: string;
  mimeType: string;
  extension: string;
} {
  const csv = table.options.csvOptions ?? {};
  const eol = csv.lineEnding ?? '\r\n';
  const delimiter = csv.delimiter ?? ',';
  const lines = [table.headers, ...table.rows].map((row) =>
    row.map((cell) => csvField(cell, csv)).join(delimiter),
  );
  return {
    content: `${csv.bom ? '﻿' : ''}${lines.join(eol)}`,
    mimeType: 'text/csv;charset=utf-8',
    extension: 'csv',
  };
}
