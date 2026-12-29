/** `yAxis.autoRescale`: the y axis fits what the x window shows. */
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { isStill } from './zoom-api.js';
import { getShownRange, type Span, type ZoomAxis } from './zoom-window.js';
import { isYZoomed } from './zoom-y.js';

interface Rescale {
  before: readonly [number, number] | undefined;
  target?: Span;
  frame?: number;
}

const rescales = new WeakMap<LineChartHost, Rescale>();

/**
 * The lowest and highest value in the window, with the points where a line
 * crosses one of its sides.
 */
export function getExtentIn(
  axis: ZoomAxis,
  [from, to]: Span,
  series: readonly (readonly (number | null | undefined)[])[],
): Span | undefined {
  const [first, last] = getShownRange(axis, [from, to]);
  let min = Infinity;
  let max = -Infinity;
  const add = (v: number | null | undefined) => {
    if (v === null || v === undefined || !Number.isFinite(v)) return;
    min = Math.min(min, v);
    max = Math.max(max, v);
  };
  for (const values of series) {
    for (let i = first; i <= last; i++) add(values[i]);
    for (const [a, b, edge] of [
      [first - 1, first, from],
      [last, last + 1, to],
    ] as const) {
      const [u, v] = [values[a], values[b]];
      if (u === null || u === undefined || v === null || v === undefined)
        continue;
      const [x, y] = [axis.getShare(a), axis.getShare(b)];
      if (edge >= x && edge <= y && y > x)
        add(u + ((v - u) * (edge - x)) / (y - x));
    }
  }
  return min <= max ? [min, max] : undefined;
}

/** The fitted domain, with its padding and zero. */
function getTarget(chart: LineChartHost, [min, max]: Span): Span {
  const { rescalePadding = 0.05, includeZero } = chart.yAxis!;
  const span = max - min || Math.abs(max) || 1;
  const room = max === min ? span / 2 : span * Math.max(0, rescalePadding);
  const low = includeZero ? Math.min(0, min - room) : min - room;
  const high = includeZero ? Math.max(0, max + room) : max + room;
  // Zero is an edge of its own: no room past it.
  return [
    includeZero && min >= 0 ? 0 : low,
    includeZero && max <= 0 ? 0 : high,
  ];
}

/** Holds the y axis to `to`, at once or in steps. */
function applyDomain(chart: LineChartHost, state: Rescale, to: Span): void {
  const view = chart.ownerDocument?.defaultView;
  view?.cancelAnimationFrame(state.frame ?? 0);
  const set = (domain: Span) => {
    chart.domainHeld = domain;
    chart.requestUpdate();
  };
  if (!chart.yAxis?.rescaleAnimation || isStill(chart)) return set(to);
  const from = chart.getAxis('y').getDomain!().map(Number);
  const start = performance.now();
  const step = () => {
    const share = Math.min(1, (performance.now() - start) / 250);
    const at = (i: 0 | 1) => from[i]! + (to[i] - from[i]!) * share;
    set([at(0), at(1)]);
    if (share < 1) state.frame = view!.requestAnimationFrame(step);
  };
  state.frame = view!.requestAnimationFrame(step);
}

/** Fits the y axis after a draw, or gives it back. */
export function applyRescale(
  chart: LineChartHost,
  axis: ZoomAxis,
  span: Span,
  painted: readonly ResolvedSeries[],
  tops: ReadonlyMap<string, readonly (number | null)[]>,
): void {
  let state = rescales.get(chart);
  // The user's own y zoom stays until a reset.
  if (isYZoomed(chart)) {
    if (state) delete state.target;
    return;
  }
  if (!chart.yAxis?.autoRescale) {
    if (!state) return;
    rescales.delete(chart);
    chart.domainHeld = state.before;
    return void chart.requestUpdate();
  }
  if (!state) rescales.set(chart, (state = { before: chart.domainHeld }));
  const values = painted
    .filter((s) => s.axis === 'y' && s.visible)
    .map((s) => tops.get(s.id) ?? s.points.map((p) => p?.value));
  const extent = getExtentIn(axis, span, values);
  if (!extent) return;
  const next = getTarget(chart, extent);
  const { target } = state;
  const isSame = target?.[0] === next[0] && target[1] === next[1];
  // A reset of the user's zoom gives the axis back, so it is fitted again.
  if (isSame && chart.domainHeld) return;
  state.target = next;
  applyDomain(chart, state, next);
}
