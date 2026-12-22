// Public methods: edit.
import { BarChartApiStream } from './bar-chart-api-stream.js';
import type { WarBarChartChange } from './bar-chart-edit-types.js';
import { getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Public methods: edit. */
export class BarChartApiEdit extends BarChartApiStream {
  /** Changes one value through bounds, validation, history and events. */
  setValue(
    category: string,
    series: string | undefined,
    value: number,
    options?: { recordHistory?: boolean; validate?: boolean },
  ): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    return chart.editor.setValue(category, series, value, options);
  }

  beginEdit(category: string, series?: string): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.begin(category, series);
  }

  commitEdit(value?: number): Promise<boolean> {
    const chart = this as unknown as BarChartHost;
    return chart.editor.commit(value);
  }

  cancelEdit(): void {
    const chart = this as unknown as BarChartHost;
    chart.editor.cancel();
  }

  /** Focuses one bar. */
  focusBar(category: string, series?: string): boolean {
    const chart = this as unknown as BarChartHost;
    const shape = chart.shapes.find(
      (s) =>
        getRawCategory(chart, s.category) === category &&
        (series === undefined || getSeriesLabel(chart, s.series) === series),
    );
    if (!shape) return false;
    chart.active = shape.id;
    this.renderRoot
      .querySelector<SVGElement>(`[data-id="${shape.id}"]`)
      ?.focus();
    return true;
  }

  undo(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.undo();
  }

  redo(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.redo();
  }

  get canUndo(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.canUndo;
  }

  get canRedo(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.canRedo;
  }

  beginTransaction(): void {
    const chart = this as unknown as BarChartHost;
    chart.editor.beginTransaction();
  }

  endTransaction(): void {
    const chart = this as unknown as BarChartHost;
    chart.editor.endTransaction();
  }

  /** Groups every change made by `run` into one undo step. */
  transaction(run: () => unknown): Promise<void> {
    const chart = this as unknown as BarChartHost;
    return chart.editor.transaction(run);
  }

  moveCategory(category: string, to: number): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.reorder(category, to);
  }

  get isDirty(): boolean {
    const chart = this as unknown as BarChartHost;
    return chart.editor.isDirty;
  }

  getChanges(): WarBarChartChange[] {
    const chart = this as unknown as BarChartHost;
    return chart.editor.changes();
  }

  revertChanges(): void {
    const chart = this as unknown as BarChartHost;
    chart.editor.revert();
  }

  acceptChanges(): void {
    const chart = this as unknown as BarChartHost;
    chart.editor.acceptChanges();
  }
}
