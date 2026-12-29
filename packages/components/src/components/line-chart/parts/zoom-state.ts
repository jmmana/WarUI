/** What the zoom of one chart remembers, and the one way its window changes. */
import type { LineChartHost } from '../line-chart-host.js';
import type {
  WarLineChartViewport,
  WarLineChartViewportChange,
} from '../line-chart-zoom-types.js';
import {
  getClampedSpan,
  getEndShare,
  getShownRange,
  getValueAt,
  type Span,
  type SpanLimits,
  type ZoomAxis,
} from './zoom-window.js';
import { handleGestureChange, handleGestureStart } from './zoom-events.js';

export interface ZoomState {
  axis?: ZoomAxis;
  /** The `viewport` last seen; another one was set by the app. */
  seen?: WarLineChartViewport;
  /** The `viewport` of the app, restored by a reset. */
  initial?: WarLineChartViewport;
  active?: number;
  isBound?: boolean;
  button?: HTMLButtonElement;
  live?: HTMLElement;
  timer?: ReturnType<typeof setTimeout>;
  /** The limit the last change arrived at, still to be said. */
  limit?: 'min' | 'max' | undefined;
  /** When a held key last acted. */
  keyedAt?: number;
  help?: HTMLElement;
  drag?: ZoomDrag | undefined;
  /** How far a drag shows past the bounds, as a fraction of the axis. */
  over?: number;
  /** The frame of the spring back that is running. */
  frame?: number;
  /** A drag ended here, so its click is not a click. */
  isClickTaken?: boolean;
  /** A press was held when the zoom code arrived. */
  isHeld?: boolean;
  /** Clicked, and the pointer has not left since. */
  isWheelClicked?: boolean;
  hint?: HTMLElement;
  hintTimer?: ReturnType<typeof setTimeout>;
  /** No hint before this time. */
  hintAfter?: number;
  /** The `viewport` a controlled chart asked the app for. */
  asked?: WarLineChartViewport | undefined;
  isDefaulted?: boolean;
  /** Chosen with the toolbar. */
  dragMode?: 'pan' | 'box';
  /** A navigator or touch gesture is on; it ends with the release. */
  isGrabbed?: boolean;
  toolbar?: HTMLElement | undefined;
  toolbarKey?: unknown;
}

/** A press on the plot that may pan or draw a band. */
export interface ZoomDrag {
  id: number;
  mode: 'pan' | 'box';
  /** Where it started, in client px. */
  x: number;
  from: Span;
  /** The same of a drag that also moves or bands the y axis. */
  y?: number;
  yFrom?: import('./zoom-y.js').YViews;
  svg: SVGSVGElement;
  isMoved: boolean;
  /** Removes what listens while the press lasts. */
  stop: AbortController;
}

const states = new WeakMap<LineChartHost, ZoomState>();

/** True once a chart has had a zoom. */
export const hasZoomState = (chart: LineChartHost): boolean =>
  states.has(chart);

/** The state of one chart. */
export function getZoomState(chart: LineChartHost): ZoomState {
  let state = states.get(chart);
  if (!state) states.set(chart, (state = {}));
  return state;
}

/** True when two `viewport` objects ask for the same window. */
export function isSameViewport(
  a: WarLineChartViewport | undefined,
  b: WarLineChartViewport | undefined,
): boolean {
  return (['x', 'bounds'] as const).every((name) =>
    [0, 1].every((side) => a?.[name]?.[side] === b?.[name]?.[side]),
  );
}

/** The range limits of the axis, as fractions of it. */
export function getSpanLimits(
  chart: LineChartHost,
  axis: ZoomAxis,
  viewport: WarLineChartViewport | undefined,
): SpanLimits {
  const size = Math.abs(axis.last - axis.first) || 1;
  const { minRange, maxRange } = chart.zoom ?? {};
  const [a, b] = [0, 1].map((side) =>
    getEndShare(axis, viewport?.bounds?.[side], side as 0 | 1),
  ) as Span;
  return {
    min: minRange ? minRange / size : Math.min(1, 2 / axis.keys.length),
    max: maxRange ? maxRange / size : 1,
    bounds: [Math.max(0, Math.min(a, b)), Math.min(1, Math.max(a, b))],
  };
}

/** The window a `viewport` shows, as fractions of the axis. */
export function getSpan(
  chart: LineChartHost,
  axis: ZoomAxis,
  viewport: WarLineChartViewport | undefined,
): Span {
  const [a, b] = [0, 1].map((side) =>
    getEndShare(axis, viewport?.x?.[side], side as 0 | 1),
  ) as Span;
  return getClampedSpan(
    [Math.min(a, b), Math.max(a, b)],
    getSpanLimits(chart, axis, viewport),
    (a + b) / 2,
  );
}

/** True when two windows differ by more than rounding. */
export const isOtherSpan = (a: Span, b: Span): boolean =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1e-9;

/** The span a reset restores. */
export function getResetSpan(chart: LineChartHost, axis: ZoomAxis): Span {
  const isFull = chart.zoom?.resetTarget === 'full';
  const { initial } = getZoomState(chart);
  return getSpan(chart, axis, isFull ? { ...initial, x: undefined } : initial);
}

/** The window drawn: the one shown, moved by a drag past the bounds. */
export function getViewSpan(chart: LineChartHost, axis: ZoomAxis): Span {
  const over = getZoomState(chart).over ?? 0;
  const [from, to] = getSpan(chart, axis, chart.viewport);
  return [from + over, to + over];
}

/** The window shown, as events report it. */
export function getShownWindow(
  chart: LineChartHost,
  viewport = chart.viewport,
): Omit<WarLineChartViewportChange, 'source' | 'previous'> {
  const axis = getZoomState(chart).axis!;
  const span = getSpan(chart, axis, viewport);
  const [first, last] = getShownRange(axis, span);
  const ends = span.map((share) => getValueAt(axis, share));
  return {
    x: [axis.keys[first] ?? '', axis.keys[last] ?? ''],
    min: Math.min(...ends),
    max: Math.max(...ends),
    viewport,
  };
}

/** Writes a new `viewport` and reports the window it shows. */
export function applyViewport(
  chart: LineChartHost,
  viewport: WarLineChartViewport | undefined,
  source: WarLineChartViewportChange['source'],
): void {
  const state = getZoomState(chart);
  const previous = chart.viewport;
  const isAsked = !!chart.zoom?.controlled;
  const show = () => getShownWindow(chart, isAsked ? viewport : chart.viewport);
  handleGestureStart(chart, source, () => getShownWindow(chart));
  if (isAsked) state.asked = viewport;
  else {
    state.seen = viewport;
    chart.viewport = viewport;
  }
  handleGestureChange(
    chart,
    { source, ...show(), viewport, previous },
    !!state.isGrabbed || (!!state.drag?.isMoved && state.drag.mode === 'pan'),
    show,
  );
}

/** Shows a window; false when it is the one shown already. */
export function applySpan(
  chart: LineChartHost,
  span: Span,
  source: WarLineChartViewportChange['source'],
): boolean {
  const { axis } = getZoomState(chart);
  if (!axis || !isOtherSpan(span, getSpan(chart, axis, chart.viewport)))
    return false;
  const x = span.map((share) => getValueAt(axis, share)) as Span;
  applyViewport(chart, { ...chart.viewport, x }, source);
  return true;
}
