// Public methods: data.
import { BarChartControllers } from './bar-chart-controllers.js';
import { securityReport, version, type SecurityReport } from './bar-chart-warnings.js';
import { toCsv } from './bar-chart-serialize.js';
import { applyTransaction } from './bar-chart-perf-rules.js';
import type { WarBarChartCapabilities, WarBarChartRenderMode, WarBarChartRenderStats, WarBarChartTransaction } from './bar-chart-perf-types.js';
import { readPath } from './bar-chart-layout.js';
import type { WarBarChartBarEvent } from './bar-chart-types.js';
import { getExportHeader, getExportRows } from './bar-chart-feature-load.js';
import { createBarEvent } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: data. */
export class BarChartApiData extends BarChartControllers {
  /** Applies every change made by `run` with one render. */
  batchUpdates(run: () => void): void {
    const chart = this as unknown as BarChartHost;
    let release!: () => void;
    chart.batch = new Promise<void>((done) => (release = done));
    try {
      run();
    } finally {
      chart.batch = undefined;
      release();
    }
  }

  getActiveRenderMode(): WarBarChartRenderMode {
    const chart = this as unknown as BarChartHost;
    return chart.perf.mode;
  }

  getRenderStats(): WarBarChartRenderStats | undefined {
    const chart = this as unknown as BarChartHost;
    return chart.perf.stats;
  }

  getCapabilities(): WarBarChartCapabilities {
    const chart = this as unknown as BarChartHost;
    return chart.perf.capabilities();
  }

  getPipelineStats(): { hits: number; misses: number } {
    const chart = this as unknown as BarChartHost;
    return { ...chart.perf.pipelineStats };
  }

  /** Forgets the cached data stage. */
  invalidate(): void {
    const chart = this as unknown as BarChartHost;
    chart.perf.invalidate();
  }

  getMemoryStats(): { records: number; bytes: number } {
    const data = this.data as {
      values?: { byteLength?: number; length: number };
      categoryCodes?: { byteLength?: number };
      length?: number;
    };
    if (data.values?.byteLength !== undefined)
      return {
        records: data.values.length,
        bytes: data.values.byteLength + (data.categoryCodes?.byteLength ?? 0),
      };
    return {
      records: data.length ?? 0,
      bytes: JSON.stringify(data).length * 2,
    };
  }

  /** Bar at a point of the drawing, in its coordinates. */
  getBarAtPoint(x: number, y: number): WarBarChartBarEvent | undefined {
    const chart = this as unknown as BarChartHost;
    const shape = chart.perf.hit(x, y);
    return shape && createBarEvent(chart, shape);
  }

  /** Adds, updates and removes rows by id with one render. */
  applyTransaction(change: WarBarChartTransaction): {
    added: number;
    updated: number;
    removed: number;
  } {
    const chart = this as unknown as BarChartHost;
    const id =
      this.pipeline?.getRowId ??
      ((row: unknown) => String(readPath(row, this.categoryKey)));
    const { rows, ...counts } = applyTransaction(
      this.data as unknown[],
      change,
      id,
    );
    this.data = rows;
    chart.perf.dataVersion += 1;
    this.emit('transaction-applied', counts);
    return counts;
  }

  /** Scrolls a virtualized axis to a category or index. */
  scrollToCategory(category: string | number): void {
    const chart = this as unknown as BarChartHost;
    const index =
      typeof category === 'number'
        ? category
        : (this.data as unknown[]).findIndex(
            (row) => String(readPath(row, this.categoryKey)) === category,
          );
    if (index >= 0) chart.perf.scrollTo(index);
  }

  simulateContextLoss(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.perf.simulateContextLoss();
  }

  /** CSV built in slices, so a large export does not freeze the page. */
  async exportDataAsync(
    options: { signal?: AbortSignal; chunkSize?: number } = {},
  ): Promise<string> {
    const chart = this as unknown as BarChartHost;
    const rows = getExportRows(chart);
    const size = options.chunkSize ?? 2000;
    const parts: string[] = [];
    for (let at = 0; at < rows.length; at += size) {
      options.signal?.throwIfAborted();
      const text = toCsv(
        getExportHeader(chart),
        rows.slice(at, at + size),
        this.exportOptions,
      );
      parts.push(at ? text.slice(text.indexOf('\n') + 1) : text);
      this.emit('export-progress', {
        done: Math.min(rows.length, at + size),
        total: rows.length,
      });
      await new Promise((done) => setTimeout(done));
    }
    return parts.join('\n');
  }

  /** Cancels the request in flight, if any. */
  abort(): void {
    const chart = this as unknown as BarChartHost;
    chart.fetcher.abort();
  }

  /** The device pixel ratio the chart snaps and renders to. */
  get effectivePixelRatio(): number {
    return this.pixelRatio || globalThis.devicePixelRatio || 1;
  }

  get syncGroup(): string | undefined {
    return this.sync?.group;
  }

  /** Serialisable report of the active security and privacy posture. */
  getSecurityReport(): SecurityReport {
    const chart = this as unknown as BarChartHost;
    return securityReport(chart.getOptions(), version);
  }

  /** Suppression reasons of the last pass, for a summary. */
  getSuppressedWarnings(): Record<string, string> {
    const chart = this as unknown as BarChartHost;
    return Object.fromEntries(chart.hub.suppressed);
  }
}
