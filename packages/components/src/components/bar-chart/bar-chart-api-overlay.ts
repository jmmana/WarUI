// Public methods: overlay.
import { BarChartApiEdit } from './bar-chart-api-edit.js';
import { buildDataTable, describeLayout, type DataTable } from './bar-chart-layout-a11y.js';
import { printHtml } from './bar-chart-print.js';
import type { WarBarChartAnnotation, WarBarChartAnnotationState } from './bar-chart-annotation-types.js';
import { formatValue, getSeriesList, getSeriesLabel, getSeriesColor } from './bar-chart-series-style.js';
import { getAnimations } from './bar-chart-motion-apply.js';
import { getExportHeader, getExportRows } from './bar-chart-feature-load.js';
import { getLayoutInput } from './bar-chart-hosts-view.js';
import type { BarChartHost } from './bar-chart-host.js';
import type { WarBarChart } from './war-bar-chart.js';

/** Public methods: overlay. */
export class BarChartApiOverlay extends BarChartApiEdit {
  /** Adds an annotation and returns its id. */
  addAnnotation(note: Partial<WarBarChartAnnotation>): string {
    const chart = this as unknown as BarChartHost;
    return chart.notes.add(note);
  }

  updateAnnotation(id: string, patch: Partial<WarBarChartAnnotation>): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.notes.update(id, patch);
  }

  removeAnnotation(id: string): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.notes.remove(id);
  }

  /** Moves an editable threshold line; fires `threshold-change` and `threshold-change-end`. */
  setThreshold(id: string, value: number): number | undefined {
    const chart = this as unknown as BarChartHost;
    return chart.notes.setThreshold(id, value);
  }

  /** Moves a reference line, applying its snap and limits. */
  setReferenceLine(id: string, value: number): number | undefined {
    const chart = this as unknown as BarChartHost;
    return chart.notes.setLine(id, value);
  }

  /** Reference lines, bands and annotations as plain JSON. */
  getAnnotationState(): WarBarChartAnnotationState {
    const chart = this as unknown as BarChartHost;
    return chart.notes.state();
  }

  setAnnotationState(state: Partial<WarBarChartAnnotationState>): void {
    const chart = this as unknown as BarChartHost;
    chart.notes.restore(state);
  }

  /** Sentence naming the layout, for example "stacked bar chart, 3 stack groups". */
  describeLayout(): string {
    const chart = this as unknown as BarChartHost;
    return describeLayout(getLayoutInput(chart));
  }

  /** Data table mirroring the layout, with totals, shares or running totals. */
  getDataTable(): DataTable {
    const chart = this as unknown as BarChartHost;
    return buildDataTable(getLayoutInput(chart));
  }

  /** The element itself, so a React ref, Vue template ref or Angular directive reaches the same API. */
  getInstance(): WarBarChart {
    return this as unknown as WarBarChart;
  }

  /** Style callback calls, memo hits and time of the last encoding pass. */
  get encodingStats(): {
    callbackCalls: number;
    memoHits: number;
    styleTimeMs: number;
    bars: number;
  } {
    const chart = this as unknown as BarChartHost;
    return { ...chart.stats };
  }

  /** The isolated print document for the current `print` options. */
  printMarkup(): string {
    const chart = this as unknown as BarChartHost;
    const options = this.print ?? {};
    const rows = getExportRows(chart);
    const table = options.includeDataTable
      ? {
          head: getExportHeader(chart),
          rows: rows.map((row) => [
            row.category,
            ...row.values.map((v) => (v === null ? '' : formatValue(chart, v))),
          ]),
        }
      : undefined;
    const legend = options.includeLegend
      ? getSeriesList(chart).map((_, i) => ({
          label: getSeriesLabel(chart, i),
          color: getSeriesColor(chart, i),
        }))
      : undefined;
    return printHtml(
      options,
      chart.toSVG(),
      this.exportOptions?.title ?? this.label,
      table,
      legend,
    );
  }

  /** One SVG per printed page, all on the value scale of the whole chart. */
  async getPrintPages(): Promise<{ svg: string; caption: string }[]> {
    const chart = this as unknown as BarChartHost;
    const { getPrintPages } = await import('./features/print-pages.js');
    return getPrintPages(chart);
  }

  /** Freezes the running animations. */
  pauseAnimations(): void {
    const chart = this as unknown as BarChartHost;
    getAnimations(chart).forEach((a) => a.pause());
  }

  resumeAnimations(): void {
    const chart = this as unknown as BarChartHost;
    getAnimations(chart).forEach((a) => a.play());
  }

  /** Jumps every animation to its final frame. */
  finishAnimations(): void {
    const chart = this as unknown as BarChartHost;
    getAnimations(chart).forEach((a) => a.finish());
  }
}
