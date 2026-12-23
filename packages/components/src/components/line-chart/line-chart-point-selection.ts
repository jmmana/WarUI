import type { LineChartHost } from './line-chart-host.js';
import { lineChartPointKey } from './line-chart-marker-core.js';

/** Shows the shared tooltip at a category index, or hides it. */
export function setActive(
  chart: LineChartHost,
  index: number | undefined,
): void {
  chart.active = index;
}

/** Selected points as `{ seriesId, index }`. */
export function getSelectedPoints(
  chart: LineChartHost,
): { seriesId: string; index: number }[] {
  return [...chart.selectedKeys].map((k) => {
    const at = k.lastIndexOf('|');
    return { seriesId: k.slice(0, at), index: Number(k.slice(at + 1)) };
  });
}

/** Set selection for the line chart. */
export function setSelection(chart: LineChartHost, next: Set<string>): void {
  chart.selectedKeys = next;
  chart.emit('selection-change', { points: getSelectedPoints(chart) });
}

/** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
export function applyPointSelect(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const mode = chart.markers?.selection ?? 'single';
  if (mode === 'none') return;
  const key = lineChartPointKey(seriesId, index);
  const next =
    mode === 'multiple' ? new Set(chart.selectedKeys) : new Set<string>();
  next.add(key);
  setSelection(chart, next);
}

/** Deselect point for the line chart. */
export function applyPointDeselect(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  const next = new Set(chart.selectedKeys);
  if (next.delete(lineChartPointKey(seriesId, index)))
    setSelection(chart, next);
}

/** Clear selection for the line chart. */
export function applySelectionClear(chart: LineChartHost): void {
  if (chart.selectedKeys.size) setSelection(chart, new Set());
}

/** Toggle point for the line chart. */
export function togglePoint(
  chart: LineChartHost,
  seriesId: string,
  index: number,
): void {
  if (chart.selectedKeys.has(lineChartPointKey(seriesId, index)))
    applyPointDeselect(chart, seriesId, index);
  else applyPointSelect(chart, seriesId, index);
}
