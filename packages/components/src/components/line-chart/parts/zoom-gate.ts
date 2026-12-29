/** When the wheel may zoom: a modifier, a click or the focus, and its hint. */
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartWheel } from '../line-chart-zoom-types.js';
import { getZoomState } from './zoom-state.js';

const HINT_MS = 1500;
/** The hint stays away this long after it left. */
const REST_MS = 5000;

const keys = {
  modifier: 'lineChartWheelHint',
  'after-click': 'lineChartWheelHintClick',
  'after-focus': 'lineChartWheelHintFocus',
} as const;

/** How the wheel is let in; `always` unless the app says otherwise. */
export function getActivation(
  wheel: WarLineChartWheel | undefined,
): NonNullable<WarLineChartWheel['activation']> {
  return wheel?.activation ?? (wheel?.requireModifier ? 'modifier' : 'always');
}

/** False without a measured drawing, so a wheel there still counts. */
function isOffPlot(chart: LineChartHost, event: WheelEvent): boolean {
  const svg = (event.composedPath()[0] as Element).closest('svg')!;
  const box = svg.getBoundingClientRect();
  if (!box.width) return false;
  const k = chart.chartWidth / box.width;
  const x = (event.clientX - box.left) * k;
  const y = (event.clientY - box.top) * k;
  const { left, top, width, height } = chart.plotBox;
  // With `axisHoverMode` a wheel over an axis zooms it, so it counts too.
  return x < left || x > left + width || y > top + height
    ? !chart.zoom?.axisHoverMode
    : y < top;
}

/**
 * True when this wheel may zoom. A wheel that may not is left to the page and
 * brings the hint. Ctrl and Cmd also stand for a trackpad pinch.
 */
export function isWheelOpen(chart: LineChartHost, event: WheelEvent): boolean {
  const wheel = chart.zoom?.wheel;
  const mode = getActivation(wheel);
  if (mode === 'always') return true;
  if (isOffPlot(chart, event)) return false;
  const hasModifier = event.ctrlKey || event.metaKey;
  const root = chart.renderRoot as ShadowRoot;
  const isOpen =
    mode === 'modifier'
      ? hasModifier
      : mode === 'after-click'
        ? !!getZoomState(chart).isWheelClicked
        : !!root.activeElement;
  if (!isOpen) {
    if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) renderHint(chart, mode);
    return false;
  }
  // The browser would zoom the page, also where the chart is at a limit.
  if (hasModifier) event.preventDefault();
  return true;
}

/** Shows why the wheel did not zoom, now and then. */
function renderHint(chart: LineChartHost, mode: keyof typeof keys): void {
  const state = getZoomState(chart);
  const { hint } = state;
  const wheel = chart.zoom?.wheel;
  if (!hint || wheel?.hint === false) return;
  if (Date.now() < (state.hintAfter ?? 0)) return;
  state.hintAfter = Date.now() + HINT_MS + REST_MS;
  hint.textContent = wheel?.hintText ?? chart.localize.message(keys[mode]);
  clearTimeout(state.hintTimer);
  state.hintTimer = setTimeout(() => (hint.textContent = ''), HINT_MS);
}

/** The status region of the hint, there before it has anything to say. */
export function applyWheelHint(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const wheel = chart.zoom?.wheel;
  const frame = chart.renderRoot.querySelector('.frame');
  if (getActivation(wheel) === 'always' || wheel?.hint === false) {
    state.hint?.remove();
    return;
  }
  if (!state.hint) {
    const hint = document.createElement('div');
    hint.className = 'zoom-hint';
    hint.setAttribute('part', 'zoom-hint');
    hint.setAttribute('role', 'status');
    state.hint = hint;
  }
  if (frame && state.hint.parentNode !== frame) frame.append(state.hint);
}

/** A click lets the wheel in until the pointer leaves the chart. */
export function applyWheelClick(chart: LineChartHost): void {
  const state = getZoomState(chart);
  chart.renderRoot.addEventListener(
    'pointerdown',
    (event) => {
      if (!(event.target as Element).closest?.('svg[part="svg"]')) return;
      state.isWheelClicked = true;
      if (state.hint) state.hint.textContent = '';
    },
    true,
  );
  (chart as unknown as HTMLElement).addEventListener('pointerleave', () => {
    state.isWheelClicked = false;
  });
}
