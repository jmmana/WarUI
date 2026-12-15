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
  buildCsv,
  buildJson,
  chunked,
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

export async function finishExport(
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
    table.headers.forEach((cells, row) => {
      const d = { row, cells };
      services.emit('export-header', d);
      table.headers[row] = d.cells;
    });
    const keep: WarPivotGridExportRow[] = [];
    const mode =
      format === 'csv'
        ? (host.csvOptions?.valueMode ?? o.valueMode ?? 'formatted')
        : 'raw';
    await chunked(
      table.rows.length,
      o.chunkSize ?? 500,
      o.signal,
      (fraction) => services.emit('export-progress', { format, fraction }),
      (from, to) => {
        for (let i = from; i < to; i++) {
          const r = table.rows[i] as WarPivotGridExportRow;
          const rd = {
            index: i,
            labels: r.labels,
            kind: r.kind,
            path: r.path,
            skip: false,
          };
          services.emit('export-row', rd);
          if (rd.skip) continue;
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
          keep.push(r);
        }
      },
    );
    if (o.useWorker && !host.worker?.url)
      warnings.push(
        'No workerUrl; the export ran on the main thread in chunks.',
      );
    let data: string | Uint8Array | object;
    if (format === 'csv') {
      const c = host.csvOptions ?? {};
      data = buildCsv(
        table,
        {
          ...c,
          valueMode: c.valueMode ?? o.valueMode ?? 'formatted',
        },
        keep,
      );
    } else if (format === 'xlsx') {
      const { buildXlsx } = await import('../pivot-export-binary.js');
      const built = buildXlsx(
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
      data = built.bytes;
      host.lastXlsx = built;
    } else if (format === 'json') {
      const j = host.jsonOptions ?? {};
      const shape = j.shape ?? 'flat';
      const obj = buildJson(
        table,
        { ...j, shape },
        shape === 'state' || j.includeConfig ? host.getPivotState() : undefined,
        keep,
      );
      data = obj;
    } else {
      const p = host.pdfOptions ?? {};
      const { buildPdf } = await import('../pivot-export-binary.js');
      const built = buildPdf(
        table,
        { ...p, title: table.title },
        new Date(),
        keep,
      );
      data = built.bytes;
      host.lastPdf = built;
    }
    const mimeType = MIME[format];
    const payload =
      typeof data === 'string'
        ? data
        : data instanceof Uint8Array
          ? data
          : host.jsonOptions?.pretty
            ? JSON.stringify(data, null, 2)
            : JSON.stringify(data);
    const blob =
      typeof Blob === 'undefined'
        ? undefined
        : new Blob([payload as BlobPart], { type: mimeType });
    const delivery =
      (options as { download?: boolean }).download === false
        ? 'return'
        : (o.delivery ?? 'download');
    if (delivery === 'download' && blob) services.download(blob, fileName);
    let out = data;
    if (delivery === 'dataUrl') {
      const bytes =
        typeof payload === 'string'
          ? new TextEncoder().encode(payload)
          : payload;
      let bin = '';
      for (const b of bytes) bin += String.fromCharCode(b);
      out = `data:${mimeType};base64,${btoa(bin)}`;
    }
    const result: WarPivotGridExportResult = {
      data: out,
      fileName,
      mimeType,
      format,
      durationMs: performance.now() - started,
      rows: keep.length,
      warnings,
      ...(blob ? { blob } : {}),
    };
    services.emit('after-export', {
      blob,
      fileName,
      format,
      durationMs: result.durationMs,
      result,
    });
    return result;
  } catch (error) {
    services.emit('export-error', {
      format,
      error,
      aborted: (error as Error)?.name === 'AbortError',
    });
    throw error;
  }
}
