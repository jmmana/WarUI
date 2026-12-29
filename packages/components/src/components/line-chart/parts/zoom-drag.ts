/** Dragging the plot: pans the window, or draws the band of a box zoom. */
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartPanDetail } from '../line-chart-zoom-types.js';
import { applyZoomAnnouncement } from './zoom-apply.js';
import {
  applyBoxZoom,
  getBoxEnds,
  applyBoxRemoval,
  renderBox,
} from './zoom-box.js';
import { applyGestureRelease } from './zoom-events.js';
import {
  applySpan,
  getShownWindow,
  getSpan,
  getSpanLimits,
  getZoomState,
  type ZoomDrag,
} from './zoom-state.js';
import { getClampedSpan, type Span } from './zoom-window.js';
import {
  applyYPan,
  getYRange,
  isYZoomed,
  isZoomable,
  isZoomAxis,
} from './zoom-y.js';

/** True when an option of the zoom was set and not turned off. */
function isDragOn(chart: LineChartHost, name: 'pan' | 'box'): boolean {
  const { zoom } = chart;
  const own = zoom?.[name];
  return !!own && own.enabled !== false && zoom.enabled !== false;
}

/** What a press starts: the band with its modifier, else a pan. */
function getDragMode(
  chart: LineChartHost,
  event: PointerEvent,
): ZoomDrag['mode'] | undefined {
  const chosen = getZoomState(chart).dragMode ?? chart.zoom?.dragMode;
  if (chosen && chart.zoom!.enabled !== false) return chosen;
  if (isDragOn(chart, 'box')) {
    const key = chart.zoom!.box!.modifierKey ?? 'shift';
    if (key === 'none' || event[`${key}Key`]) return 'box';
  }
  return isDragOn(chart, 'pan') ? 'pan' : undefined;
}

/** True when this drag also works up and down. */
const isUpDown = (chart: LineChartHost, mode: ZoomDrag['mode']): boolean =>
  mode === 'pan'
    ? !!chart.zoom?.pan?.mode?.includes('y') && isZoomable(chart, 'y')
    : isZoomAxis(chart, 'y');

/** True when the window leaves something to pan to. */
function hasRoom(chart: LineChartHost): boolean {
  const { axis } = getZoomState(chart);
  if (!axis) return false;
  const [from, to] = getSpan(chart, axis, chart.viewport);
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  if (isUpDown(chart, 'pan') && isYZoomed(chart)) return true;
  const isAcross = chart.zoom?.pan?.mode !== 'y' && isZoomable(chart, 'x');
  return isAcross && end - start - (to - from) > 1e-9;
}

/** The cursor of the plot, and no text selection from a drag on it. */
export function applyDragAffordance(chart: LineChartHost): void {
  const svgEl =
    chart.renderRoot.querySelector<SVGSVGElement>('svg[part="svg"]');
  if (!svgEl) return;
  const { drag } = getZoomState(chart);
  const isPan = isDragOn(chart, 'pan') && hasRoom(chart);
  const chosen = getZoomState(chart).dragMode ?? chart.zoom?.dragMode;
  const isBox = chosen ? chosen === 'box' : isDragOn(chart, 'box');
  let cursor = '';
  if (drag?.isMoved) cursor = drag.mode === 'pan' ? 'grabbing' : 'crosshair';
  else if (isPan) cursor = chart.zoom!.pan!.cursor ?? 'grab';
  else if (isBox && (chosen || chart.zoom!.box!.modifierKey === 'none'))
    cursor = 'crosshair';
  svgEl.style.cursor = cursor;
  const select = isBox || isDragOn(chart, 'pan') || chosen ? 'none' : '';
  svgEl.style.userSelect = select;
  svgEl.style.setProperty('-webkit-user-select', select);
}

/** Ends a press without acting on it. */
export function applyDragRemoval(chart: LineChartHost): void {
  const state = getZoomState(chart);
  state.drag?.stop.abort();
  state.drag = undefined;
  applyBoxRemoval(chart);
}

/** Draws again with another share past the bounds. */
function applyOver(chart: LineChartHost, over: number): boolean {
  const state = getZoomState(chart);
  if ((state.over ?? 0) === over) return false;
  state.over = over;
  chart.requestUpdate('linePart', 0);
  return true;
}

/** Returns a window dragged past the bounds in 250 ms, at once if asked to. */
function applySpringBack(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const from = state.over ?? 0;
  if (!from) return;
  const view = chart.renderRoot.ownerDocument?.defaultView;
  if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    return void applyOver(chart, 0);
  const start = performance.now();
  const step = () => {
    const left = Math.max(0, 1 - (performance.now() - start) / 250);
    applyOver(chart, from * left * left);
    if (left) state.frame = requestAnimationFrame(step);
  };
  state.frame = requestAnimationFrame(step);
}

