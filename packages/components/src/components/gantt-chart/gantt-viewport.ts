import { parseDay } from '@warlockcode/warui-core/gantt/days';
import { clampZoom, fitScale } from '@warlockcode/warui-core/gantt/scale';
import { getColumns } from './gantt-cells.js';
import { computeLayout, getData, getRows, getToday } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Below this width the chart shows one pane at a time. */
export const NARROW_WIDTH = 600;

export interface GanttViewport {
  /** Vertical scroll in pixels. */
  top: number;
  /** Horizontal scroll from the inline start, whatever the direction. */
  left: number;
  width: number;
  height: number;
  isRtl: boolean;
}

/** A viewport before anything is measured, also used on the server. */
export function createViewport(): GanttViewport {
  return { top: 0, left: 0, width: 960, height: 400, isRtl: false };
}

/** The element that scrolls. */
const getScroller = (host: WarGanttChart) =>
  host.renderRoot?.querySelector<HTMLElement>('.scroller');

/** Widths of the two panes for the current view. */
export function computePanes(host: WarGanttChart) {
  const view = host.shownView;
  const showTable = view !== 'timeline';
  const showLane = view !== 'table';
  const columns = getColumns(host);
  const sum = columns.reduce((total, c) => total + (c.width ?? 120), 0);
  const { width } = host.viewport;
  if (!showTable) return { showTable, showLane, columns, tableWidth: 0, sum };
  const wanted = host.tableWidth || Math.min(sum, Math.round(width * 0.55));
  const tableWidth = showLane
    ? Math.max(80, Math.min(wanted, sum, width - 80))
    : sum;
  return { showTable, showLane, columns, tableWidth, sum };
}

/** Visible width of the timeline. */
export function measureLane(host: WarGanttChart): number {
  return Math.max(80, host.viewport.width - computePanes(host).tableWidth);
}

/** Reads the size, direction and scroll of the scroller; true when something changed. */
export function measureViewport(host: WarGanttChart): boolean {
  const scroller = getScroller(host);
  if (!scroller) return false;
  const old = host.viewport;
  const next = {
    top: scroller.scrollTop,
    left: Math.abs(scroller.scrollLeft),
    width: scroller.clientWidth || old.width,
    height: scroller.clientHeight || old.height,
    isRtl: getComputedStyle(scroller).direction === 'rtl',
  };
  const keys = Object.keys(next) as (keyof GanttViewport)[];
  if (keys.every((key) => next[key] === old[key])) return false;
  host.viewport = next;
  return true;
}

/** What a scroll position puts on screen: it changes only when something new must be drawn. */
export function computeScrollKey(host: WarGanttChart): string {
  const { top, left, width, height } = host.viewport;
  return [
    Math.floor(top / host.rowHeight / 4),
    Math.floor((top + height) / host.rowHeight / 4),
    Math.floor(left / 200),
    Math.floor((left + width) / 200),
  ].join();
}

/** Scrolls the timeline so that `day` sits a third of the way in. */
export function applyScrollDay(host: WarGanttChart, day: number): void {
  const scroller = getScroller(host);
  if (!scroller) return;
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  const x = Math.max(0, (day - range.start) * dayWidth - space / 3);
  scroller.scrollLeft = host.viewport.isRtl ? -x : x;
  if (measureViewport(host)) host.requestUpdate();
}

/** The day at the middle of the visible timeline. */
export function computeMiddleDay(host: WarGanttChart): number {
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  return range.start + (host.viewport.left + space / 2) / dayWidth;
}

/** Changes scale or zoom and keeps the middle of the timeline in place. */
export async function applyZoom(
  host: WarGanttChart,
  next: { scale?: WarGanttChart['scale']; zoom?: number },
): Promise<void> {
  const middle = computeMiddleDay(host);
  if (next.scale) host.scale = next.scale;
  if (next.zoom !== undefined) host.zoom = clampZoom(next.zoom);
  await host.updateComplete;
  const space = measureLane(host);
  const { dayWidth } = computeLayout(host, space);
  applyScrollDay(host, middle - space / 6 / dayWidth);
  host.emitScale();
}

