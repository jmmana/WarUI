/** `zoom.mode`, `pan.mode` and hovered axes: the user's window of the y axis. */
import type { LineChartHost } from '../line-chart-host.js';

export type Range = [number, number];

interface YZoom {
  /** What the app held before the user zoomed, and the whole range then. */
  before: readonly [number, number] | undefined;
  whole: Range;
}

const zooms = new WeakMap<LineChartHost, YZoom>();

/** False when the app marked the axis as not zoomable. */
export const isZoomable = (chart: LineChartHost, id: 'x' | 'y'): boolean =>
  (id === 'x' ? chart.xAxis : chart.yAxis)?.zoomable !== false;

/** True while the user's own y window is shown. */
export const isYZoomed = (chart: LineChartHost): boolean => zooms.has(chart);

/** True when zooming changes `id`. */
export function isZoomAxis(chart: LineChartHost, id: 'x' | 'y'): boolean {
  return (chart.zoom?.mode ?? 'x').includes(id) && isZoomable(chart, id);
}

/** Log axes are zoomed and panned in powers. */
const getScale = (chart: LineChartHost) =>
  chart.yAxis?.type === 'log'
    ? { to: Math.log10, from: (v: number) => 10 ** v }
    : { to: (v: number) => v, from: (v: number) => v };

/** The y range shown, in the units it is zoomed in. */
export function getYRange(chart: LineChartHost): Range {
  const [min, max] = chart.getAxis('y').getDomain!().map(Number);
  const { to } = getScale(chart);
  return [to(min!), to(max!)];
}

/** Gives the y axis back to the app; false when the user had not zoomed it. */
export function applyYReset(chart: LineChartHost): boolean {
  const state = zooms.get(chart);
  if (!state) return false;
  zooms.delete(chart);
  chart.domainHeld = state.before;
  chart.requestUpdate();
  return true;
}

/** Shows a y range, never wider than the whole one. */
function applyYRange(chart: LineChartHost, [min, max]: Range): boolean {
  const state = zooms.get(chart) ?? {
    before: chart.domainHeld,
    whole: getYRange(chart),
  };
  const [low, high] = state.whole;
  const width = max - min;
  if (width >= high - low - 1e-9) return applyYReset(chart);
  if (width <= (high - low) / 1000) return false;
  const start = Math.max(low, Math.min(high - width, min));
  const [from, to] = getYRange(chart);
  if (Math.abs(start - from) + Math.abs(start + width - to) < 1e-9)
    return false;
  zooms.set(chart, state);
  const scale = getScale(chart);
  chart.getAxis('y').setDomain!([
    scale.from(start),
    scale.from(start + width),
  ]);
  return true;
}

/** Widens by `factor` around `at`, a share of the plot from its bottom. */
export function applyYZoom(
  chart: LineChartHost,
  factor: number,
  at = 0.5,
): boolean {
  if (!isZoomable(chart, 'y')) return false;
  const [min, max] = getYRange(chart);
  const up = chart.yAxis?.reverse ? 1 - at : at;
  const held = min + up * (max - min);
  return applyYRange(chart, [
    held - (held - min) * factor,
    held + (max - held) * factor,
  ]);
}

/** Moves `from` down by `share` of its height, as a drag downwards does. */
export function applyYPan(
  chart: LineChartHost,
  [min, max]: Range,
  share: number,
): boolean {
  if (!isYZoomed(chart) || !isZoomable(chart, 'y')) return false;
  const move = (chart.yAxis?.reverse ? -share : share) * (max - min);
  return applyYRange(chart, [min + move, max + move]);
}

/** A share of the plot from its bottom, for a height in client px. */
export function getYShare(
  chart: LineChartHost,
  svg: Element,
  clientY: number,
): number {
  const box = svg.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  const { top, height } = chart.plotBox as { top: number; height: number };
  const at = ((clientY - box.top) * k - top) / height;
  return 1 - Math.max(0, Math.min(1, at));
}

/** The axes one wheel event zooms. */
export function getWheelAxes(
  chart: LineChartHost,
  event: WheelEvent,
): { x: boolean; y: boolean } {
  const { zoom } = chart;
  const key = zoom!.wheel?.modifierAxis;
  if (key && event[`${key}Key`])
    return { x: false, y: isZoomable(chart, 'y') };
  if (zoom!.axisHoverMode) {
    const svg = (event.composedPath()[0] as Element).closest('svg')!;
    const box = svg.getBoundingClientRect();
    const k = box.width ? chart.chartWidth / box.width : 1;
    const x = (event.clientX - box.left) * k;
    const y = (event.clientY - box.top) * k;
    const { left, top, width, height } = chart.plotBox;
    if (x < left || x > left + width)
      return { x: false, y: isZoomable(chart, 'y') };
    if (y > top + height) return { x: isZoomable(chart, 'x'), y: false };
  }
  return { x: isZoomAxis(chart, 'x'), y: isZoomAxis(chart, 'y') };
}

/** Zooms the y axis around the pointer. */
export function applyWheelY(
  chart: LineChartHost,
  event: WheelEvent,
  unit: number,
): boolean {
  // Some browsers turn Shift and a wheel into a sideways one.
  const delta = (event.deltaY || event.deltaX) * unit;
  const speed = Math.max(0, Math.min(0.9, chart.zoom!.wheel?.speed ?? 0.15));
  const notches = Math.max(-3, Math.min(3, delta / 100));
  const svg = (event.composedPath()[0] as Element).closest('svg')!;
  const at =
    chart.zoom!.anchor === 'center'
      ? 0.5
      : getYShare(chart, svg, event.clientY);
  return applyYZoom(chart, (1 - speed) ** -notches, at);
}
