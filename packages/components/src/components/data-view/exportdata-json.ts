import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { handleExportFailures, type WarDataViewExportFailures } from './exportcell.js';
import { formatJsonText } from './exportjsontext.js';
import { emitMessage } from './statesay.js';
import { handleWorkbookExport, handleWorkbookExportAnswer } from './handle-workbook-export.js';
import { type ExportTable, type Host, type WarDataViewExportOptions, type WarDataViewExportResult, buildTable, type WarDataViewExporter, exporters, toCsv, getScopeItems, getExportRowCount, registerExporter } from './exportdata-csv.js';

function grouped(
  records: Record<string, unknown>[],
  by: string,
): Record<string, Record<string, unknown>[]> {
  const out: Record<string, Record<string, unknown>[]> = {};
  for (const record of records) (out[String(record[by])] ??= []).push(record);
  return out;
}


/** The metadata envelope of a JSON export. */
function getJsonMeta(table: ExportTable, records: Record<string, unknown>[], by?: string) {
  const groupCounts = by
    ? Object.fromEntries(Object.entries(grouped(records, by)).map(([key, rows]) => [key, rows.length]))
    : undefined;
  return {
    count: records.length,
    exportedAt: new Date().toISOString(),
    columns: table.columns.map((c) => c.field),
    state: table.state,
    groupCounts,
  };
}

/** The table as JSON text, flat or keyed by group. */
function formatJson(table: ExportTable): ReturnType<WarDataViewExporter> {
  const json = table.options.jsonOptions ?? {};
  const records = table.rows.map((row) =>
    Object.fromEntries(row.map((cell, index) => [table.columns[index]!.field, cell])),
  );
  const by = json.shape === 'grouped' ? (table.options.groupBy as string | undefined) : undefined;
  let body: unknown = records;
  if (json.shape === 'grouped') body = by ? grouped(records, by) : { all: records };
  if (json.includeMeta) body = { meta: getJsonMeta(table, records, by), data: body };
  const { content, isCircular } = formatJsonText(body, json.space, json.dateFormat);
  return {
    content,
    mimeType: 'application/json',
    extension: 'json',
    ...(isCircular ? { warnings: ['a circular reference was written as "[Circular]"'] } : {}),
  };
}

/** What an exporter needs from the view beside the rows. */
function applyExportContext(host: Host, table: ExportTable): void {
  const { jsonOptions, xlsxOptions, groupBy } = table.options;
  // A date-only column stays on its day; others follow the zone the view shows them in.
  const zone = (host as { formatting?: { timeZone?: string } }).formatting?.timeZone;
  table.timeZones = table.columns.map((column) =>
    column.valueType === 'date' ? 'UTC' : (column.dateTimeFormatOptions?.timeZone ?? zone),
  );
  if (jsonOptions?.includeMeta) table.state = dataViewFeatures.getState?.(host);
  if (xlsxOptions?.outlineGroups)
    table.groupBy = typeof groupBy === 'string' ? [groupBy] : dataViewFeatures.getViewState?.(host)?.groupBy;
}

/** Exports now; a `war-before-export` listener may change the rows or cancel. */
function handleExport(
  host: Host,
  options: WarDataViewExportOptions = {},
): WarDataViewExportResult | undefined {
  const format = options.format ?? 'csv';
  const table = buildTable(host, options);
  // A listener may change or replace the headers and rows, or cancel.
  const detail = {
    format,
    scope: options.scope ?? 'view',
    rowCount: table.rows.length,
    headers: table.headers,
    rows: table.rows,
  };
  if (host.emit('before-export', detail, { cancelable: true }) === false) return undefined;
  table.headers = detail.headers;
  table.rows = detail.rows;
  const run: WarDataViewExporter | undefined =
    exporters.get(format) ??
    (format === 'json' ? formatJson : format === 'csv' ? toCsv : undefined);
  if (!run)
    throw new Error(`WarDataView: no exporter registered for "${format}"`);
  applyExportContext(host, table);
  const out = run(table);
  handleExportNotes(host, out.warnings);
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
  applyExported(host, result);
  return result;
}


/** `war-export-warning` for what an exporter had to change. */
function handleExportNotes(host: Host, warnings: string[] = []): void {
  for (const message of warnings) host.emit('export-warning', { message });
}

/** Reports a finished export, as an event and to assistive technology. */
function applyExported(host: Host, { format, fileName, rowCount }: WarDataViewExportResult): void {
  host.emit('after-export', { format, fileName, rowCount });
  emitMessage(host, 'exported', 'Exported {n} rows to {format}', {
    n: rowCount,
    format: format.toUpperCase(),
  });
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
async function handleExportAsync(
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
    const { format, result }: { format: string; result: WarDataViewExportResult; } = await computeSource(options, host, chunk, controller, outer, cancelled);
    applyExported(host, { ...result, format });
    return result;
  } finally {
    outer?.removeEventListener('abort', forward);
  }
}


/** Computes source for exportDataAsync. */
async function computeSource(options: WarDataViewAsyncExportOptions, host: Host, chunk: number, controller: AbortController, outer: AbortSignal | undefined, cancelled: (done: number, total: number) => never) {
  const source = options.source ?? (host.stateOptions?.exportSource as WarDataViewExportSource | undefined);
  const local = source ? [] : getScopeItems(host, options.scope ?? 'view', options.ignoreSort);
  const total = source ? source.total : local.length;
  const rows: unknown[][] = [];
  const items: Record<string, unknown>[] = [];
  let table: ExportTable | undefined;
  const failures: WarDataViewExportFailures = new Map<string, { message: string; rowCount: number }>();
  for (let start = 0; start < Math.max(total, 1); start += chunk) {
    if (controller.signal.aborted || outer?.aborted) cancelled(start, total);
    const end = Math.min(total, start + chunk);
    const slice = source
      ? await source.fetchForExport({ start, end, signal: controller.signal })
      : local.slice(start, end);
    if (controller.signal.aborted || outer?.aborted) cancelled(start, total);
    const part = buildTable(host, { ...options, items: slice }, failures);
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
  const run: WarDataViewExporter | undefined = exporters.get(format) ??
    (format === 'json' ? formatJson : format === 'csv' ? toCsv : undefined);
  if (!run)
    throw new Error(`WarDataView: no exporter registered for "${format}"`);
  applyExportContext(host, full);
  const out = run(full);
  handleExportFailures(host, failures);
  handleExportNotes(host, out.warnings);
  const result: WarDataViewExportResult = {
    content: out.content,
    ...((out as { bytes?: Uint8Array; }).bytes
      ? { bytes: (out as { bytes: Uint8Array; }).bytes }
      : {}),
    mimeType: out.mimeType,
    fileName: `${options.fileName ?? 'export'}.${out.extension}`,
    rowCount: rows.length,
    format,
  };
  if (options.download) downloadResult(result);
  return { format, result };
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


export { handleExport as exportData, handleExportAsync as exportDataAsync };

registerDataViewFeatures({
  exportData: handleWorkbookExport(handleExport),
  exportDataAsync: handleWorkbookExportAnswer(handleExportAsync),
  getExportRowCount,
  registerExporter,
  buildExportTable: buildTable,
});
