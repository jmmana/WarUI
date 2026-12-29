/** `zoom.navigator`: the whole x axis under the plot, with the window on it. */
import { css } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import { applyHandlers } from './zoom-handles.js';
import { getPanel } from './zoom-panel.js';
import { getSpan, getSpanLimits, getZoomState } from './zoom-state.js';
import { getAxisZone,
  getShownRange, type Span, type ZoomAxis } from './zoom-window.js';

const styles = css`
  .zoom-nav {
    margin-block: 4px;
  }
  .zoom-nav-track {
    position: relative;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    box-sizing: border-box;
    touch-action: none;
    cursor: pointer;
  }
  .zoom-nav-track svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .zoom-nav-track path {
    fill: none;
    stroke: var(--war-color-primary);
    vector-effect: non-scaling-stroke;
  }
  .zoom-nav-mask,
  .zoom-nav-window,
  .zoom-nav-handle {
    position: absolute;
    top: 0;
    bottom: 0;
  }
  .zoom-nav-mask {
    background: var(--war-color-on-surface);
    opacity: 0.15;
  }
  .zoom-nav-window {
    min-width: 4px;
    border: 1px solid var(--war-color-primary);
    box-sizing: border-box;
    cursor: grab;
  }
  .zoom-nav-handle {
    width: 24px;
    cursor: ew-resize;
  }
  .zoom-nav-handle[data-part='from'] {
    transform: translateX(-100%);
  }
  .zoom-nav-handle::before {
    content: '';
    position: absolute;
    inset-block: 20%;
    width: 6px;
    background: var(--war-color-primary);
    border: 1px solid var(--war-color-surface);
    right: 0;
  }
  .zoom-nav-handle[data-part='to']::before {
    right: auto;
    left: 0;
  }
  .zoom-nav-handle[data-shape='circle']::before {
    inset-block: calc(50% - 7px);
    width: 14px;
    border-radius: 50%;
  }
  .zoom-nav [tabindex]:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
  .zoom-nav-summary {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const drawn = new WeakMap<Element, string>();
const cache = new WeakMap<Element, unknown>();

/** The lowest and highest value of each pixel column, as one path. */
export function getOverviewPath(
  values: ArrayLike<{ value?: number | null } | undefined>,
  getPos: (index: number) => number,
  width: number,
  height: number,
): string {
  const low = new Float64Array(width).fill(Infinity);
  const high = new Float64Array(width).fill(-Infinity);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i]?.value;
    if (v === null || v === undefined || !Number.isFinite(v)) continue;
    const at = Math.round(getPos(i) * (width - 1));
    if (at < 0 || at >= width) continue;
    if (v < low[at]!) low[at] = v;
    if (v > high[at]!) high[at] = v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const y = (v: number) =>
    (2 + (1 - (v - min) / (max - min || 1)) * (height - 4)).toFixed(1);
  let path = '';
  for (let at = 0; at < width; at++) {
    if (low[at] === Infinity) continue;
    path += `${path ? 'L' : 'M'}${at} ${y(high[at]!)}`;
    if (low[at] !== high[at]) path += `L${at} ${y(low[at]!)}`;
  }
  return path;
}

/** The text of one end of a window. */
function getEndText(
  chart: LineChartHost,
  axis: ZoomAxis,
  span: Span,
  side: 0 | 1,
): string {
  if (!axis.isTime) return axis.keys[getShownRange(axis, span)[side]] ?? '';
  const at = axis.first + span[side] * (axis.last - axis.first);
  const zone = getAxisZone(chart, axis);
  return new Date(at).toLocaleDateString(chart.locale || undefined, {
    timeZone: zone === 'local' ? undefined : zone,
    dateStyle: 'medium',
  });
}

/** Says what each slider of the navigator holds. */
function applySliders(
  chart: LineChartHost,
  panel: HTMLElement,
  axis: ZoomAxis,
  span: Span,
  ends: readonly [string, string],
): void {
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  const value = (share: number) =>
    String(
      Math.round(
        (axis.first + share * (axis.last - axis.first)) * 100,
      ) / 100,
    );
  for (const [part, side, key] of [
    ['from', 0, 'lineChartRangeStart'],
    ['move', 0, 'lineChartVisibleRange'],
    ['to', 1, 'lineChartRangeEnd'],
  ] as const) {
    const el = panel.querySelector(`[data-part="${part}"]`);
    if (!el) continue;
    el.setAttribute('aria-label', chart.localize.message(key));
    el.setAttribute('aria-valuemin', value(start));
    el.setAttribute('aria-valuemax', value(end));
    el.setAttribute('aria-valuenow', value(span[side]));
    el.setAttribute(
      'aria-valuetext',
      part === 'move' ? `${ends[0]} – ${ends[1]}` : ends[side],
    );
  }
}

/** Puts the window, the masks and the sliders where `span` is. */
export function applyWindow(
  chart: LineChartHost,
  panel: HTMLElement,
  span: Span,
): void {
  const { axis } = getZoomState(chart);
  if (!axis) return;
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  const percent = (share: number) => ((share - start) / (end - start)) * 100;
  const [left, right] = [percent(span[0]), percent(span[1])];
  const all = (part: string) =>
    panel.querySelector<HTMLElement>(`[data-part="${part}"]`);
  const place = (part: string, from: number, width?: number) => {
    const el = all(part);
    if (!el) return;
    el.style.left = `${from}%`;
    if (width !== undefined) el.style.width = `${width}%`;
  };
  place('before', 0, left);
  place('after', right, 100 - right);
  place('move', left, right - left);
  place('from', left);
  place('to', right);
  const ends = [0, 1].map((side) =>
    getEndText(chart, axis, span, side as 0 | 1),
  ) as [string, string];
  applySliders(chart, panel, axis, span, ends);
  const share = new Intl.NumberFormat(chart.locale || undefined, {
    style: 'percent',
  }).format((span[1] - span[0]) / (end - start));
  panel.querySelector('.zoom-nav-summary')!.textContent =
    chart.localize.message('lineChartNavigatorSummary', {
      share,
      from: ends[0],
      to: ends[1],
    });
}

function createNavigator(chart: LineChartHost): HTMLElement {
  const options = chart.zoom!.navigator!;
  const panel = document.createElement('div');
  panel.className = 'zoom-nav';
  panel.setAttribute('role', 'group');
  const summary = document.createElement('span');
  summary.className = 'zoom-nav-summary';
  summary.id = `${chart.uid}-nav-summary`;
  panel.setAttribute('aria-describedby', summary.id);
  const track = document.createElement('div');
  track.className = 'zoom-nav-track';
  track.dir = 'ltr';
  const height = Math.min(120, Math.max(40, options.height ?? 60));
  track.style.height = `${height}px`;
  const ns = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(ns, 'svg');
  svgEl.setAttribute('preserveAspectRatio', 'none');
  svgEl.setAttribute('aria-hidden', 'true');
  svgEl.append(document.createElementNS(ns, 'path'));
  track.append(svgEl);
  const hasHandles = options.handles?.enabled !== false;
  const parts = ['before', 'after', 'move'];
  for (const part of hasHandles ? [...parts, 'from', 'to'] : parts) {
    const el = document.createElement('div');
    el.dataset.part = part;
    const isMask = part === 'before' || part === 'after';
    const name = isMask ? 'mask' : part === 'move' ? 'window' : 'handle';
    el.className = `zoom-nav-${name}`;
    el.setAttribute('part', `navigator-${name}`);
    if (isMask) {
      el.style.background = options.maskStyle?.fill ?? '';
      el.style.opacity = String(options.maskStyle?.opacity ?? '');
    } else {
      el.tabIndex = 0;
      el.setAttribute('role', 'slider');
      if (part !== 'move')
        el.dataset.shape = options.handles?.style ?? 'bar';
    }
    track.append(el);
  }
  panel.append(track, summary);
  applyHandlers(chart, panel, track);
  return panel;
}

/** Draws the overview when its data or size changed, and places the window. */
export function applyNavigator(chart: LineChartHost): void {
  const options = chart.zoom?.navigator;
  const panel = getPanel(
    chart,
    'navigator',
    options,
    'bottom',
    styles,
    () => createNavigator(chart),
  );
  const { axis } = getZoomState(chart);
  if (!panel || !axis) return;
  panel.setAttribute(
    'aria-label',
    chart.localize.message('lineChartNavigator'),
  );
  const track = panel.querySelector<HTMLElement>('.zoom-nav-track')!;
  const { left, width: plot } = chart.plotBox;
  track.style.marginLeft = `${left}px`;
  track.style.width = `${plot}px`;
  const series =
    chart.resolved.series.find((s) => s.id === options!.series) ??
    chart.resolved.series[0];
  const [start, end] = getSpanLimits(chart, axis, chart.viewport).bounds;
  const width = Math.max(2, Math.min(1000, Math.round(plot)));
  const height = parseFloat(track.style.height);
  const key = `${series?.id} ${series?.points.length} ${start} ${end} ${width}`;
  const svgEl = track.querySelector('svg')!;
  const points = series?.points;
  if (points && (drawn.get(svgEl) !== key || points !== cache.get(svgEl))) {
    drawn.set(svgEl, key);
    cache.set(svgEl, points);
    svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const getPos = (i: number) => (axis.getShare(i) - start) / (end - start);
    svgEl.firstElementChild!.setAttribute(
      'd',
      getOverviewPath(points, getPos, width, height),
    );
  }
  applyWindow(chart, panel, getSpan(chart, axis, chart.viewport));
}
