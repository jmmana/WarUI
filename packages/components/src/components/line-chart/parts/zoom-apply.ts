/** The changes a user makes to the window: applied, reported and said aloud. */
import type { LineChartHost } from '../line-chart-host.js';
import type {
  WarLineChartViewportChange,
  WarLineChartZoomLimit,
} from '../line-chart-zoom-types.js';
import {
  getClampedSpan,
  getShownRange,
  type Span,
  type SpanLimits,
} from './zoom-window.js';
import {
  applySpan,
  applyViewport,
  getResetSpan,
  getSpan,
  getSpanLimits,
  getZoomState,
  isOtherSpan,
} from './zoom-state.js';
import { applyYReset, isYZoomed, isZoomable } from './zoom-y.js';

/** True when the window differs from the one a reset restores. */
export function isZoomed(chart: LineChartHost): boolean {
  const { axis } = getZoomState(chart);
  if (axis && isYZoomed(chart)) return true;
  return (
    !!axis &&
    isOtherSpan(getSpan(chart, axis, chart.viewport), getResetSpan(chart, axis))
  );
}

/** The text of the window shown. */
function getRangeText(chart: LineChartHost): string {
  const axis = getZoomState(chart).axis!;
  const span = getSpan(chart, axis, chart.viewport);
  const [first, last] = getShownRange(axis, span);
  const [from, to] = [axis.keys[first], axis.keys[last]];
  if (!isOtherSpan(span, [0, 1]) || from === undefined || to === undefined)
    return chart.localize.message('lineChartFullRange');
  const own = chart.zoom?.ariaLabelViewport;
  return own
    ? own.replace('{from}', from).replace('{to}', to)
    : chart.localize.message('lineChartZoomRange', { from, to });
}

/** Says the window once it stops changing, after a limit it arrived at. */
export function applyZoomAnnouncement(chart: LineChartHost): void {
  const state = getZoomState(chart);
  clearTimeout(state.timer);
  state.timer = setTimeout(() => {
    const { axis, live, limit } = state;
    if (!axis || !live) return;
    state.limit = undefined;
    const range = getRangeText(chart);
    if (!limit) return void (live.textContent = range);
    const reached = chart.localize.message(
      limit === 'min' ? 'lineChartZoomInLimit' : 'lineChartZoomOutLimit',
    );
    live.textContent = `${reached}. ${range}`;
  }, 500);
}

/** The range limit a window is at; none when there is only one width. */
function getLimit(
  [from, to]: Span,
  { min, max, bounds }: SpanLimits,
): WarLineChartZoomLimit['limit'] | undefined {
  const room = bounds[1] - bounds[0];
  const narrowest = Math.min(room, min, max);
  const widest = Math.min(room, max);
  if (widest - narrowest <= 1e-9) return undefined;
  if (to - from <= narrowest + 1e-9) return 'min';
  return to - from >= widest - 1e-9 ? 'max' : undefined;
}

/**
 * Shows the window a wheel or a key asks for, held to the limits, and reports a
 * limit it arrives at. False when nothing changes.
 */
export function applyUserSpan(
  chart: LineChartHost,
  next: Span,
  anchor: number,
  source: WarLineChartViewportChange['source'],
): boolean {
  const state = getZoomState(chart);
  const axis = state.axis!;
  if (!isZoomable(chart, 'x')) return false;
  const limits = getSpanLimits(chart, axis, chart.viewport);
  const before = getSpan(chart, axis, chart.viewport);
  const span = getClampedSpan(next, limits, anchor);
  if (!applySpan(chart, span, source)) return false;
  const limit = getLimit(span, limits);
  // A pan keeps the width, so a limit still to be said stays.
  if (limit !== getLimit(before, limits)) {
    state.limit = limit;
    if (limit) chart.emit<WarLineChartZoomLimit>('zoom-limit', { limit });
  }
  applyZoomAnnouncement(chart);
  return true;
}

/** Restores the reset target; reports only a real change. */
export function applyReset(chart: LineChartHost): void {
  const state = getZoomState(chart);
  if (!isZoomed(chart)) return;
  const isFull = chart.zoom?.resetTarget === 'full';
  const next = isFull ? { ...chart.viewport, x: undefined } : state.initial;
  const isX = isOtherSpan(
    getSpan(chart, state.axis!, chart.viewport),
    getResetSpan(chart, state.axis!),
  );
  applyYReset(chart);
  if (isX) applyViewport(chart, next, 'reset');
  chart.emit('zoom-reset', {});
  state.limit = undefined;
  applyZoomAnnouncement(chart);
}
