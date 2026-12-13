/* eslint-disable @typescript-eslint/no-base-to-string */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type {
  WarDataViewExportContext,
  WarDataViewRowColumn,
} from './types.js';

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
  columnMap?: Record<
    string,
    {
      header?: string;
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

type Host = any;
const exporters = new Map<string, WarDataViewExporter>();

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
          : String(value);
  if (options.escapeFormulas !== false && /^[=+\-@\t\r]/.test(text))
    text = `'${text}`;
  const quote =
    options.quoteAll ||
    text.includes('"') ||
    text.includes(delimiter) ||
    /[\r\n]/.test(text);
  return quote ? `"${text.replaceAll('"', '""')}"` : text;
}

function scopeItems(host: Host, scope: string): Record<string, unknown>[] {
  if (scope === 'selection')
    return host.selectedKeys
      .map((key: string | number) => host.getItemByKey(key))
      .filter(Boolean);
  if (scope === 'all' && Array.isArray(host.data)) return [...host.data];
  return host.visible().map(([, item]: [unknown, any]) => item);
}

function pickColumns(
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
      : ((host.shownColumns?.() as WarDataViewRowColumn[]) ?? all);
  const fallback: WarDataViewRowColumn[] = base.length
    ? base
    : Object.keys(scopeItems(host, 'view')[0] ?? {}).map((field) => ({
        field,
      }));
  return fallback.filter(
    (column) =>
      column.exportable !== false &&
      (!column.exportFormats || column.exportFormats.includes(format)),
  );
}

/** Builds the export table: headers, mapped values and the source items. */
export function buildTable(
  host: Host,
  options: WarDataViewExportOptions,
): ExportTable {
  const items =
    (options.items as Record<string, unknown>[] | undefined) ??
    scopeItems(host, options.scope ?? 'view');
  const columns = pickColumns(host, options);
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
        const text = dataViewFeatures.formatValue?.(host, item, column);
        if (typeof text === 'string') return text;
      }
      return item[column.field];
    }),
  );
  return { headers, columns, rows, items, options };
}

export function getExportRowCount(
  host: Host,
  options: WarDataViewExportOptions = {},
): number {
  return scopeItems(host, options.scope ?? 'view').length;
}

