/** `zoom.toolbar`: zoom in, zoom out, drag mode and reset, as one tab stop. */
import { css } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartToolbarItem } from '../line-chart-zoom-types.js';
import { applyReset, applyUserSpan, isZoomed } from './zoom-apply.js';
import { applyDragAffordance } from './zoom-drag.js';
import { getSpan, getSpanLimits, getZoomState } from './zoom-state.js';
import { applySheet } from './zoom-sheet.js';

const styles = css`
  .zoom-toolbar {
    position: absolute;
    z-index: 2;
    display: flex;
    gap: 2px;
  }
  .zoom-toolbar button {
    min-width: 26px;
    min-height: 26px;
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: 14px/1 var(--war-font-family, system-ui, sans-serif);
    cursor: pointer;
  }
  .zoom-toolbar button[aria-pressed='true'] {
    border: 2px solid var(--war-color-primary);
  }
  .zoom-toolbar button[aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
  .zoom-toolbar button:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
  .zoom-toolbar button[hidden] {
    display: none;
  }
`;

const ITEMS = {
  zoomIn: ['+', 'lineChartZoomIn'],
  zoomOut: ['−', 'lineChartZoomOut'],
  mode: ['▭', 'lineChartBoxMode'],
  reset: ['⟲', 'lineChartResetZoom'],
} as const;

const isOn = (chart: LineChartHost): boolean => {
  const { zoom } = chart;
  return (
    !!zoom?.toolbar &&
    zoom.toolbar.enabled !== false &&
    zoom.enabled !== false
  );
};

/** True when the toolbar already offers the reset. */
export const hasToolbarReset = (chart: LineChartHost): boolean =>
  isOn(chart) && (chart.zoom!.toolbar!.items?.includes('reset') ?? true);

function handlePress(chart: LineChartHost, item: WarLineChartToolbarItem) {
  const state = getZoomState(chart);
  if (!state.axis) return;
  if (item === 'reset') return applyReset(chart);
  if (item === 'mode') {
    const now = state.dragMode ?? chart.zoom?.dragMode ?? 'pan';
    state.dragMode = now === 'box' ? 'pan' : 'box';
    applyDragAffordance(chart);
    return applyToolbar(chart);
  }
  const [from, to] = getSpan(chart, state.axis, chart.viewport);
  const step = 1 - (chart.zoom?.keyboard?.zoomStep ?? 0.25);
  const half = ((to - from) * (item === 'zoomIn' ? step : 1 / step)) / 2;
  const middle = (from + to) / 2;
  applyUserSpan(chart, [middle - half, middle + half], middle, 'api');
}

/** Arrows, Home and End move between the buttons; Escape shuts the menu. */
function handleKey(chart: LineChartHost, event: KeyboardEvent): void {
  const bar = event.currentTarget as HTMLElement;
  const buttons = [...bar.querySelectorAll('button')].filter((b) => !b.hidden);
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const isRtl = getComputedStyle(bar).direction === 'rtl';
  const step = { ArrowRight: isRtl ? -1 : 1, ArrowLeft: isRtl ? 1 : -1 };
  let next: number | undefined;
  if (event.key in step)
    next = at + step[event.key as keyof typeof step] + buttons.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = buttons.length - 1;
  else if (event.key === 'Escape' && bar.dataset.open) {
    delete bar.dataset.open;
    applyToolbar(chart);
    bar.querySelector<HTMLElement>('[data-item="more"]')!.focus();
  } else return;
  event.preventDefault();
  if (next === undefined) return;
  const button = buttons[next % buttons.length]!;
  for (const other of buttons) other.tabIndex = other === button ? 0 : -1;
  button.focus();
}

function createButton(item: string, run: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.item = item;
  button.tabIndex = -1;
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') !== 'true') run();
  });
  return button;
}

function createToolbar(chart: LineChartHost): HTMLElement {
  const bar = document.createElement('div');
  bar.className = 'zoom-toolbar';
  bar.setAttribute('role', 'toolbar');
  bar.addEventListener('keydown', (event) => handleKey(chart, event));
  const more = createButton('more', () => {
    if (bar.dataset.open) delete bar.dataset.open;
    else bar.dataset.open = 'true';
    applyToolbar(chart);
  });
  more.textContent = '⋯';
  bar.append(more);
  const { items = ['zoomIn', 'zoomOut', 'mode', 'reset'], renderItem } =
    chart.zoom!.toolbar!;
  for (const item of items) {
    const button = createButton(item, () => handlePress(chart, item));
    button.append(renderItem?.(item) ?? ITEMS[item][0]);
    bar.append(button);
  }
  return bar;
}

/** Which buttons can act now. */
function applyStates(chart: LineChartHost, bar: HTMLElement): void {
  const state = getZoomState(chart);
  if (!state.axis) return;
  const [from, to] = getSpan(chart, state.axis, chart.viewport);
  const { min, max, bounds } = getSpanLimits(chart, state.axis, chart.viewport);
  const room = bounds[1] - bounds[0];
  const off = {
    zoomIn: to - from <= Math.min(min, max, room) + 1e-9,
    zoomOut: to - from >= Math.min(room, max) - 1e-9,
    reset: !isZoomed(chart),
    mode: false,
  };
  const isBox = (state.dragMode ?? chart.zoom?.dragMode) === 'box';
  const isSmall = chart.chartWidth < 360;
  for (const button of bar.querySelectorAll('button')) {
    const item = button.dataset.item as WarLineChartToolbarItem | 'more';
    const name = chart.localize.message(
      item === 'more' ? 'lineChartMore' : ITEMS[item][1],
    );
    button.setAttribute('aria-label', name);
    button.title = name;
    if (item === 'more') {
      button.hidden = !isSmall;
      button.setAttribute('aria-expanded', String(!!bar.dataset.open));
      continue;
    }
    button.hidden = isSmall && !bar.dataset.open;
    button.setAttribute('aria-disabled', String(off[item]));
    if (item === 'mode') button.setAttribute('aria-pressed', String(isBox));
  }
}

function applyPlace(chart: LineChartHost, bar: HTMLElement): void {
  const position = chart.zoom!.toolbar!.position ?? 'top-right';
  const { top, height } = chart.plotBox as { top: number; height: number };
  bar.style.left = position === 'top-left' ? '4px' : '';
  bar.style.right = position === 'top-left' ? '' : '4px';
  bar.style.top =
    position === 'bottom-right' ? `${top + height - 30}px` : '4px';
}

/** Builds the toolbar when its options change and keeps its buttons current. */
export function applyToolbar(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const key = isOn(chart) ? chart.zoom!.toolbar : undefined;
  if (state.toolbarKey !== key) {
    state.toolbar?.remove();
    state.toolbar = key ? createToolbar(chart) : undefined;
    state.toolbarKey = key;
  }
  const bar = state.toolbar;
  if (!bar) return;
  applySheet(chart, styles);
  bar.setAttribute('aria-label', chart.localize.message('lineChartToolbar'));
  const frame = chart.renderRoot.querySelector('.frame');
  if (frame && bar.parentNode !== frame) frame.append(bar);
  applyStates(chart, bar);
  applyPlace(chart, bar);
  // One button is in the tab order.
  const shown = [...bar.querySelectorAll('button')].filter((b) => !b.hidden);
  if (!shown.some((b) => b.tabIndex === 0) && shown[0]) shown[0].tabIndex = 0;
}
