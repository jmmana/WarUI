import { getLineChartHost } from './line-chart-host.js';
import {
  applyAppendedPoints,
  applyPrependedPoints,
  applyBatchedPush,
  applySeriesAdd,
  applySeriesRemove,
  updateSeries,
  applySeriesMove,
  applyInvalidation,
  getModel,
  formatChartJson,
  formatChartCsv,
  getPoint,
  getPointByKey,
  getAxis,
} from './line-chart-point-data.js';
import type {
  WarLineChartSeries,
  WarLineChartAxis,
} from './line-chart-types.js';
import {
  isSeriesVisible,
  applySeriesShow,
  applySeriesHide,
  toggleSeries,
  applyIsolation,
  applyIsolationRestore,
  applyGroupShow,
  toggleGroup,
  getState,
  setState,
} from './line-chart-visibility.js';
import { loadSource } from './line-chart-source.js';
import { LineChartStateBase } from './line-chart-base-state.js';

/** Exposes the data, series and visibility methods of the line chart. */
export class LineChartSeriesApiBase extends LineChartStateBase {
  /** Adds records at the end (or the start) and caps the length with `dataOptions.maxPoints`. Never mutates the old array. */
  appendPoints(rows: unknown[], where: 'end' | 'start' = 'end'): void {
    return applyAppendedPoints(getLineChartHost(this), rows, where);
  }

  /** Replaces the data; fills move from their old shape to the new one. */
  updateData(rows: unknown[]): void {
    getLineChartHost(this).data = rows;
  }

  prependPoints(rows: unknown[]): void {
    return applyPrependedPoints(getLineChartHost(this), rows);
  }

  /** The zone a time axis writes its ticks and labels in. */
  setTimeZone(timeZone: string): void {
    const host = getLineChartHost(this);
    host.xAxis = { ...host.xAxis, timeZone };
  }

  /** Queues records and applies them together once per `interval` ms (default: next frame, 16 ms). `dataOptions.maxPoints` drops the oldest. */
  pushBatched(rows: unknown[], interval = 16): void {
    return applyBatchedPush(getLineChartHost(this), rows, interval);
  }

  isSeriesVisible(id: string): boolean {
    return isSeriesVisible(getLineChartHost(this), id);
  }

  showSeries(id: string): void {
    return applySeriesShow(getLineChartHost(this), id);
  }

  hideSeries(id: string): void {
    return applySeriesHide(getLineChartHost(this), id);
  }

  /** Toggles a series; `war-series-toggle` is cancelable and carries `id` and `visible`. Returns whether it changed. */
  toggleSeries(id: string): boolean {
    return toggleSeries(getLineChartHost(this), id);
  }

  /** Shows or hides a series, as a click on its legend entry does. */
  setSeriesVisibility(id: string, visible: boolean): void {
    if (this.isSeriesVisible(id) !== visible) this.toggleSeries(id);
  }

  /** Shows only this series; `restoreIsolation` brings the previous visibility back. */
  isolate(id: string): void {
    return applyIsolation(getLineChartHost(this), id);
  }

  restoreIsolation(): void {
    return applyIsolationRestore(getLineChartHost(this));
  }

  showGroup(group: string, visible = true): void {
    return applyGroupShow(getLineChartHost(this), group, visible);
  }

  toggleGroup(group: string): void {
    return toggleGroup(getLineChartHost(this), group);
  }

  addSeries(def: WarLineChartSeries): void {
    return applySeriesAdd(getLineChartHost(this), def);
  }

  removeSeries(id: string): void {
    return applySeriesRemove(getLineChartHost(this), id);
  }

  /** Changes options of one series; its id, visibility and slot stay. */
  updateSeries(id: string, patch: Partial<WarLineChartSeries>): void {
    return updateSeries(getLineChartHost(this), id, patch);
  }

  moveSeries(id: string, to: number): void {
    return applySeriesMove(getLineChartHost(this), id, to);
  }

  /** Visibility, order and axis bindings as plain JSON. */
  getState(): {
    order: string[];
    hidden: string[];
    axes: Record<string, 'y' | 'y2'>;
  } {
    return getState(getLineChartHost(this));
  }

  setState(state: {
    order?: string[];
    hidden?: string[];
    axes?: Record<string, 'y' | 'y2'>;
  }): void {
    return setState(getLineChartHost(this), state);
  }

  /** Runs the `source` again (retry after an error, or a new view). */
  async reload(): Promise<void> {
    return loadSource(getLineChartHost(this));
  }

  /** Forces a re-read of the data, for `changeDetection: 'manual'` and mutable buffers. */
  invalidate(): void {
    return applyInvalidation(getLineChartHost(this));
  }

  /** The normalized model after parsing, ordering and transforms; a copy. */
  getModel(): {
    categories: string[];
    series: { id: string; name: string; values: (number | null)[] }[];
    offsets: Record<string, string>;
  } {
    return getModel(getLineChartHost(this));
  }

  toJSON(): string {
    return formatChartJson(getLineChartHost(this));
  }

  toCsv(): string {
    return formatChartCsv(getLineChartHost(this));
  }

  /** The source record, its index and parsed values for one point. */
  getPoint(
    seriesId: string,
    index: number,
  ):
    | { datum: unknown; index: number; category: string; value: number | null }
    | undefined {
    return getPoint(getLineChartHost(this), seriesId, index);
  }

  /** Looks up a record by `dataOptions.pointKey`. */
  findByKey(key: unknown): unknown {
    return getPointByKey(getLineChartHost(this), key);
  }

  /** The axis `x` (categories) or `y` (the rendered domain). */
  getAxis(id: 'x' | 'y'): WarLineChartAxis {
    return getAxis(getLineChartHost(this), id);
  }
}
