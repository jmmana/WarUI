/**
 * PIVO-A09-F01, PIVO-A09-F03, PIVO-A09-F04, PIVO-A09-F05,
 * PIVO-A09-F06, PIVO-A09-F07, PIVO-A09-F08, PIVO-A09-F09,
 * PIVO-A09-F10, PIVO-A09-F11, PIVO-A09-F12, PIVO-A09-F14,
 * PIVO-A09-F15, PIVO-A09-F16, PIVO-A09-F22: export generation and delivery.
 */
import type {
  WarPivotGrid,
  WarPivotGridExportOptions,
} from '../war-pivot-grid.js';
import {
  MIME,
  createCsv,
  createJson,
  handleChunks,
  type WarPivotGridExportFormat,
  type WarPivotGridExportResult,
  type WarPivotGridExportRow,
} from '../pivot-export.js';

interface ExportServices {
  emit(name: string, detail: unknown): boolean;
  exportTable: WarPivotGrid['exportTable'];
  configRows: WarPivotGrid['configRows'];
  sourceRows: WarPivotGrid['sourceRows'];
  download: WarPivotGrid['download'];
}

type ExportTable = Awaited<ReturnType<ExportServices['exportTable']>>;
type ExportData = string | Uint8Array | object;

/** Lets listeners edit each header row, then keeps the edited cells. */
function emitExportHeaders(services: ExportServices, table: ExportTable): void {
  table.headers.forEach((cells, row) => {
    const d = { row, cells };
    services.emit('export-header', d);
    table.headers[row] = d.cells;
  });
}

/** Lets listeners skip rows and edit cells of one export row; returns false when skipped. */
function handleExportRow(services: ExportServices, r: WarPivotGridExportRow, i: number, mode: string): boolean {
  const rd = { index: i, labels: r.labels, kind: r.kind, path: r.path, skip: false };
  services.emit('export-row', rd);
  if (rd.skip) return false;
  r.values.forEach((_v, c) => {
    const before = mode === 'formatted' ? r.formatted[c] : r.values[c];
    const cd = {
      value: before,
      row: i,
      column: c,
      kind: r.kind,
      path: r.path,
      formatted: r.formatted[c],
    };
    services.emit('export-cell', cd);
    if (cd.value !== before) {
      r.values[c] = cd.value as string | number | null;
      r.formatted[c] = String(cd.value ?? '');
    }
  });
  return true;
}

/** Walks the table rows in chunks, reports progress and returns the rows to export. */
async function handleExportRows(
  services: ExportServices,
  table: ExportTable,
  format: WarPivotGridExportFormat,
  o: WarPivotGridExportOptions,
  mode: string,
): Promise<WarPivotGridExportRow[]> {
  const keep: WarPivotGridExportRow[] = [];
  await handleChunks(
    table.rows.length,
    o.chunkSize ?? 500,
    o.signal,
    (fraction) => services.emit('export-progress', { format, fraction }),
    (from, to) => {
      for (let i = from; i < to; i++) {
        const r = table.rows[i] as WarPivotGridExportRow;
        if (handleExportRow(services, r, i, mode)) keep.push(r);
      }
    },
  );
  return keep;
}

/** Creates the XLSX export data and remembers the build on the host. */
async function createXlsxData(
  host: WarPivotGrid,
  services: ExportServices,
  o: WarPivotGridExportOptions,
  table: ExportTable,
  keep: WarPivotGridExportRow[],
): Promise<Uint8Array> {
  const xl = host.xlsxOptions ?? {};
  const { createXlsx } = await import('../pivot-export-binary.js');
  const built = createXlsx(
    { ...table, formats: table.formats },
    {
      ...xl,
      formatMapping: { ...o.formatMapping, ...xl.formatMapping },
      exportConditionalFormats:
        xl.exportConditionalFormats ?? o.includeConditionalFormatting,
    },
    {
      rules: host.conditionalRules
        .filter((r) => r.enabled !== false)
        .map((r, i) => ({
          id: r.id ?? `rule-${i}`,
          type: r.type,
          ...(r.type === 'threshold'
            ? {
                operator: r.operator,
                ...(r.value !== undefined ? { value: r.value } : {}),
                ...(r.value2 !== undefined ? { value2: r.value2 } : {}),
              }
            : {}),
        })),
      config: services.configRows(),
      source: xl.includeSourceData ? services.sourceRows() : [],
    },
    keep,
  );
  host.lastXlsx = built;
  return built.bytes;
}

