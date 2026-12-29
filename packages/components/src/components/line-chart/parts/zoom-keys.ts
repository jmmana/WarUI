/** The keys of a zoom and the description of them on the plot. */
import { setDescribedBy } from '../../../base/set-described-by.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartZoomAction } from '../line-chart-zoom-types.js';
import { applyReset, applyUserSpan, isZoomed } from './zoom-apply.js';
import { getSpan, getZoomState } from './zoom-state.js';
import type { Span } from './zoom-window.js';
import { applyYZoom, isZoomAxis } from './zoom-y.js';

type Bindings = Record<WarLineChartZoomAction, readonly string[]>;

/** True when keys may zoom this chart. */
function isKeyboardZoom(chart: LineChartHost): boolean {
  const { zoom } = chart;
  return (
    chart.keyboard &&
    !!zoom &&
    zoom.enabled !== false &&
    zoom.keyboard?.enabled !== false
  );
}

/** The keys of every action: the defaults, then the app's own. */
function getBindings(chart: LineChartHost): Bindings {
  const own = chart.zoom?.keyboard;
  const isPan = own?.arrows === 'pan';
  const getArrows = (key: string) =>
    isPan ? [key, `Shift+${key}`] : [`Shift+${key}`];
  return {
    zoomIn: ['+', '='],
    zoomOut: ['-', '_'],
    panLeft: getArrows('ArrowLeft'),
    panRight: getArrows('ArrowRight'),
    start: isPan ? ['Home'] : [],
    end: isPan ? ['End'] : [],
    reset: ['0', 'Escape'],
    ...own?.bindings,
  };
}

/** The action of a key; a character typed with Shift also matches without it. */
function getAction(
  chart: LineChartHost,
  event: KeyboardEvent,
): WarLineChartZoomAction | undefined {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  const { key, shiftKey } = event;
  const list = Object.entries(getBindings(chart));
  const find = (name: string) => list.find(([, keys]) => keys.includes(name));
  const found = shiftKey
    ? (find(`Shift+${key}`) ?? (key.length === 1 ? find(key) : undefined))
    : find(key);
  return found?.[0] as WarLineChartZoomAction | undefined;
}

/** Zooms around the active point when it is in view, else around the middle. */
function applyZoomStep(
  chart: LineChartHost,
  [from, to]: Span,
  isIn: boolean,
): boolean {
  const axis = getZoomState(chart).axis!;
  const step = chart.zoom?.keyboard?.zoomStep ?? 0.25;
  const keep = 1 - Math.max(0, Math.min(0.9, step));
  const width = to - from;
  const wide = isIn ? width * keep : width / keep;
  const { active } = chart;
  const point = active === undefined ? NaN : axis.getShare(active);
  const anchor = point >= from && point <= to ? point : (from + to) / 2;
  const share = width ? (anchor - from) / width : 0.5;
  const next: Span = [anchor - share * wide, anchor + (1 - share) * wide];
  return applyUserSpan(chart, next, anchor, 'keyboard');
}

/** Moves the window by a step, or to an end. Arrows follow the reading order. */
function applyPan(
  chart: LineChartHost,
  [from, to]: Span,
  action: WarLineChartZoomAction,
  isFast: boolean,
): boolean {
  const own = chart.zoom?.keyboard;
  const width = to - from;
  let next: Span;
  if (action === 'start') next = [0, width];
  else if (action === 'end') next = [1 - width, 1];
  else {
    const side = action === 'panLeft' ? -1 : 1;
    const sign = chart.direction === 'rtl' ? -side : side;
    const times = isFast && own?.arrows === 'pan' ? 5 : 1;
    const move = sign * (own?.panStep ?? 0.1) * times * width;
    next = [from + move, to + move];
  }
  return applyUserSpan(chart, next, (next[0] + next[1]) / 2, 'keyboard');
}