/** Starts to watch a press that may become a pan or a band. */
function handleDown(chart: LineChartHost, event: PointerEvent): void {
  const state = getZoomState(chart);
  state.isClickTaken = false;
  if (!state.axis || event.pointerType === 'touch' || event.button > 0) return;
  // A release that was never seen must not block the next press.
  applyDragRemoval(chart);
  const mode = getDragMode(chart, event);
  if (!mode || (mode === 'pan' && !hasRoom(chart))) return;
  cancelAnimationFrame(state.frame ?? 0);
  applyOver(chart, 0);
  const drag: ZoomDrag = {
    id: event.pointerId,
    mode,
    x: event.clientX,
    from: getSpan(chart, state.axis, chart.viewport),
    svg: (event.composedPath()[0] as Element).closest('svg')!,
    isMoved: false,
    stop: new AbortController(),
  };
  if (isUpDown(chart, mode)) {
    drag.y = event.clientY;
    drag.yFrom = getYRange(chart);
  }
  state.drag = drag;
  // The chart need not have the focus for Escape to drop a band.
  if (mode === 'box')
    chart.renderRoot.ownerDocument.addEventListener(
      'keydown',
      (key) => handleEscape(chart, key),
      { capture: true, signal: drag.stop.signal },
    );
}

/** Escape drops the band without zooming. */
function handleEscape(chart: LineChartHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  getZoomState(chart).isClickTaken = true;
  applyDragRemoval(chart);
  applyDragAffordance(chart);
}

/** Moves the window as far as the pointer went. */
function applyPanMove(
  chart: LineChartHost,
  drag: ZoomDrag,
  distance: number,
): void {
  const axis = getZoomState(chart).axis!;
  const [from, to] = drag.from;
  const width = to - from;
  const move = (-distance / chart.plotBox.width) * width;
  const wanted: Span = [from + move, to + move];
  const limits = getSpanLimits(chart, axis, chart.viewport);
  const next = getClampedSpan(wanted, limits, (wanted[0] + wanted[1]) / 2);
  const most = Math.max(0, chart.zoom?.pan?.overscroll ?? 0) * width;
  const past = wanted[0] - next[0];
  const isOver = applyOver(chart, Math.max(-most, Math.min(most, past)));
  const isAcross = chart.zoom?.pan?.mode !== 'y' && isZoomable(chart, 'x');
  if ((isAcross && applySpan(chart, next, 'pan')) || isOver)
    chart.emit<WarLineChartPanDetail>('pan', getShownWindow(chart));
}

/** Turns a press that moved far enough into a pan or a band, and follows it. */
function handleMove(chart: LineChartHost, event: PointerEvent): void {
  const state = getZoomState(chart);
  if (!state.drag && state.isHeld && event.buttons === 1) {
    // Pressed before the code arrived: the drag starts where it is now.
    state.isHeld = false;
    handleDown(chart, event);
  }
  const { drag } = state;
  if (!drag || drag.id !== event.pointerId) return;
  if (!event.buttons) return handleUp(chart, event);
  const box = drag.svg.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  const distance = (event.clientX - drag.x) * k;
  const down = drag.y === undefined ? 0 : (event.clientY - drag.y) * k;
  if (!drag.isMoved) {
    const least = drag.mode === 'pan' ? (chart.zoom?.pan?.threshold ?? 5) : 3;
    if (Math.hypot(distance, down) < least) return;
    drag.isMoved = true;
    drag.svg.setPointerCapture?.(drag.id);
    chart.active = undefined;
    applyDragAffordance(chart);
    if (drag.mode === 'pan')
      chart.emit<WarLineChartPanDetail>('pan-start', getShownWindow(chart));
  }
  // The tooltip stays away while the window is dragged.
  event.stopPropagation();
  event.preventDefault();
  if (drag.mode === 'box') {
    const ends = getBoxEnds(chart, drag, event.clientX);
    return renderBox(chart, drag, ends, event.clientY);
  }
  applyPanMove(chart, drag, distance);
  if (drag.yFrom)
    applyYPan(chart, drag.yFrom, down / (chart.plotBox.height as number));
}

/** Acts on the release; a press that did not move stays a click. */
function handleUp(chart: LineChartHost, event: PointerEvent): void {
  const state = getZoomState(chart);
  state.isHeld = false;
  const { drag } = state;
  if (!drag || drag.id !== event.pointerId) return;
  applyDragRemoval(chart);
  if (!drag.isMoved) return;
  state.isClickTaken = true;
  applyDragAffordance(chart);
  if (drag.mode === 'box') {
    if (event.type !== 'pointercancel')
      applyBoxZoom(
        chart,
        drag,
        getBoxEnds(chart, drag, event.clientX),
        event.clientY,
      );
    return;
  }
  chart.emit<WarLineChartPanDetail>('pan-end', getShownWindow(chart));
  applyGestureRelease(chart);
  applyZoomAnnouncement(chart);
  applySpringBack(chart);
}

/** Listens once for the presses on the drawing. */
export function applyDragListeners(chart: LineChartHost): void {
  const root = chart.renderRoot as ShadowRoot;
  const on = (
    type: string,
    handle: (chart: LineChartHost, event: PointerEvent) => void,
  ) =>
    root.addEventListener(
      type,
      (event) => {
        const origin = event.composedPath()[0] as Element;
        if (origin.closest?.('svg[part="svg"]'))
          handle(chart, event as PointerEvent);
      },
      true,
    );
  on('pointerdown', handleDown);
  on('pointermove', handleMove);
  on('pointerup', handleUp);
  on('pointercancel', handleUp);
  // Until the next press: a second drag from the same place must not count as
  // a double click either.
  on('click', (host, event) => {
    if (getZoomState(host).isClickTaken) event.stopPropagation();
  });
  getZoomState(chart).isHeld = (chart as unknown as Element).matches(':active');
}
