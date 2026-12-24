/** The wheel, the keys, the reset button and what a zoom says aloud. */
import { css, type ReactiveControllerHost } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import { getClampedSpan, getShownRange, type Span } from './zoom-window.js';
import {
  applySpan,
  applyViewport,
  getResetSpan,
  getSpan,
  getSpanLimits,
  getZoomState,
  isOtherSpan,
} from './zoom-state.js';

const styles = css`
  .zoom-reset {
    position: absolute;
    top: 4px;
    right: 4px;
    z-index: 1;
    padding: 2px 8px;
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: 12px/1.4 var(--war-font-family, system-ui, sans-serif);
    cursor: pointer;
  }
  .zoom-reset:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
`;

/** True when the window differs from the one a reset restores. */
function isZoomed(chart: LineChartHost): boolean {
  const { axis } = getZoomState(chart);
  return (
    !!axis &&
    isOtherSpan(getSpan(chart, axis, chart.viewport), getResetSpan(chart, axis))
  );
}

/** Restores the reset target; reports only a real change. */
export function applyReset(chart: LineChartHost): void {
  const state = getZoomState(chart);
  if (!isZoomed(chart)) return;
  const isFull = chart.zoom?.resetTarget === 'full';
  const next = isFull ? { ...chart.viewport, x: undefined } : state.initial;
  applyViewport(chart, next, 'reset');
  chart.emit('zoom-reset', {});
  applyZoomAnnouncement(chart);
}

/** Says the window once it stops changing. */
export function applyZoomAnnouncement(chart: LineChartHost): void {
  const state = getZoomState(chart);
  clearTimeout(state.timer);
  state.timer = setTimeout(() => {
    const { axis, live } = state;
    if (!axis || !live) return;
    const span = getSpan(chart, axis, chart.viewport);
    const [first, last] = getShownRange(axis, span);
    const [from, to] = [axis.keys[first], axis.keys[last]];
    live.textContent =
      isOtherSpan(span, [0, 1]) && from !== undefined && to !== undefined
        ? chart.localize.message('lineChartZoomRange', { from, to })
        : chart.localize.message('lineChartFullRange');
  }, 500);
}

/** Zooms or pans for one wheel event; the page scrolls when nothing changes. */
function handleWheel(chart: LineChartHost, event: WheelEvent): void {
  const { axis } = getZoomState(chart);
  const { zoom } = chart;
  if (!axis || !zoom || zoom.enabled === false) return;
  if (zoom.wheel?.enabled === false) return;
  // Lines and pages, as pixels.
  const unit = [1, 100 / 3, 100][event.deltaMode] ?? 1;
  const [dx, dy] = [event.deltaX * unit, event.deltaY * unit];
  const box = getOrigin(event).closest('svg')!.getBoundingClientRect();
  const { left, width: pw } = chart.plotBox;
  const k = box.width ? chart.chartWidth / box.width : 1;
  const at = Math.max(
    0,
    Math.min(1, ((event.clientX - box.left) * k - left) / pw),
  );
  const [from, to] = getSpan(chart, axis, chart.viewport);
  const width = to - from;
  let next: Span;
  let anchor = 0.5;
  if (Math.abs(dx) > Math.abs(dy) && !event.ctrlKey) {
    const move = (dx / pw) * width;
    next = [from + move, to + move];
    anchor = (next[0] + next[1]) / 2;
  } else {
    const speed = Math.max(0, Math.min(0.9, zoom.wheel?.speed ?? 0.15));
    const notches = Math.max(-3, Math.min(3, dy / 100));
    const wide = width * (1 - speed) ** -notches;
    const share = zoom.anchor === 'center' ? 0.5 : at;
    anchor = from + share * width;
    next = [anchor - share * wide, anchor + (1 - share) * wide];
  }
  const span = getClampedSpan(
    next,
    getSpanLimits(chart, axis, chart.viewport),
    anchor,
  );
  if (!applySpan(chart, span, 'wheel')) return;
  event.preventDefault();
  chart.active = undefined;
  applyZoomAnnouncement(chart);
}

/** `0` and Escape reset; other keys reach the chart. */
function handleZoomKey(chart: LineChartHost, event: KeyboardEvent): void {
  if (event.key !== '0' && event.key !== 'Escape') return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { zoom } = chart;
  if (!chart.keyboard || !zoom || zoom.enabled === false) return;
  if (!isZoomed(chart)) return;
  event.preventDefault();
  event.stopPropagation();
  applyReset(chart);
}

/** The element an event started on, seen from inside or outside the chart. */
const getOrigin = (event: Event) => event.composedPath()[0] as Element;

/** Listens once; only events of the drawing count. */
function applyListeners(chart: LineChartHost): void {
  const root = chart.renderRoot as ShadowRoot;
  const on = <E extends Event>(
    type: string,
    handle: (chart: LineChartHost, event: E) => void,
  ) =>
    // Chromium takes no wheel listener on a shadow root into account: the
    // page would scroll as the chart zooms. The host element counts.
    (type === 'wheel'
      ? (chart as unknown as HTMLElement)
      : root
    ).addEventListener(
      type,
      (event) => {
        if (getOrigin(event).closest?.('svg[part="svg"]'))
          handle(chart, event as E);
      },
      { capture: true, passive: false },
    );
  on('wheel', handleWheel);
  on('keydown', handleZoomKey);
  on<MouseEvent>('dblclick', (host, event) => {
    const { zoom } = host;
    if (!zoom || zoom.enabled === false || zoom.resetOnDoubleClick === false)
      return;
    // A double click on a point that can be selected belongs to the point.
    const isPoint = getOrigin(event).closest('.marker');
    if (!(isPoint && host.markers?.selection)) applyReset(host);
  });
}

/** The styles, listeners, button and live region a zoom needs. */
export function applyControls(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const root = chart.renderRoot as ShadowRoot;
  const sheet = styles.styleSheet;
  if (sheet && !root.adoptedStyleSheets.includes(sheet))
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  if (!state.isBound) {
    state.isBound = true;
    applyListeners(chart);
    // Nothing is said once the chart is gone.
    (chart as unknown as ReactiveControllerHost).addController({
      hostDisconnected: () => clearTimeout(state.timer),
    });
  }
  if (!state.live) {
    const live = document.createElement('div');
    live.className = 'sr-only zoom-live';
    live.setAttribute('aria-live', 'polite');
    state.live = live;
  }
  if (!state.live.isConnected) root.append(state.live);
  applyResetButton(chart);
}

/** Shows the button while the window differs, and while it keeps the focus. */
function applyResetButton(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const { zoom } = chart;
  const isOffered =
    !!zoom && zoom.enabled !== false && zoom.resetButton !== false;
  let { button } = state;
  if (!button) {
    button = state.button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom-reset';
    button.addEventListener('click', () => applyReset(chart));
    button.addEventListener('blur', () => applyResetButton(chart));
  }
  const text = chart.localize.message('lineChartResetZoom');
  if (button.textContent !== text) button.textContent = text;
  const hasFocus =
    chart.renderRoot instanceof ShadowRoot &&
    chart.renderRoot.activeElement === button;
  button.hidden = !isOffered || !(isZoomed(chart) || hasFocus);
  const frame = chart.renderRoot.querySelector('.frame');
  if (frame && button.parentNode !== frame) frame.append(button);
}