/** Creates the export data of the chosen format. */
async function createExportData(
  host: WarPivotGrid,
  services: ExportServices,
  format: WarPivotGridExportFormat,
  o: WarPivotGridExportOptions,
  table: ExportTable,
  keep: WarPivotGridExportRow[],
): Promise<ExportData> {
  if (format === 'csv') {
    const c = host.csvOptions ?? {};
    return createCsv(
      table,
      { ...c, valueMode: c.valueMode ?? o.valueMode ?? 'formatted' },
      keep,
    );
  }
  if (format === 'xlsx') return createXlsxData(host, services, o, table, keep);
  if (format === 'json') {
    const j = host.jsonOptions ?? {};
    const shape = j.shape ?? 'flat';
    return createJson(
      table,
      { ...j, shape },
      shape === 'state' || j.includeConfig ? host.getPivotState() : undefined,
      keep,
    );
  }
  const p = host.pdfOptions ?? {};
  const { createPdf } = await import('../pivot-export-binary.js');
  const built = createPdf(table, { ...p, title: table.title }, new Date(), keep);
  host.lastPdf = built;
  return built.bytes;
}

/** Formats the export data as text or bytes ready for a blob or data URL. */
function formatExportPayload(host: WarPivotGrid, data: ExportData): string | Uint8Array {
  if (typeof data === 'string' || data instanceof Uint8Array) return data;
  return host.jsonOptions?.pretty
    ? JSON.stringify(data, null, 2)
    : JSON.stringify(data);
}

/** Formats the payload as a base64 data URL of the given type. */
function formatDataUrl(payload: string | Uint8Array, mimeType: string): string {
  const bytes =
    typeof payload === 'string' ? new TextEncoder().encode(payload) : payload;
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `data:${mimeType};base64,${btoa(bin)}`;
}

/** Creates the export result and tells listeners the export finished. */
function createResultRecord(
  services: ExportServices,
  r: {
    data: ExportData;
    fileName: string;
    mimeType: string;
    format: WarPivotGridExportFormat;
    started: number;
    keep: WarPivotGridExportRow[];
    warnings: string[];
    blob: Blob | undefined;
  },
): WarPivotGridExportResult {
  const result: WarPivotGridExportResult = {
    data: r.data,
    fileName: r.fileName,
    mimeType: r.mimeType,
    format: r.format,
    durationMs: performance.now() - r.started,
    rows: r.keep.length,
    warnings: r.warnings,
    ...(r.blob ? { blob: r.blob } : {}),
  };
  services.emit('after-export', {
    blob: r.blob,
    fileName: r.fileName,
    format: r.format,
    durationMs: result.durationMs,
    result,
  });
  return result;
}

/** Builds the export file, saves it and returns the export result. */
export async function createExportResult(
  host: WarPivotGrid,
  services: ExportServices,
  format: WarPivotGridExportFormat,
  o: WarPivotGridExportOptions,
  options: WarPivotGridExportOptions,
  started: number,
  fileName: string,
  warnings: string[],
): Promise<WarPivotGridExportResult> {
  try {
    const xl = host.xlsxOptions ?? {};
    const table = await services.exportTable(
      o,
      warnings,
      format === 'xlsx' && !!xl.exportConditionalFormats,
    );
    emitExportHeaders(services, table);
    const mode =
      format === 'csv'
        ? (host.csvOptions?.valueMode ?? o.valueMode ?? 'formatted')
        : 'raw';
    const keep = await handleExportRows(services, table, format, o, mode);
    if (o.useWorker && !host.worker?.url)
      warnings.push(
        'No workerUrl; the export ran on the main thread in chunks.',
      );
    const data = await createExportData(host, services, format, o, table, keep);
    const mimeType = MIME[format];
    const payload = formatExportPayload(host, data);
    const blob =
      typeof Blob === 'undefined'
        ? undefined
        : new Blob([payload as BlobPart], { type: mimeType });
    const delivery =
      (options as { download?: boolean }).download === false
        ? 'return'
        : (o.delivery ?? 'download');
    if (delivery === 'download' && blob) services.download(blob, fileName);
    const out = delivery === 'dataUrl' ? formatDataUrl(payload, mimeType) : data;
    return createResultRecord(services, { data: out, fileName, mimeType, format, started, keep, warnings, blob });
  } catch (error) {
    services.emit('export-error', {
      format,
      error,
      aborted: (error as Error)?.name === 'AbortError',
    });
    throw error;
  }
}
export { createExportResult as finishExport };
