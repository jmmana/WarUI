// Public methods: selection.
import { BarChartApiSeries } from './bar-chart-api-series.js';
import { type DataIssue } from './bar-chart-pipeline.js';
import type { WarBarChartRow } from './bar-chart-types.js';
import { getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { computeProcessedData } from './bar-chart-data-process.js';
import { setSelectedKeys, getSelectionKey, createBarEvent } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: selection. */
export class BarChartApiSelection extends BarChartApiSeries {
  /** Adds bars, by `category|series` key, to the selection. */
  select(keys: string | string[]): void {
    const chart = this as unknown as BarChartHost;
    const added = [keys].flat();
    setSelectedKeys(chart, this.selectionMode === 'single'
        ? added.slice(-1)
        : [...new Set([...this.selectedKeys, ...added])],
    );
  }

  /** Removes bars from the selection. */
  deselect(keys: string | string[]): void {
    const chart = this as unknown as BarChartHost;
    const gone = [keys].flat();
    setSelectedKeys(chart, this.selectedKeys.filter((k) => !gone.includes(k)));
  }

  /** Empties the selection. */
  clearSelection(): void {
    const chart = this as unknown as BarChartHost;
    setSelectedKeys(chart, []);
  }

  /** Lights bars up, as hovering them would. */
  highlight(keys: string | string[]): void {
    this.highlightedKeys = [keys].flat();
    this.emit('highlight-change', {
      keys: this.highlightedKeys,
      source: 'external',
    });
  }

  clearHighlight(): void {
    this.highlightedKeys = undefined;
    this.emit('highlight-change', { keys: [], source: 'external' });
  }

  /** Opens the tooltip of a bar. */
  showTooltip(category: string, series?: string): boolean {
    const chart = this as unknown as BarChartHost;
    const shape = chart.shapes.find(
      (s) =>
        getRawCategory(chart, s.category) === category &&
        (series === undefined || getSeriesLabel(chart, s.series) === series),
    );
    chart.hovered = shape?.id;
    return Boolean(shape);
  }

  hideTooltip(): void {
    const chart = this as unknown as BarChartHost;
    chart.pinned = false;
    chart.hovered = undefined;
  }

  getTooltipState(): { visible: boolean; key?: string; pinned: boolean } {
    const chart = this as unknown as BarChartHost;
    const shape = chart.shapes.find((s) => s.id === chart.hovered);
    return {
      visible: Boolean(shape) && this.tooltipMode !== 'none',
      key: shape && getSelectionKey(chart, shape),
      pinned: chart.pinned,
    };
  }

  /** Issues found by typed categories and schema validation in the last pass. */
  getDataIssues(): DataIssue[] {
    const chart = this as unknown as BarChartHost;
    return chart.dataIssues.map((i) => ({ ...i }));
  }

  /** Rows after filtering, grouping, sorting and normalising. */
  getProcessedData(): WarBarChartRow[];

  /** Records after the transform step `stage` (0 is the raw input). */
  getProcessedData(options: { stage: number }): Record<string, unknown>[];

  getProcessedData(options?: { stage: number }) {
    const chart = this as unknown as BarChartHost;
    if (options) {
      computeProcessedData(chart);
      const stages = chart.transformed?.stages ?? [];
      return stages[Math.min(options.stage, stages.length - 1)] ?? [];
    }
    return computeProcessedData(chart).rows;
  }

  /** Positions and visibility of the value labels on screen. */
  getLabelLayout(): {
    key: string;
    text: string;
    visible: boolean;
    position: string;
    x: number;
    y: number;
  }[] {
    const chart = this as unknown as BarChartHost;
    return chart.placed.map((label) => ({
      key: createBarEvent(chart, label.shape).key,
      text: label.lines.join('\n'),
      visible: label.visible,
      position: label.position,
      x: label.x,
      y: label.y,
    }));
  }
}
