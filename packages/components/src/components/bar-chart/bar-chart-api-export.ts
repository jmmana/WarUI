// Public methods: export.
import { BarChartApiOverlay } from './bar-chart-api-overlay.js';
import type { ExportProgress } from './bar-chart-bigexport.js';
import type { WarBarChartPdf } from './bar-chart-pdf.js';
import { formatLocaleCsv } from './bar-chart-locale-csv.js';
import { fileName } from './bar-chart-export-name.js';
import { toCsv, toJsonText, formatSvgText as toSvgText } from './bar-chart-serialize.js';
import type { WarBarChartCsvOptions } from './bar-chart-types.js';
import { formatValue } from './bar-chart-series-style.js';
import { formatSummary, getTongue, formatText, emitAnnouncement } from './bar-chart-series-text.js';
import { getExportHeader, getExportRows } from './bar-chart-feature-load.js';
import type { BarChartHost } from './bar-chart-host.js';
import type { WarTableExportOptions } from '../../base/war-table-export-element.js';

/** Public methods: export. */
export class BarChartApiExport extends BarChartApiOverlay {
  /** CSV of the processed data. */
  toCSV(): string {
    const chart = this as unknown as BarChartHost;
    const mode = this.exportOptions?.csv?.valueMode;
    if (mode === 'locale')
      return chart.exportCSV({
        localeNumbers: true,
        delimiter: this.exportOptions?.delimiter ?? ',',
      });
    if (mode === 'formatted')
      return toCsv(getExportHeader(chart), getExportRows(chart), {
        ...this.exportOptions,
        numberFormatter: (value) => formatValue(chart, value),
      });
    return toCsv(getExportHeader(chart), getExportRows(chart), this.exportOptions);
  }

  /** CSV with locale numbers, an automatic delimiter and translated headers. */
  exportCSV(options: WarBarChartCsvOptions = {}): string {
    const chart = this as unknown as BarChartHost;
    return formatLocaleCsv(
      {
        locale: getTongue(chart) || undefined,
        header: getExportHeader(chart),
        rows: getExportRows(chart),
        exportOptions: this.exportOptions,
        text: (key) => formatText(chart, key),
      },
      options,
    );
  }

