/** The splitter between the panes: its width, limits, keys and drag. */
import { html } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { GanttView } from './gantt-view.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Smallest width of each pane without your own limits. */
const MIN_PANE = 80;

/** Width the panes share: the chart without the splitter line. */
const getInner = (host: WarGanttChart) => Math.max(1, host.viewport.width - 1);

const getPercent = (host: WarGanttChart, width: number) =>
  Math.round((width / getInner(host)) * 100);

/** The narrowest and widest table; `gridMinWidth` wins when limits clash. */
function getLimits(host: WarGanttChart) {
  const min = host.layout?.gridMinWidth ?? MIN_PANE;
  const room = getInner(host) - (host.layout?.timelineMinWidth ?? MIN_PANE);
  const most = host.layout?.gridMaxWidth ?? Infinity;
  return { min, max: Math.max(min, Math.min(most, room)) };
}

const getClampedWidth = (host: WarGanttChart, width: number): number => {
  const { min, max } = getLimits(host);
  return Math.round(Math.max(min, Math.min(width, max)));
};

const warned = new WeakMap<WarGanttChart, number>();

/** Says once that `splitterPosition` cannot be used as it is. */
function handleBadPosition(host: WarGanttChart): void {
  const at = host.splitterPosition;
  const { gridMinWidth: low = 0, gridMaxWidth: high = Infinity } =
    host.layout ?? {};
  const isPercent = host.splitterUnit !== 'px';
  const width = isPercent ? (getInner(host) * at) / 100 : at;
  const isBad =
    Number.isNaN(at) ||
    at < 0 ||
    (isPercent && at > 100) ||
    (at > 0 && (width < low - 1 || width > high + 1));
  if (!isBad || Object.is(warned.get(host), at)) return;
  warned.set(host, at);
  devWarn(
    'war-gantt-chart',
    `splitterPosition ${at}${host.splitterUnit} is out of range; it was clamped.`,
  );
}

/** Width of the table next to the timeline; `sum` is that of its columns. */
export function getTableWidth(host: WarGanttChart, sum: number): number {
  handleBadPosition(host);
  const at = host.splitterPosition;
  const asked =
    at > 0
      ? host.splitterUnit === 'px'
        ? at
        : (getInner(host) * at) / 100
      : 0;
  const wanted =
    host.tableWidth ||
    asked ||
    Math.min(sum, Math.round(host.viewport.width * 0.55));
  return getClampedWidth(host, wanted);
}

/** Gives the table a new width, as a share when the position is one. */
function applyWidth(host: WarGanttChart, width: number): void {
  // 0 reads as "not set", so a table closed by hand keeps a hundredth.
  const kept = Math.max(width, 0.01);
  if (host.splitterUnit !== 'px' && host.splitterPosition > 0) {
    host.tableWidth = 0;
    host.splitterPosition = (kept / getInner(host)) * 100;
  } else host.tableWidth = kept;
}

/** Tells a step of a resize, by callback and event. */
function emitResize(
  host: WarGanttChart,
  step: 'Start' | '' | 'End',
  width: number,
): void {
  const detail = { width, percent: getPercent(host, width) };
  host[`onSplitterResize${step}`]?.(detail);
  const name = step ? `-${step.toLowerCase()}` : '';
  host.emitEvent(`splitter-resize${name}`, detail);
}

/** The width a key asks for; `undefined` for other keys. */
function getKeyWidth(
  host: WarGanttChart,
  event: KeyboardEvent,
  from: number,
): number | undefined {
  const { key, shiftKey } = event;
  const large = host.layout?.splitterKeyboardLargeStep ?? 50;
  const step = shiftKey ? large : (host.layout?.splitterKeyboardStep ?? 10);
  const ahead = host.viewport.isRtl ? -1 : 1;
  const moves: Record<string, number> = {
    ArrowLeft: from - step * ahead,
    ArrowRight: from + step * ahead,
    PageUp: from - large,
    PageDown: from + large,
    Home: getLimits(host).min,
    End: getLimits(host).max,
  };
  return moves[key];
}

