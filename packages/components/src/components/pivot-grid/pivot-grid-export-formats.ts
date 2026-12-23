import { createConfigCode } from './pivot-dev.js';
import type { WarPivotGridFramework } from './pivot-dev.js';
import { MIME, createCsv, getFileName } from './pivot-export.js';
import type { WarPivotGridExportFormat, WarPivotGridExportResult } from './pivot-export.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridExportOptions, WarPivotGridExportReport, WarPivotGridSheetModel } from './pivot-grid-render-types.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes exportCode for WarPivotGrid. */
export function formatExportCode(host: PivotGridHost, framework: WarPivotGridFramework = 'web-component'): string {
  return createConfigCode(
    {
      rows: host.rows,
      columns: host.columns,
      values: host.values,
      ...(host.locale ? { locale: host.locale } : {}),
    },
    framework,
  );
}

/** Executes exportReport for WarPivotGrid. */
export function formatExportReport(host: PivotGridHost, include: boolean): WarPivotGridExportReport {
  return {
    skipped: host.conditionalRules
      .filter((r) => r.enabled !== false)
      .filter(
        (r) =>
          !include ||
          !['colorScale', 'dataBar', 'iconSet', 'threshold'].includes(r.type),
      )
      .map((r, i) => ({
        id: r.id ?? `rule-${i}`,
        type: r.type,
        reason: include
          ? 'not supported by the sheet model'
          : 'CSV carries no styles',
      })),
  };
}

/** Executes runExport for WarPivotGrid. */
export async function handleRunExport(host: PivotGridHost, format: WarPivotGridExportFormat, options: WarPivotGridExportOptions,): Promise<WarPivotGridExportResult> {
  const started = performance.now();
  const detail = {
    format,
    options: {
      ...host.exportOptions,
      ...options,
    },
    cancelled: false,
    cancel() {
      detail.cancelled = true;
    },
  };
  const go = host.emit('before-export', detail, { cancelable: true });
  const o = detail.options;
  const warnings: string[] = [];
  const fileName = getFileName(format, o, host.exportTitle ?? 'pivot');
  if (!go || detail.cancelled)
    return {
      data: '',
      fileName,
      mimeType: MIME[format],
      format,
      durationMs: 0,
      rows: 0,
      warnings,
      cancelled: true,
    };
  const { createExportResult, createExportServices } =
    await import('./features/exporting.js');
  return createExportResult(
    host as unknown as WarPivotGrid,
    createExportServices(host),
    format,
    o,
    options,
    started,
    fileName,
    warnings,
  );
}

/** Executes legacy for WarPivotGrid. */
export function handleLegacy<T extends object>(host: PivotGridHost, format: WarPivotGridExportFormat, options: WarPivotGridExportOptions, extra: T,): Promise<WarPivotGridExportResult> & T {
  const p = host.runExport(format, options);
  p.catch(() => undefined);
  return Object.assign(p, extra);
}

/** Executes exportToCsv for WarPivotGrid. */
export function formatExportToCsv(host: PivotGridHost, options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> & { csv: string; report: WarPivotGridExportReport; } {
  const o = { ...host.exportOptions, ...options };
  const c = host.csvOptions ?? {};
  const table = host.shapeTable(host.readTable(o), o, 'visible');
  const csv = createCsv(table, {
    ...c,
    valueMode: c.valueMode ?? o.valueMode ?? 'formatted',
  });
  return host.legacy('csv', options, {
    csv,
    report: host.exportReport(false),
  });
}

/** Executes exportToXlsx for WarPivotGrid. */
export function formatExportToXlsx(host: PivotGridHost, options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> & WarPivotGridSheetModel {
  const mode = options.valueMode ?? host.exportOptions?.valueMode ?? 'raw';
  const include =
    options.includeConditionalFormatting ??
    host.exportOptions?.includeConditionalFormatting ??
    false;
  const rows = host.matrix(mode);
  const K = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const cols = host.result?.values.length ?? 1;
  const formats = Array.from({ length: K }, (_u, i) =>
    host.sheetFormat(Math.max(0, i % Math.max(1, cols))),
  );
  const model: WarPivotGridSheetModel = {
    rows,
    columnFormats: formats,
    conditionalFormats: include
      ? host.conditionalRules
          .filter((r) => r.type !== 'threshold')
          .map((r, i) => ({ id: r.id ?? `rule-${i}`, type: r.type }))
      : [],
    report: host.exportReport(include),
  };
  return host.legacy('xlsx', options, model);
}

/** Executes exportToJson for WarPivotGrid. */
export function formatExportToJson(host: PivotGridHost, options: WarPivotGridExportOptions & { download?: boolean } = {},): Promise<WarPivotGridExportResult> {
  return host.runExport('json', options);
}

/** Executes exportToPdf for WarPivotGrid. */
export function formatExportToPdf(host: PivotGridHost, options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> {
  return host.runExport('pdf', options);
}

/** Executes exportAs for WarPivotGrid. */
export function formatExportAs(host: PivotGridHost, format: WarPivotGridExportFormat, options: WarPivotGridExportOptions = {},): Promise<WarPivotGridExportResult> {
  switch (format) {
    case 'csv':
      return host.exportToCsv(options);
    case 'xlsx':
      return host.exportToXlsx(options);
    case 'json':
      return host.exportToJson(options);
    default:
      return host.exportToPdf(options);
  }
}

// The old names stay importable from this path (deep imports of `./components/*`).
import { handleDownload as saveBlob } from './pivot-grid-export-sources.js';
export {
  formatExportTable,
  handleConfigRows,
  handleSourceRows,
} from './pivot-grid-export-sources.js';

/** Saves a blob as a file. */
export function handleDownload(_host: PivotGridHost, blob: Blob, name: string): void {
  saveBlob(blob, name);
}
