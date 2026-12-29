/** Fingers on the plot: `zoom.pinch` zooms and `pan.touchFingers` pans. */
import type { LineChartHost } from '../line-chart-host.js';
import { applyUserSpan } from './zoom-apply.js';
import { applyGestureRelease } from './zoom-events.js';
import { getSpan, getZoomState } from './zoom-state.js';
import type { Span } from './zoom-window.js';

interface Touch {
  points: Map<number, number>;
  /** What the fingers held when their number last changed. */
  from?: { span: Span; middle: number; apart: number } | undefined;
  stop?: AbortController | undefined;
  isMoved?: boolean;
}

const touches = new WeakMap<LineChartHost, Touch>();

function getOptions(chart: LineChartHost) {
  const { zoom } = chart;
  const isOn = !!zoom && zoom.enabled !== false;
  const pan = isOn && zoom.pan?.enabled !== false ? zoom.pan : undefined;
  return {
    isPinch: isOn && !!zoom.pinch && zoom.pinch.enabled !== false,
    fingers: pan?.touchFingers,
  };
}

/** The first two fingers: their middle as a share of the plot, and how far. */
function getFingers(chart: LineChartHost, points: Map<number, number>) {
  const svgEl = chart.renderRoot.querySelector('svg[part="svg"]')!;
  const box = svgEl.getBoundingClientRect();
  const k = box.width ? chart.chartWidth / box.width : 1;
  const { left, width } = chart.plotBox;
  const [a, b = a!] = [...points.values()].map(
    (x) => ((x - box.left) * k - left) / width,
  );
  return { middle: (a! + b) / 2, apart: Math.abs(b - a!), count: points.size };
}

/** Starts again from where the fingers are now. */
function applyOrigin(chart: LineChartHost, touch: Touch): void {
  const { axis } = getZoomState(chart);
  if (!axis || !touch.points.size) return void (touch.from = undefined);
  const { middle, apart } = getFingers(chart, touch.points);
  const span = getSpan(chart, axis, chart.viewport);
  touch.from = { span, middle, apart };
}

/** The window the fingers ask for. */
function applyFingers(chart: LineChartHost, touch: Touch): void {
  const { from } = touch;
  if (!from || !getZoomState(chart).axis) return;
  const now = getFingers(chart, touch.points);
  const { isPinch, fingers } = getOptions(chart);
  const isTwo = now.count > 1;
  if (!isTwo && fingers !== 1) return;
  const moved = now.middle - from.middle;
  // A small wobble of one finger is a tap.
  if (!isTwo && !touch.isMoved) {
    const px = Math.abs(moved) * chart.plotBox.width;
    if (px < (chart.zoom?.pan?.threshold ?? 5)) return;
  }
  touch.isMoved = true;
  chart.active = undefined;
  const [start, end] = from.span;
  const scale =
    isTwo && isPinch && from.apart > 0.01 && now.apart > 0.01
      ? from.apart / now.apart
      : 1;
  const width = (end - start) * scale;
  const held = start + from.middle * (end - start);
  const at = fingers ? now.middle : from.middle;
  const next: Span = [held - at * width, held - at * width + width];
  const source = scale === 1 && !isTwo ? 'pan' : 'pinch';
  applyUserSpan(chart, next, held, source);
}

function handleEnd(chart: LineChartHost, event: PointerEvent): void {
  const touch = touches.get(chart)!;
  if (!touch.points.delete(event.pointerId)) return;
  if (touch.points.size) return applyOrigin(chart, touch);
  touch.stop?.abort();
  touch.isMoved = false;
  getZoomState(chart).isGrabbed = false;
  applyGestureRelease(chart);
}

function handleDown(chart: LineChartHost, event: PointerEvent): void {
  const touch = touches.get(chart)!;
  const { isPinch, fingers } = getOptions(chart);
  if (event.pointerType !== 'touch' || (!isPinch && !fingers)) return;
  // A third finger changes nothing.
  if (touch.points.size > 1) return;
  if (!touch.points.size) {
    const stop = (touch.stop = new AbortController());
    const view = chart.ownerDocument.defaultView!;
    const { signal } = stop;
    view.addEventListener(
      'pointermove',
      (e) => {
        if (!touch.points.has(e.pointerId)) return;
        touch.points.set(e.pointerId, e.clientX);
        applyFingers(chart, touch);
      },
      { signal },
    );
    const end = (e: PointerEvent) => handleEnd(chart, e);
    view.addEventListener('pointerup', end, { signal });
    view.addEventListener('pointercancel', end, { signal });
  }
  touch.points.set(event.pointerId, event.clientX);
  getZoomState(chart).isGrabbed = true;
  applyOrigin(chart, touch);
}

/** Listens once, and lets the page keep the gestures the chart does not take. */
export function applyTouch(chart: LineChartHost): void {
  const svgEl =
    chart.renderRoot.querySelector<SVGSVGElement>('svg[part="svg"]');
  if (!svgEl) return;
  const { isPinch, fingers } = getOptions(chart);
  const isOn = isPinch || !!fingers;
  svgEl.style.touchAction = isOn ? (chart.zoom!.touchAction ?? 'pan-y') : '';
  if (!isOn || touches.has(chart)) return;
  touches.set(chart, { points: new Map() });
  chart.renderRoot.addEventListener(
    'pointerdown',
    (event) => {
      if ((event.target as Element).closest?.('svg[part="svg"]'))
        handleDown(chart, event as PointerEvent);
    },
    true,
  );
}
