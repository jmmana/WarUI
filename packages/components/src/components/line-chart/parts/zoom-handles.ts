/** Drags and keys of the navigator: move the window, resize it, or centre it. */
import type { LineChartHost } from '../line-chart-host.js';
import { applyUserSpan } from './zoom-apply.js';
import { applyGestureRelease } from './zoom-events.js';
import { applyWindow } from './zoom-navigator.js';
import { getSpan, getSpanLimits, getZoomState } from './zoom-state.js';
import type { Span } from './zoom-window.js';

type Part = 'from' | 'to' | 'move';

/** The window after one of its parts moves by `by`, within every limit. */
function getMoved(
  chart: LineChartHost,
  [from, to]: Span,
  part: Part,
  by: number,
): Span {
  const axis = getZoomState(chart).axis!;
  const { min, max, bounds } = getSpanLimits(chart, axis, chart.viewport);
  const [start, end] = bounds;
  const hold = (v: number, low: number, high: number) =>
    Math.max(low, Math.min(high, v));
  const narrowest = Math.min(min, max, end - start);
  if (part === 'from')
    return [
      hold(from + by, Math.max(start, to - max), to - narrowest),
      to,
    ];
  if (part === 'to')
    return [from, hold(to + by, from + narrowest, Math.min(end, from + max))];
  const next = hold(from + by, start, end - (to - from));
  return [next, next + to - from];
}

function applyNext(chart: LineChartHost, span: Span): void {
  applyUserSpan(chart, span, (span[0] + span[1]) / 2, 'navigator');
}

/** The share of the axis under a pointer, and what one pixel is worth. */
function getPointer(
  chart: LineChartHost,
  track: HTMLElement,
  clientX: number,
): { share: number; perPx: number } {
  const axis = getZoomState(chart).axis!;
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  const box = track.getBoundingClientRect();
  const perPx = (end - start) / (box.width || chart.plotBox.width);
  return { share: start + (clientX - box.left) * perPx, perPx };
}

function handleDown(
  chart: LineChartHost,
  panel: HTMLElement,
  track: HTMLElement,
  event: PointerEvent,
): void {
  const state = getZoomState(chart);
  const { axis } = state;
  if (!axis || event.button > 0) return;
  event.preventDefault();
  const part = (event.target as HTMLElement).dataset.part as Part | undefined;
  const before = getSpan(chart, axis, chart.viewport);
  const at = getPointer(chart, track, event.clientX);
  if (part !== 'from' && part !== 'to' && part !== 'move') {
    // The background: the window keeps its width and centres here.
    const middle = (before[0] + before[1]) / 2;
    return applyNext(chart, getMoved(chart, before, 'move', at.share - middle));
  }
  (event.target as HTMLElement).focus();
  const stop = new AbortController();
  const isLive = chart.zoom!.navigator!.liveUpdate !== false;
  let next = before;
  state.isGrabbed = true;
  const done = () => {
    stop.abort();
    state.isGrabbed = false;
    if (!isLive) applyNext(chart, next);
    applyGestureRelease(chart);
  };
  const move = (e: PointerEvent) => {
    const by = (e.clientX - event.clientX) * at.perPx;
    next = getMoved(chart, before, part, by);
    if (isLive) applyNext(chart, next);
    else applyWindow(chart, panel, next);
  };
  const { signal } = stop;
  const view = chart.ownerDocument.defaultView!;
  view.addEventListener('pointermove', move, { signal });
  view.addEventListener('pointerup', done, { signal });
  view.addEventListener('pointercancel', done, { signal });
}

function handleKey(chart: LineChartHost, event: KeyboardEvent): void {
  const state = getZoomState(chart);
  const { axis } = state;
  const part = (event.target as HTMLElement).dataset.part as Part;
  if (!axis) return;
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  const own = chart.zoom!.navigator!.handles?.step;
  const step = own
    ? own / (axis.last - axis.first)
    : Math.max((end - start) / 100, 1 / axis.keys.length);
  const moves: Record<string, number> = {
    ArrowLeft: -step,
    ArrowDown: -step,
    ArrowRight: step,
    ArrowUp: step,
    PageDown: -10 * step,
    PageUp: 10 * step,
    Home: start - end,
    End: end - start,
  };
  const by = moves[event.key];
  if (by === undefined) return;
  event.preventDefault();
  const now = getSpan(chart, axis, chart.viewport);
  applyNext(chart, getMoved(chart, now, part, by));
}

/** Listens to the pointer and the keys of the navigator. */
export function applyHandlers(
  chart: LineChartHost,
  panel: HTMLElement,
  track: HTMLElement,
): void {
  track.addEventListener('pointerdown', (event) =>
    handleDown(chart, panel, track, event),
  );
  track.addEventListener('keydown', (event) => handleKey(chart, event));
}