function toCsv(table: ExportTable): {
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

function grouped(
  records: Record<string, unknown>[],
  by: string,
): Record<string, Record<string, unknown>[]> {
  const out: Record<string, Record<string, unknown>[]> = {};
  for (const record of records) (out[String(record[by])] ??= []).push(record);
  return out;
}

function jsonValue(value: unknown, json: WarDataViewJsonOptions): unknown {
  if (value instanceof Date)
    return json.dateFormat === 'epoch' ? value.getTime() : value.toISOString();
  return value;
}

function toJson(table: ExportTable): {
  content: string;
  mimeType: string;
  extension: string;
} {
  const json = table.options.jsonOptions ?? {};
  const records = table.rows.map((row) =>
    Object.fromEntries(
      row.map((cell, index) => [
        table.columns[index]!.field,
        jsonValue(cell, json),
      ]),
    ),
  );
  let body: unknown = records;
  if (json.shape === 'grouped') {
    const by = table.options.groupBy as string | undefined;
    body = by ? grouped(records, by) : { all: records };
  }
  if (json.includeMeta)
    body = {
      meta: {
        count: records.length,
        exportedAt: new Date().toISOString(),
        columns: table.columns.map((c) => c.field),
      },
      data: body,
    };
  return {
    content: JSON.stringify(body, null, json.space),
    mimeType: 'application/json',
    extension: 'json',
  };
}

export function exportData(
  host: Host,
  options: WarDataViewExportOptions = {},
): WarDataViewExportResult | undefined {
  const format = options.format ?? 'csv';
  const table = buildTable(host, options);
  const before = host.emit(
    'before-export',
    { format, scope: options.scope ?? 'view', rowCount: table.rows.length },
    { cancelable: true },
  );
  if (before === false) return undefined;
  const run: WarDataViewExporter | undefined =
    exporters.get(format) ??
    (format === 'json' ? toJson : format === 'csv' ? toCsv : undefined);
  if (!run)
    throw new Error(`WarDataView: no exporter registered for "${format}"`);
  const out = run(table);
  const name = options.fileName ?? options.csvOptions?.fileName ?? 'export';
  const result: WarDataViewExportResult = {
    content: out.content,
    ...((out as { bytes?: Uint8Array }).bytes
      ? { bytes: (out as { bytes: Uint8Array }).bytes }
      : {}),
    mimeType: out.mimeType,
    fileName: `${name}.${out.extension}`,
    rowCount: table.rows.length,
    format,
  };
  if (options.download) downloadResult(result);
  host.emit('after-export', {
    format,
    fileName: result.fileName,
    rowCount: result.rowCount,
  });
  return result;
}

export interface WarDataViewExportSource {
  total: number;
  fetchForExport(range: {
    start: number;
    end: number;
    signal: AbortSignal;
  }): Promise<Record<string, unknown>[]>;
}
export interface WarDataViewAsyncExportOptions extends WarDataViewExportOptions {
  chunkSize?: number;
  signal?: AbortSignal;
  /** Remote rows; without it the local scope is chunked. */
  source?: WarDataViewExportSource;
}

const tick = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

/** Exports in chunks with progress events and cancellation through an AbortSignal. */
export async function exportDataAsync(
  host: Host,
  options: WarDataViewAsyncExportOptions = {},
): Promise<WarDataViewExportResult | undefined> {
  const chunk = Math.max(1, options.chunkSize ?? 1000);
  const controller = new AbortController();
  const outer = options.signal;
  const forward = (): void => controller.abort();
  outer?.addEventListener('abort', forward, { once: true });
  const cancelled = (done: number, total: number): never => {
    host.emit('export-cancelled', { done, total });
    throw new DOMException('Export cancelled', 'AbortError');
  };
  try {
    const source = options.source ?? host.stateOptions?.exportSource;
    const local = source ? [] : scopeItems(host, options.scope ?? 'view');
    const total = source ? source.total : local.length;
    const rows: unknown[][] = [];
    const items: Record<string, unknown>[] = [];
    let table: ExportTable | undefined;
    for (let start = 0; start < Math.max(total, 1); start += chunk) {
      if (controller.signal.aborted || outer?.aborted) cancelled(start, total);
      const end = Math.min(total, start + chunk);
      const slice = source
        ? await source.fetchForExport({ start, end, signal: controller.signal })
        : local.slice(start, end);
      if (controller.signal.aborted || outer?.aborted) cancelled(start, total);
      const part = buildTable(host, { ...options, items: slice });
      table ??= part;
      rows.push(...part.rows);
      items.push(...part.items);
      host.emit('export-progress', { done: end, total });
      await tick();
    }
    const full: ExportTable = {
      ...(table ?? buildTable(host, { ...options, items: [] })),
      rows,
      items,
      options,
    };
    const format = options.format ?? 'csv';
    const run: WarDataViewExporter | undefined =
      exporters.get(format) ??
      (format === 'json' ? toJson : format === 'csv' ? toCsv : undefined);
    if (!run)
      throw new Error(`WarDataView: no exporter registered for "${format}"`);
    const out = run(full);
    const result: WarDataViewExportResult = {
      content: out.content,
      ...((out as { bytes?: Uint8Array }).bytes
        ? { bytes: (out as { bytes: Uint8Array }).bytes }
        : {}),
      mimeType: out.mimeType,
      fileName: `${options.fileName ?? 'export'}.${out.extension}`,
      rowCount: rows.length,
      format,
    };
    if (options.download) downloadResult(result);
    host.emit('after-export', {
      format,
      fileName: result.fileName,
      rowCount: result.rowCount,
    });
    return result;
  } finally {
    outer?.removeEventListener('abort', forward);
  }
}

function downloadResult(result: WarDataViewExportResult): void {
  const url = URL.createObjectURL(
    new Blob([(result.bytes as BlobPart | undefined) ?? result.content], {
      type: result.mimeType,
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = result.fileName;
  link.click();
  URL.revokeObjectURL(url);
}

registerDataViewFeatures({
  exportData,
  exportDataAsync,
  getExportRowCount,
  registerExporter,
  buildExportTable: buildTable,
});