  /** Downloads the data table as CSV, safe against spreadsheet formulas. */
  async exportCsv(options?: WarTableExportOptions): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    const code = await import('../chart-kit/chart-table-export.js');
    return code.createBarDownload(chart, 'csv', options);
  }

  /** Downloads the data table as an Excel workbook. */
  async exportXlsx(options?: WarTableExportOptions): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    const code = await import('../chart-kit/chart-table-export.js');
    return code.createBarDownload(chart, 'xlsx', options);
  }

  /** JSON of the processed data. */
  toJSONText(): string {
    const chart = this as unknown as BarChartHost;
    return toJsonText(getExportHeader(chart), getExportRows(chart));
  }

  /** Standalone SVG of the drawing on screen. */
  toSVG(): string {
    return toSvgText(this.renderRoot.querySelector('svg')!, this.exportOptions);
  }

  /** The chart in a format, without downloading it. */
  async toBlob(format: 'png' | 'svg' | 'csv' | 'json' | 'pdf'): Promise<Blob> {
    const chart = this as unknown as BarChartHost;
    if (format === 'png') {
      const { createPng } = await import('./bar-chart-export-save.js');
      return createPng(chart.toSVG(), this.exportOptions?.scale);
    }
    if (format === 'pdf') return chart.exportPDF();
    if (
      format === 'svg' &&
      (this.exportOptions?.embedFonts || this.exportOptions?.embedImages)
    ) {
      const { applyAssets } = await import('./bar-chart-export-assets.js');
      return new Blob([await applyAssets(chart.toSVG(), this.exportOptions)], {
        type: 'image/svg+xml',
      });
    }
    const [body, type] =
      format === 'svg'
        ? [chart.toSVG(), 'image/svg+xml']
        : format === 'csv'
          ? [chart.toCSV(), 'text/csv;charset=utf-8']
          : [chart.toJSONText(), 'application/json'];
    return new Blob([body], { type });
  }

  /** Runs one toolbar action. Resolves to false when cancelled or failed. */
  async exportChart(
    format:
      | 'png'
      | 'svg'
      | 'csv'
      | 'json'
      | 'pdf'
      | 'copy'
      | 'copy-data'
      | 'print'
      | 'share',
  ): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    if (!this.emit('export', { format }, { cancelable: true })) return false;
    try {
      const name = (extension: string) =>
        fileName(this.exportOptions ?? {}, this.label, extension);
      if (format === 'copy')
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': chart.toBlob('png') }),
        ]);
      else if (format === 'copy-data')
        await navigator.clipboard.writeText(
          toCsv(getExportHeader(chart), getExportRows(chart), {
            ...this.exportOptions,
            delimiter: '\t',
          }),
        );
      else {
        const { applyExportFormat } = await import(
          './bar-chart-export-actions.js'
        );
        await applyExportFormat(chart, format, name);
      }
      emitAnnouncement(chart, 'exported');
      this.emit('export-end', { format });
      this.emit('export-complete', { format });
      return true;
    } catch (error) {
      emitAnnouncement(chart, 'exportFailed');
      this.emit('export-error', { format, error: String(error) });
      return false;
    }
  }

  /** Plain-language description of the chart: extremes and trend, in the chart locale. */
  generateDescription(): string {
    const chart = this as unknown as BarChartHost;
    const values = chart.rows
      .map((row) => row.values.find((v) => v !== null) ?? null)
      .filter((v): v is number => v !== null);
    const first = values[0];
    const last = values.at(-1);
    const trend =
      first === undefined || last === undefined || values.length < 2
        ? ''
        : ` ${formatText(chart, last > first ? 'trendUp' : last < first ? 'trendDown' : 'trendFlat')}`;
    return `${formatSummary(chart)}${trend}`;
  }

  /** The chart as a PDF 1.7 file built in the browser: vector paths and text, or a raster picture. */
  async exportPDF(options: WarBarChartPdf = {}): Promise<Blob> {
    const chart = this as unknown as BarChartHost;
    const { createPdfExport } = await import('./features/pdf.js');
    return createPdfExport(chart, options);
  }

  /**
   * Starts a large CSV export that serialises in chunks (or in a worker with
   * `export.useWorker`), reports `export-progress` and can be cancelled.
   */
  startExport(): { exportId: string; result: Promise<Blob> } {
    const chart = this as unknown as BarChartHost;
    const exportId = `export-${++chart.exportSerial}`;
    const controller = new AbortController();
    chart.exports.set(exportId, controller);
    // The rows are those of the call, not of the moment the code arrives.
    const header = getExportHeader(chart);
    const rows = getExportRows(chart);
    const input = {
      exportId,
      header,
      rows,
      options: this.exportOptions ?? {},
      signal: controller.signal,
      workerUrl: this.exportOptions?.workerUrl,
      onProgress: (progress: ExportProgress) =>
        this.emit('export-progress', progress),
    };
    const result = import('./bar-chart-bigexport.js')
      .then(({ exportCsvLarge }) => exportCsvLarge(input))
      .then(({ blob }) => blob)
      .catch((error: unknown) => {
        if (controller.signal.aborted) this.emit('export-cancel', { exportId });
        else this.emit('export-error', { format: 'csv', error: String(error) });
        throw error;
      })
      .finally(() => chart.exports.delete(exportId));
    return { exportId, result };
  }

  /** Stops a running export; it settles with an AbortError and fires `export-cancel`. */
  cancelExport(exportId: string): boolean {
    const chart = this as unknown as BarChartHost;
    const controller = chart.exports.get(exportId);
    if (!controller) return false;
    controller.abort();
    return true;
  }

  /** What each export can do here, with the reason for any gap. */
  exportCapabilities(): Record<
    string,
    { available: boolean; reason?: string }
  > {
    const yes = { available: true };
    const no = (reason: string) => ({ available: false, reason });
    const canvas =
      typeof document !== 'undefined' &&
      document.createElement('canvas').getContext('2d') !== null;
    return {
      svg: yes,
      csv: yes,
      json: yes,
      png: canvas ? yes : no('Canvas is not available.'),
      pdf: typeof Blob === 'function' ? yes : no('Blob is not available.'),
      print:
        typeof window.print === 'function'
          ? yes
          : no('Printing is not available.'),
      copy:
        typeof ClipboardItem === 'function' && navigator.clipboard
          ? yes
          : no('The clipboard cannot write images here.'),
      share:
        typeof navigator.share === 'function'
          ? yes
          : no('Web Share is not available.'),
      worker:
        typeof Worker === 'function' && this.exportOptions?.workerUrl
          ? yes
          : no(
              typeof Worker === 'function'
                ? 'No same-origin workerUrl is set.'
                : 'Workers are not available.',
            ),
    };
  }
}