/** Resizes the table with arrows, PageUp, PageDown, Home and End. */
function handleKey(host: WarGanttChart, event: KeyboardEvent): void {
  const from = computePanes(host).tableWidth;
  const asked = getKeyWidth(host, event, from);
  if (asked === undefined) return;
  event.preventDefault();
  const width = getClampedWidth(host, asked);
  if (width === from) return;
  emitResize(host, 'Start', from);
  applyWidth(host, width);
  emitResize(host, '', width);
  emitResize(host, 'End', width);
}

/** The line that shows where a deferred resize will end. */
function createGhost(handle: HTMLElement): HTMLElement {
  const ghost = handle.ownerDocument.createElement('div');
  ghost.className = 'ghost';
  ghost.setAttribute('aria-hidden', 'true');
  handle.parentElement!.append(ghost);
  return ghost;
}

/** Follows the pointer from a press on the splitter; Escape gives it up. */
function handleDrag(
  host: WarGanttChart,
  down: PointerEvent,
  handle: HTMLElement,
): void {
  if (down.button !== 0 || down.isPrimary === false) return;
  down.preventDefault();
  const from = computePanes(host).tableWidth;
  const before = [host.tableWidth, host.splitterPosition] as const;
  const ghost =
    host.layout?.splitterPreview === 'deferred'
      ? createGhost(handle)
      : undefined;
  const listeners = new AbortController();
  const { signal } = listeners;
  let width = from;
  const stop = (isCancelled: boolean) => {
    listeners.abort();
    ghost?.remove();
    if (isCancelled) [host.tableWidth, host.splitterPosition] = before;
    else if (ghost && width !== from) applyWidth(host, width);
    emitResize(host, 'End', isCancelled ? from : width);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== down.pointerId) return;
    const delta = (e.clientX - down.clientX) * (host.viewport.isRtl ? -1 : 1);
    const next = getClampedWidth(host, from + delta);
    if (next === width) return;
    width = next;
    if (ghost) ghost.style.insetInlineStart = `${width}px`;
    else applyWidth(host, width);
    emitResize(host, '', width);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    stop(true);
  };
  handle.setPointerCapture?.(down.pointerId);
  handle.addEventListener('pointermove', move, { signal });
  handle.addEventListener('pointerup', () => stop(false), { signal });
  handle.addEventListener('pointercancel', () => stop(true), { signal });
  // Also when the splitter leaves the page: another pane mode, for one.
  handle.addEventListener('lostpointercapture', () => stop(false), { signal });
  handle.ownerDocument.addEventListener('keydown', key, {
    signal,
    capture: true,
  });
  emitResize(host, 'Start', from);
}

/** A press or a key on the splitter. */
function handleSplitter(host: WarGanttChart, event: Event): void {
  const handle = event.currentTarget as HTMLElement;
  if (event.type === 'keydown') handleKey(host, event as KeyboardEvent);
  else handleDrag(host, event as PointerEvent, handle);
}

/** The bar between the panes; only a line when resizing is off. */
export function renderSplitter(host: WarGanttChart, view: GanttView) {
  if (host.layout?.resizableSplitter === false)
    return html`<div
      class="splitter fixed"
      part="splitter"
      aria-hidden="true"
    ></div>`;
  const { min, max } = getLimits(host);
  const run = (event: Event) => handleSplitter(host, event);
  return html`<div
    class="splitter"
    part="splitter"
    role="separator"
    aria-orientation="vertical"
    aria-label=${host.layout?.splitterAriaLabel ?? view.fmt.text('Divider')}
    aria-controls="grid"
    aria-valuemin=${getPercent(host, min)}
    aria-valuemax=${getPercent(host, max)}
    aria-valuenow=${getPercent(host, view.tableWidth)}
    tabindex="0"
    @pointerdown=${run}
    @keydown=${run}
  ></div>`;
}
