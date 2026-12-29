/** `zoom` and `viewport`: draws the window of the x axis the chart shows. */
import type { registerMessages } from '../../../base/messages.js';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { lineParts } from '../line-chart-parts.js';
import type { LineScene } from '../line-chart-scene.js';
import { setZoomMessages } from '../line-chart-zoom-messages.js';
import {
  applyWaitingCalls,
  applyZoomCall,
} from './zoom-api.js';
import { createCategoryScale } from './zoom-axis.js';
import { applyGestureEnd } from './zoom-events.js';
import { applyControls } from './zoom-controls.js';
import { applyRescale } from './zoom-rescale.js';
import {
  applySpan,
  getSpan,
  getSpanLimits,
  getViewSpan,
  getZoomState,
  hasZoomState,
  isSameViewport,
  isOtherSpan,
} from './zoom-state.js';
import {
  createZoomAxis,
  getClampedSpan,
  getFirstIndexFrom,
  getShownRange,
  type Span,
  type ZoomAxis,
} from './zoom-window.js';

export { applyZoomCall };

/** Moves the window so that a point picked with the keys stays in it. */
function applyFollow(chart: LineChartHost, axis: ZoomAxis): void {
  const state = getZoomState(chart);
  const { active } = chart;
  if (active === state.active) return;
  state.active = active;
  if (active === undefined || active >= axis.keys.length) return;
  const [from, to] = getSpan(chart, axis, chart.viewport);
  const share = axis.getShare(active);
  const move = Math.min(0, share - from) || Math.max(0, share - to);
  if (!move) return;
  const next: Span = [from + move, to + move];
  const limits = getSpanLimits(chart, axis, chart.viewport);
  // After this render, so that the change gets one of its own.
  queueMicrotask(() =>
    applySpan(
      chart,
      getClampedSpan(next, limits, (next[0] + next[1]) / 2),
      'keyboard',
    ),
  );
}

/**
 * A line without fills drops the points outside the window but for their
 * neighbours, leaving holes so that every point keeps its position. Others thin
 * with as many more buckets as they are zoomed, so that the window holds the
 * detail `decimation` asks for.
 */
function getWindowSeries(
  s: ResolvedSeries,
  [first, last]: Span,
  isPlain: boolean,
): ResolvedSeries {
  const n = s.points.length;
  let from = Math.max(0, first - 1);
  let to = Math.min(n - 1, last + 1);
  const zoomed = n / Math.max(1, to - from + 1);
  const decimate = s.decimate && Math.ceil(s.decimate * zoomed);
  if (!isPlain) return { ...s, decimate };
  // A gap drawn across needs the values on its far sides.
  if (s.missing === 'connect') {
    while (from > 0 && s.points[from]?.value == null) from--;
    while (to < n - 1 && s.points[to]?.value == null) to++;
  }
  const points = s.points.map((p, i) => (i < from || i > to ? undefined : p));
  return { ...s, decimate, points };
}

/** Cuts the series and fills at the sides of the plot, on the canvas too. */
function applyClip(chart: LineChartHost, isZoomedIn: boolean): void {
  const svgEl = chart.renderRoot.querySelector('svg[part="svg"]');
  if (!svgEl) return;
  const id = `${chart.uid}-zoom`;
  let clip = svgEl.querySelector(`[id="${id}"]`);
  if (isZoomedIn) {
    const { left, width } = chart.plotBox;
    if (!clip) {
      const make = (name: string) =>
        document.createElementNS('http://www.w3.org/2000/svg', name);
      clip = make('clipPath');
      clip.id = id;
      clip.append(make('rect'));
      svgEl.append(clip);
    }
    const box = clip.firstElementChild!;
    // Room for the marker on the first and last position.
    box.setAttribute('x', String(left - 6));
    box.setAttribute('width', String(width + 12));
    box.setAttribute('y', '-10000');
    box.setAttribute('height', '20000');
    for (const mark of chart.markPos)
      if (mark.x < left - 6 || mark.x > left + width + 6) mark.visible = false;
  }
  for (const el of svgEl.querySelectorAll('g.series, g.fill-group'))
    if (isZoomedIn) el.setAttribute('clip-path', `url(#${id})`);
    else el.removeAttribute('clip-path');
  if (chart.renderRoot.querySelector('.marker-canvas'))
    lineParts.canvas?.renderMarkerCanvas(chart);
}