/** Picks the scale and zoom that show the whole project. */
export async function applyFit(host: WarGanttChart): Promise<void> {
  const [first, last] = getData(host).bounds;
  const { scale, zoom } = fitScale(last - first + 2, measureLane(host));
  host.scale = scale;
  host.zoom = zoom;
  await host.updateComplete;
  const scroller = getScroller(host);
  if (!scroller) return;
  const { range, dayWidth } = computeLayout(host, measureLane(host));
  const x = Math.max(0, (first - 1 - range.start) * dayWidth);
  scroller.scrollLeft = host.viewport.isRtl ? -x : x;
  if (measureViewport(host)) host.requestUpdate();
  host.emitScale();
}

/** Scrolls to a date, or to today. */
export function applyScrollDate(
  host: WarGanttChart,
  date?: string | Date,
): void {
  const day = date === undefined ? getToday(host) : parseDay(date);
  if (day !== undefined) applyScrollDay(host, day);
}

/** Scrolls a row into view, and with `lane` its bar too. */
export function applyScrollRow(
  host: WarGanttChart,
  id: string,
  isLane: boolean,
): void {
  const scroller = getScroller(host);
  const { rows } = getRows(host);
  const at = rows.findIndex((node) => node.id === id);
  if (!scroller || at < 0) return;
  const { rowHeight, viewport } = host;
  const head = host.renderRoot.querySelector<HTMLElement>('.head');
  const room = viewport.height - (head?.offsetHeight || 48);
  const y = at * rowHeight;
  if (y < scroller.scrollTop) scroller.scrollTop = y;
  else if (y + rowHeight > scroller.scrollTop + room)
    scroller.scrollTop = y + rowHeight - room;
  if (isLane && rows[at]!.dated) applyScrollBar(host, rows[at]!.start);
  if (measureViewport(host)) host.requestUpdate();
}

/** Scrolls sideways only when the start of a bar is out of view. */
function applyScrollBar(host: WarGanttChart, start: number): void {
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  const x = (start - range.start) * dayWidth;
  const { left } = host.viewport;
  if (x < left || x > left + space - 40) applyScrollDay(host, start);
}

/** Resizes the table pane from a drag of the divider. */
export function handleDividerDrag(
  host: WarGanttChart,
  event: PointerEvent,
): void {
  if (event.button !== 0) return;
  event.preventDefault();
  const divider = event.currentTarget as HTMLElement;
  const from = computePanes(host).tableWidth;
  const start = event.clientX;
  const move = (e: PointerEvent) => {
    const delta = (e.clientX - start) * (host.viewport.isRtl ? -1 : 1);
    host.tableWidth = Math.max(80, Math.round(from + delta));
  };
  const stop = () => {
    divider.removeEventListener('pointermove', move);
    divider.removeEventListener('pointerup', stop);
    divider.removeEventListener('pointercancel', stop);
  };
  divider.setPointerCapture?.(event.pointerId);
  divider.addEventListener('pointermove', move);
  divider.addEventListener('pointerup', stop);
  divider.addEventListener('pointercancel', stop);
}

/** Resizes the table pane with arrows, Home and End. */
export function handleDividerKey(
  host: WarGanttChart,
  event: KeyboardEvent,
): void {
  const { tableWidth, sum } = computePanes(host);
  const step = event.shiftKey ? 64 : 16;
  const back = host.viewport.isRtl ? 'ArrowRight' : 'ArrowLeft';
  const ahead = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  let next: number;
  if (event.key === back) next = tableWidth - step;
  else if (event.key === ahead) next = tableWidth + step;
  else if (event.key === 'Home') next = 80;
  else if (event.key === 'End') next = sum;
  else return;
  event.preventDefault();
  host.tableWidth = Math.max(80, Math.min(sum, next));
}
