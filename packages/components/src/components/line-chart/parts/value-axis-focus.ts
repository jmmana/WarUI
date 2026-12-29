/** The axes as tab stops: their ticks read by keyboard and shown in text. */
import { html, nothing, svg } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import { isAxisOnRight } from './value-axis-sides.js';
import {
  getSpokenAxes,
  type AxisId,
  type SpokenAxis,
} from './value-axis-summary.js';

/** The focused axis of each chart, its tick (-1 is the summary) and what was drawn. */
const states = new WeakMap<
  object,
  { id?: AxisId; index: number; axes: SpokenAxis[] }
>();

function getFocusState(chart: LineChartHost) {
  let state = states.get(chart);
  if (!state) states.set(chart, (state = { index: -1, axes: [] }));
  return state;
}

/** The tick a key moves to, or undefined for a key the axis leaves alone. */
function getNextTick(key: string, index: number, count: number) {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowRight' || key === 'ArrowUp')
    return Math.min(index + 1, count - 1);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return Math.max(index - 1, 0);
  return undefined;
}

/** Reads the ticks of the focused axis; Escape gives the focus back to the chart. */
function handleAxisKey(
  chart: LineChartHost,
  axis: SpokenAxis,
  event: KeyboardEvent,
): void {
  // The keys of the chart move between points; here they move between ticks.
  event.stopPropagation();
  if (event.key === 'Escape') {
    event.preventDefault();
    chart.shadowRoot?.querySelector<SVGElement>('svg[part="svg"]')?.focus();
    return;
  }
  const state = getFocusState(chart);
  const next = getNextTick(event.key, state.index, axis.ticks.length);
  if (next === undefined) return;
  event.preventDefault();
  state.index = next;
  chart.requestUpdate();
}

/** Takes or leaves the focus of one axis. */
function handleAxisFocus(chart: LineChartHost, id: AxisId | undefined): void {
  Object.assign(getFocusState(chart), { id, index: -1 });
  chart.requestUpdate();
}

/** The area of an axis; two value axes on one side share it. */
function getAxisArea(scene: LineScene, id: AxisId) {
  const { chart, left, top, pw, ph, width, height, domain2 } = scene;
  if (id === 'x') {
    const isTop = chart.xAxis?.position === 'top';
    const y = isTop ? 0 : top + ph;
    return { x: left, y, width: pw, height: isTop ? top : height - y };
  }
  const isRight = isAxisOnRight(chart, id);
  const room = isRight ? width - left - pw : left;
  const isShared =
    Boolean(domain2) &&
    isRight === isAxisOnRight(chart, id === 'y' ? 'y2' : 'y');
  const share = isShared ? room / 2 : room;
  const inner = isShared && id === 'y';
  const x = isRight
    ? left + pw + (isShared && !inner ? share : 0)
    : inner
      ? room - share
      : 0;
  return { x, y: top, width: share, height: ph };
}

/** A tab stop over each focusable axis, in reading order. */
export function renderAxisFocus(scene: LineScene) {
  const { chart } = scene;
  if (![chart.xAxis, chart.yAxis, chart.y2Axis].some((a) => a?.focusable))
    return nothing;
  const state = getFocusState(chart);
  state.axes = getSpokenAxes(scene);
  return state.axes
    .filter((axis) => axis.options.focusable)
    .map((axis) => {
      const area = getAxisArea(scene, axis.id);
      return svg`<rect class="axis-focus" data-axis-focus=${axis.id} x=${area.x} y=${area.y}
        width=${Math.max(area.width, 0)} height=${Math.max(area.height, 0)} tabindex="0" role="application"
        aria-label=${axis.name}
        @focus=${() => handleAxisFocus(chart, axis.id)}
        @blur=${() => handleAxisFocus(chart, undefined)}
        @keydown=${(event: KeyboardEvent) => handleAxisKey(chart, axis, event)}></rect>`;
    });
}

/** What is said of the focused axis, shown to everyone. */
export function renderAxisPanel(chart: LineChartHost) {
  if (![chart.xAxis, chart.yAxis, chart.y2Axis].some((a) => a?.focusable))
    return nothing;
  const { id, index, axes } = getFocusState(chart);
  const axis = axes.find((a) => a.id === id);
  const tick = axis?.ticks[index];
  const unit = axis?.options.unit ? ` ${axis.options.unit}` : '';
  const text = axis
    ? tick === undefined
      ? axis.summary
      : `${tick}${unit}`
    : '';
  return html`<div class="axis-panel" role="status" aria-live="polite">
    ${text}
  </div>`;
}