/** Forgets the active point once it is out of the window, with its tooltip. */
function applyActiveInView(chart: LineChartHost): void {
  const { axis } = getZoomState(chart);
  const { active } = chart;
  if (active === undefined || !axis) return;
  const [from, to] = getSpan(chart, axis, chart.viewport);
  const share = axis.getShare(active);
  if (share < from - 1e-9 || share > to + 1e-9) chart.active = undefined;
}

/** Shift with up or down zooms y; `+` and `-` do when only y is zoomed. */
function applyYKey(chart: LineChartHost, event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (!isZoomAxis(chart, 'y')) return false;
  const { key, shiftKey } = event;
  const isOnlyY = chart.zoom!.mode === 'y';
  const isIn =
    (shiftKey && key === 'ArrowUp') || (isOnlyY && '+='.includes(key));
  const isOut =
    (shiftKey && key === 'ArrowDown') || (isOnlyY && '-_'.includes(key));
  if (!isIn && !isOut) return false;
  event.preventDefault();
  event.stopPropagation();
  const keep = 1 - (chart.zoom!.keyboard?.zoomStep ?? 0.25);
  applyYZoom(chart, isIn ? keep : 1 / keep);
  return true;
}

/** Acts on a key of the zoom; other keys reach the chart. */
export function handleZoomKey(
  chart: LineChartHost,
  event: KeyboardEvent,
): void {
  const state = getZoomState(chart);
  if (!state.axis || !isKeyboardZoom(chart)) return;
  const origin = event.composedPath()[0] as Element;
  if (origin.closest('input,textarea,select,[contenteditable]')) return;
  if (applyYKey(chart, event)) return;
  const action = getAction(chart, event);
  // With nothing to reset, `0` and Escape keep their other meanings.
  if (!action || (action === 'reset' && !isZoomed(chart))) return;
  event.preventDefault();
  event.stopPropagation();
  if (action === 'reset') return applyReset(chart);
  // A held key repeats faster than the chart can be followed.
  const now = performance.now();
  if (event.repeat && now - (state.keyedAt ?? 0) < 100) return;
  state.keyedAt = now;
  const span = getSpan(chart, state.axis, chart.viewport);
  const isChanged =
    action === 'zoomIn' || action === 'zoomOut'
      ? applyZoomStep(chart, span, action === 'zoomIn')
      : applyPan(chart, span, action, event.shiftKey);
  if (isChanged) applyActiveInView(chart);
}

/** The text that names the keys in use. */
function getHelpText(chart: LineChartHost): string {
  const keys = getBindings(chart);
  const names = Object.fromEntries(
    Object.entries(keys).map(([action, list]) => [action, list[0] ?? '']),
  );
  const text = chart.localize.message('lineChartZoomKeys', names);
  return keys.start.length && keys.end.length
    ? `${text} ${chart.localize.message('lineChartZoomEndKeys', names)}`
    : text;
}

/** Makes the focused plot say that it takes keys, and which. */
export function applyKeyHelp(chart: LineChartHost): void {
  const state = getZoomState(chart);
  const root = chart.renderRoot as ShadowRoot;
  const svgEl = root.querySelector('svg[part="svg"]');
  if (!svgEl) return;
  const isOn = isKeyboardZoom(chart) && svgEl.hasAttribute('tabindex');
  if (!isOn && !svgEl.hasAttribute('data-zoom-keys')) return;
  const own = chart.accessibility?.role;
  const id = `${chart.uid}-zoom-keys`;
  svgEl.toggleAttribute('data-zoom-keys', isOn);
  svgEl.setAttribute('role', own ?? (isOn ? 'application' : 'group'));
  setDescribedBy(svgEl, id, isOn);
  if (!isOn) {
    svgEl.removeAttribute('aria-roledescription');
    state.help?.remove();
    return;
  }
  const role = chart.localize.message('lineChartZoomRole');
  svgEl.setAttribute('aria-roledescription', role);
  const help = (state.help ??= document.createElement('div'));
  help.id = id;
  help.hidden = true;
  help.textContent = getHelpText(chart);
  if (!help.isConnected) root.append(help);
}
