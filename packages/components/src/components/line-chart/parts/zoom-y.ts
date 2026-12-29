/** `zoom.mode`, `pan.mode` and hovered axes: the user's window of the y axis. */
import type { LineChartHost } from '../line-chart-host.js';
import { getDomain } from '../line-chart-point-data.js';
import { isAxisOnRight } from './value-axis-sides.js';

export type Range = [number, number];
export type ValueAxisId = 'y' | 'y2';
/** The range of each value axis, as a drag holds them. */
export type YViews = Partial<Record<ValueAxisId, Range>>;

interface YZoom {
  /** What was held before the user zoomed, and the whole range then. */
  before: readonly [number, number] | undefined;
  whole: Range;
}

const zooms = new WeakMap<LineChartHost, Map<ValueAxisId, YZoom>>();

const getOptions = (chart: LineChartHost, id: ValueAxisId) =>
  id === 'y' ? chart.yAxis : chart.y2Axis;

const getHeld = (id: ValueAxisId) =>
  id === 'y' ? 'domainHeld' : 'domain2Held';

/** The value axes a zoom may change: `y`, and `y2` when a series is on it. */
export function getValueAxes(chart: LineChartHost): ValueAxisId[] {
  const isSecond = !!chart.resolved?.series.some(
    (s) => s.visible && s.axis === 'y2',
  );
  return (['y', 'y2'] as const).filter(
    (id) =>
      (id === 'y' || isSecond) && getOptions(chart, id)?.zoomable !== false,
  );
}

/** False when the app marked the axis, or both value axes, as not zoomable. */
export const isZoomable = (chart: LineChartHost, id: 'x' | 'y'): boolean =>
  id === 'x'
    ? chart.xAxis?.zoomable !== false
    : getValueAxes(chart).length > 0;

/** True while the user's own window of a value axis is shown. */
export const isYZoomed = (chart: LineChartHost): boolean =>
  !!zooms.get(chart)?.size;

/** True when zooming changes `id`. */
export function isZoomAxis(chart: LineChartHost, id: 'x' | 'y'): boolean {
  return (chart.zoom?.mode ?? 'x').includes(id) && isZoomable(chart, id);
}

/** Log axes are zoomed and panned in powers. */
const getScale = (chart: LineChartHost, id: ValueAxisId) =>
  getOptions(chart, id)?.type === 'log'
    ? { to: Math.log10, from: (v: number) => 10 ** v }
    : { to: (v: number) => v, from: (v: number) => v };

/** The range a value axis shows, in the units it is zoomed in. */
export function getYRange(
  chart: LineChartHost,
  id: ValueAxisId = 'y',
): Range {
  const { min, max } = getDomain(chart, id);
  const { to } = getScale(chart, id);
  return [to(min), to(max)];
}

/** The ranges of the zoomable value axes. */
export const getYViews = (chart: LineChartHost): YViews =>
  Object.fromEntries(
    getValueAxes(chart).map((id) => [id, getYRange(chart, id)]),
  );

/** Gives one value axis back to the app; false when it was not zoomed. */
function applyAxisReset(chart: LineChartHost, id: ValueAxisId): boolean {
  const state = zooms.get(chart)?.get(id);
  if (!state) return false;
  zooms.get(chart)!.delete(id);
  chart[getHeld(id)] = state.before;
  chart.requestUpdate();
  return true;
}

/** Gives the value axes back to the app; false when the user had zoomed none. */
export function applyYReset(chart: LineChartHost): boolean {
  const isFirst = applyAxisReset(chart, 'y');
  return applyAxisReset(chart, 'y2') || isFirst;
}

/** Shows a range of one value axis, never wider than the whole one. */
function applyYRange(
  chart: LineChartHost,
  id: ValueAxisId,
  [min, max]: Range,
): boolean {
  const state = zooms.get(chart)?.get(id) ?? {
    before: chart[getHeld(id)],
    whole: getYRange(chart, id),
  };
  const [low, high] = state.whole;
  const width = max - min;
  if (width >= high - low - 1e-9) return applyAxisReset(chart, id);
  if (width <= (high - low) / 1000) return false;
  const start = Math.max(low, Math.min(high - width, min));
  const [from, to] = getYRange(chart, id);
  if (Math.abs(start - from) + Math.abs(start + width - to) < 1e-9)
    return false;
  if (!zooms.has(chart)) zooms.set(chart, new Map());
  zooms.get(chart)!.set(id, state);
  const scale = getScale(chart, id);
  chart[getHeld(id)] = [scale.from(start), scale.from(start + width)];
  chart.requestUpdate();
  return true;
}

/** Widens by `factor` around `at`, a share of the plot from its bottom. */
export function applyYZoom(
  chart: LineChartHost,
  factor: number,
  at = 0.5,
  ids = getValueAxes(chart),
): boolean {
  let isChanged = false;
  for (const id of ids) {
    const [min, max] = getYRange(chart, id);
    const up = getOptions(chart, id)?.reverse ? 1 - at : at;
    const held = min + up * (max - min);
    const next: Range = [
      held - (held - min) * factor,
      held + (max - held) * factor,
    ];
    isChanged = applyYRange(chart, id, next) || isChanged;
  }
  return isChanged;
}

/** Moves `from` down by `share` of its height, as a drag downwards does. */
export function applyYPan(
  chart: LineChartHost,
  from: YViews,
  share: number,
): boolean {
  let isChanged = false;
  for (const id of getValueAxes(chart)) {
    const range = from[id];
    if (!range || !zooms.get(chart)?.has(id)) continue;
    const [min, max] = range;
    const move =
      (getOptions(chart, id)?.reverse ? -share : share) * (max - min);
    isChanged = applyYRange(chart, id, [min + move, max + move]) || isChanged;
  }
  return isChanged;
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

/** The value axes on one side of the plot; all of them when none is there. */
function getSideAxes(chart: LineChartHost, isRight: boolean): ValueAxisId[] {
  const ids = getValueAxes(chart);
  const here = ids.filter((id) => isAxisOnRight(chart, id) === isRight);
  const isShown = chart.resolved.series.some((s) => s.axis === 'y2');
  return here.length || isShown ? here : ids;
}

/** The axes one wheel event zooms. */
export function getWheelAxes(
  chart: LineChartHost,
  event: WheelEvent,
): { x: boolean; y: ValueAxisId[] } {
  const { zoom } = chart;
  const key = zoom!.wheel?.modifierAxis;
  if (key && event[`${key}Key`]) return { x: false, y: getValueAxes(chart) };
  if (zoom!.axisHoverMode) {
    const svg = (event.composedPath()[0] as Element).closest('svg')!;
    const box = svg.getBoundingClientRect();
    const k = box.width ? chart.chartWidth / box.width : 1;
    const x = (event.clientX - box.left) * k;
    const y = (event.clientY - box.top) * k;
    const { left, top, width, height } = chart.plotBox;
    if (x < left || x > left + width)
      return { x: false, y: getSideAxes(chart, x > left) };
    if (y > top + height) return { x: isZoomable(chart, 'x'), y: [] };
  }
  return {
    x: isZoomAxis(chart, 'x'),
    y: isZoomAxis(chart, 'y') ? getValueAxes(chart) : [],
  };
}

/** Zooms the value axes around the pointer. */
export function applyWheelY(
  chart: LineChartHost,
  event: WheelEvent,
  unit: number,
  ids: ValueAxisId[],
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
  return applyYZoom(chart, (1 - speed) ** -notches, at, ids);
}
