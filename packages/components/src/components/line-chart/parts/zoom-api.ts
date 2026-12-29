/** The viewport methods of the element, and the moves that glide. */
import type { LineChartHost } from '../line-chart-host.js';
import type {
  WarLineChartViewport,
  WarLineChartViewportChange,
  WarLineChartViewportOptions,
  WarLineChartZoomMethods,
} from '../line-chart-zoom-types.js';
import { applyZoomAnnouncement } from './zoom-apply.js';
import { applySpan, getSpan, getZoomState } from './zoom-state.js';
import { getValueAt, type Span } from './zoom-window.js';

type Source = WarLineChartViewportChange['source'];

/** True when the reader asks for less motion. */
export const isStill = (chart: LineChartHost): boolean =>
  !!chart.renderRoot.ownerDocument?.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;

/** Shows a window, at once or in 250 ms; the last call wins. */
export function applyMove(
  chart: LineChartHost,
  to: Span,
  source: Source,
  options: WarLineChartViewportOptions = {},
): void {
  const state = getZoomState(chart);
  const { axis } = state;
  if (!axis) return;
  cancelAnimationFrame(state.frame ?? 0);
  const done = () => {
    if (options.announce) applyZoomAnnouncement(chart);
  };
  if (!options.animate || isStill(chart) || chart.zoom?.controlled) {
    applySpan(chart, to, source);
    return done();
  }
  const from = getSpan(chart, axis, chart.viewport);
  const start = performance.now();
  const step = () => {
    const share = Math.min(1, (performance.now() - start) / 250);
    const at = (side: 0 | 1) => from[side] + (to[side] - from[side]) * share;
    applySpan(chart, [at(0), at(1)], source);
    if (share < 1) state.frame = requestAnimationFrame(step);
    else done();
  };
  state.frame = requestAnimationFrame(step);
}

/** Holds what `viewport` asks for to the limits and shows it. */
function applyAsked(
  chart: LineChartHost,
  viewport: WarLineChartViewport,
  options?: WarLineChartViewportOptions,
): void {
  const { axis } = getZoomState(chart);
  if (!axis) return;
  const next = { ...chart.viewport, ...viewport };
  applyMove(chart, getSpan(chart, axis, next), 'api', options);
}

/** The first and last category at which one of the series has a value. */
function getSeriesEnds(
  chart: LineChartHost,
  ids: readonly string[],
): [string, string] | undefined {
  const at = chart.resolved.series
    .filter((s) => ids.includes(s.id))
    .flatMap((s) => s.points.flatMap((p, i) => (p?.value == null ? [] : [i])));
  if (!at.length) return undefined;
  const { categories } = chart.resolved;
  const first = at.reduce((a, b) => Math.min(a, b));
  const last = at.reduce((a, b) => Math.max(a, b));
  return [categories[first]!, categories[last]!];
}

/** The ends of the window, in the units of a numeric `viewport.x`. */
export function getValues(chart: LineChartHost): Span | undefined {
  const { axis } = getZoomState(chart);
  if (!axis) return undefined;
  const [from, to] = getSpan(chart, axis, chart.viewport);
  return [getValueAt(axis, from), getValueAt(axis, to)];
}

function getMethods(chart: LineChartHost): WarLineChartZoomMethods {
  /** Moves and widens the window of now, in the units of the axis. */
  const change = (
    wide: number,
    move: number,
    options?: WarLineChartViewportOptions,
  ) => {
    const now = getValues(chart);
    if (!now) return;
    const middle = (now[0] + now[1]) / 2 + move;
    const half = ((now[1] - now[0]) * wide) / 2;
    applyAsked(chart, { x: [middle - half, middle + half] }, options);
  };
  return {
    setViewport: (viewport, options) => applyAsked(chart, viewport, options),
    getViewport: () => {
      const x = getValues(chart);
      if (!x) return undefined;
      const domain = chart.getAxis('y').getDomain!().map(Number);
      return { x, y: [domain[0]!, domain[1]!] };
    },
    zoomBy: (factor, options) => {
      if (factor > 0) change(1 / factor, 0, options);
    },
    panBy: (amount, options) => change(1, amount, options),
    fitTo: (target, options) => {
      const x = target.series ? getSeriesEnds(chart, target.series) : target.x;
      if (x) applyAsked(chart, { x }, options);
    },
  };
}

/** Puts the methods on the element, once. */
export function applyApi(chart: LineChartHost): void {
  if (!('setViewport' in chart)) Object.assign(chart, getMethods(chart));
}
