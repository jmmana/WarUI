import type { LineChartHost } from './line-chart-host.js';
import type { WarLineChartSeries } from './line-chart-types.js';

/** Set hidden for the line chart. */
export function setHidden(chart: LineChartHost, ids: Iterable<string>): void {
  chart.hiddenIds = new Set(ids);
}

/** Is series visible for the line chart. */
export function isSeriesVisible(chart: LineChartHost, id: string): boolean {
  // Read the hidden set, not the last render, so two calls in a row agree.
  const found = chart.resolved.series.find((s) => s.id === id);
  return !!found && found.def?.visible !== false && !chart.hiddenIds.has(id);
}

/** Show series for the line chart. */
export function applySeriesShow(chart: LineChartHost, id: string): void {
  const next = new Set(chart.hiddenIds);
  next.delete(id);
  setHidden(chart, next);
}

/** Hide series for the line chart. */
export function applySeriesHide(chart: LineChartHost, id: string): void {
  setHidden(chart, [...chart.hiddenIds, id]);
}

/** Toggles a series; `war-series-toggle` is cancelable and carries `id` and `visible`. Returns whether it changed. */
export function toggleSeries(chart: LineChartHost, id: string): boolean {
  const visible = !isSeriesVisible(chart, id);
  const ev = new CustomEvent('war-series-toggle', {
    detail: { id, visible },
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  if (!chart.dispatchEvent(ev)) return false;
  if (visible) applySeriesShow(chart, id);
  else applySeriesHide(chart, id);
  chart.emit('legend-toggle', { seriesId: id, visible });
  return true;
}

/** Shows only this series; `restoreIsolation` brings the previous visibility back. */
export function applyIsolation(chart: LineChartHost, id: string): void {
  if (!chart.visibilityBefore)
    chart.visibilityBefore = new Set(chart.hiddenIds);
  setHidden(
    chart,
    chart.resolved.series.map((s) => s.id).filter((x) => x !== id),
  );
}

/** Restore isolation for the line chart. */
export function applyIsolationRestore(chart: LineChartHost): void {
  if (!chart.visibilityBefore) return;
  setHidden(chart, chart.visibilityBefore);
  chart.visibilityBefore = undefined;
}

/** Show group for the line chart. */
export function applyGroupShow(
  chart: LineChartHost,
  group: string,
  visible: boolean = true,
): void {
  const ids = chart.resolved.series
    .filter((s) => s.group === group)
    .map((s) => s.id);
  const next = new Set(chart.hiddenIds);
  for (const id of ids)
    if (visible) next.delete(id);
    else next.add(id);
  setHidden(chart, next);
}

/** Toggle group for the line chart. */
export function toggleGroup(chart: LineChartHost, group: string): void {
  const members = chart.resolved.series.filter((s) => s.group === group);
  applyGroupShow(chart, group, !members.some((s) => s.visible));
}

/** Visibility, order and axis bindings as plain JSON. */
export function getState(chart: LineChartHost): {
  order: string[];
  hidden: string[];
  axes: Record<string, 'y' | 'y2'>;
} {
  return {
    order: chart.resolved.series.map((s) => s.id),
    hidden: [...chart.hiddenIds],
    axes: Object.fromEntries(chart.resolved.series.map((s) => [s.id, s.axis])),
  };
}

/** Set state for the line chart. */
export function setState(
  chart: LineChartHost,
  state: {
    order?: string[];
    hidden?: string[];
    axes?: Record<string, 'y' | 'y2'>;
  },
): void {
  let list = [...(chart.series ?? [])];
  const ids = chart.resolved.series.map((s) => s.id);
  if (state.order)
    list = state.order
      .map((id) => list[ids.indexOf(id)])
      .filter((d): d is WarLineChartSeries => !!d);
  const order = state.order ?? ids;
  if (state.axes)
    list = list.map((d, i) => {
      const axis = state.axes![order[i]!];
      return axis ? { ...d, axis } : d;
    });
  chart.series = list;
  if (state.hidden) setHidden(chart, state.hidden);
}