/** Places the scene so that the window fills the plot. */
function applyZoomedScene(
  chart: LineChartHost,
  scene: LineScene,
  axis: ZoomAxis,
  span: Span,
): void {
  const { left, pw, xAt: base } = scene;
  const [from, to] = span;
  const k = 1 / (to - from);
  const xAt = (index: number) => left + (base(index) - left - from * pw) * k;
  const shown = getShownRange(axis, span);
  scene.xAt = xAt;
  scene.time = scene.time
    ? lineParts.time!.createTimeScale(chart, left, pw, span)
    : createCategoryScale(xAt, ...shown);
  scene.painted = scene.painted.map((s) =>
    getWindowSeries(
      s,
      shown,
      !s.area && !s.bands.length && !scene.tops.has(s.id),
    ),
  );
}

/** Changes the scene of one render to show the window of `viewport`. */
export function applyView(
  chart: LineChartHost,
  scene: LineScene,
  register: typeof registerMessages,
): void {
  // A chart without a zoom is left alone, and the server draws no controls.
  const isUsed = chart.zoom || chart.viewport || hasZoomState(chart);
  if (!isUsed || !chart.renderRoot?.querySelector) return;
  setZoomMessages(chart, register);
  const state = getZoomState(chart);
  if (!state.isDefaulted) {
    state.isDefaulted = true;
    chart.viewport ??= chart.zoom?.defaultViewport;
  }
  // By value: an app may hand back a copy or a proxy of what it was given.
  // What a controlled chart asked for is not a window of the app's own.
  if (
    !isSameViewport(chart.viewport, state.seen) &&
    !(state.asked && isSameViewport(chart.viewport, state.asked))
  ) {
    state.initial = chart.viewport;
    // A window set by the app cuts off a gesture of the user.
    queueMicrotask(() => applyGestureEnd(chart));
  }
  state.seen = chart.viewport;
  const n = scene.cats.length;
  // Categories down the side are not zoomed.
  if (n < 2 || chart.orientation === 'horizontal') {
    state.axis = undefined;
    return;
  }
  const axis = (state.axis = createZoomAxis(chart, scene));
  const span = getViewSpan(chart, axis);
  const isZoomedIn = isOtherSpan(span, [0, 1]);
  applyFollow(chart, axis);
  const { painted, tops } = scene;
  queueMicrotask(() => applyRescale(chart, axis, span, painted, tops));
  // The button and the clip follow what this render writes.
  queueMicrotask(() => {
    applyControls(chart);
    applyClip(chart, isZoomedIn);
    applyWaitingCalls(chart);
  });
  // The whole axis is drawn exactly as without a zoom.
  if (isZoomedIn) applyZoomedScene(chart, scene, axis, span);
}

/** The category nearest to a position in the plot; undefined without a zoom. */
export function getNearestIndex(
  chart: LineChartHost,
  x: number,
): number | undefined {
  const { axis } = getZoomState(chart);
  if (!axis) return undefined;
  const span = getViewSpan(chart, axis);
  if (!isOtherSpan(span, [0, 1])) return undefined;
  const at = span[0] + (x / chart.plotBox.width) * (span[1] - span[0]);
  const [first, last] = getShownRange(axis, span);
  const after = Math.max(first, Math.min(last, getFirstIndexFrom(axis, at)));
  const before = Math.max(first, after - 1);
  return Math.abs(axis.getShare(before) - at) <
    Math.abs(axis.getShare(after) - at)
    ? before
    : after;
}
