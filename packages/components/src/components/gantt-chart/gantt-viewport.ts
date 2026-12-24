import { parseDay } from '@warlockcode/warui-core/gantt/days';
import { getColumns } from './gantt-cells.js';
import {
  applyScrollTop,
  getRowOptions,
  getScroller,
  getTimeline,
} from './gantt-scroll.js';
import { computeLayout, getRows, getToday } from './gantt-state.js';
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

/** The width `splitterPosition` asks for, in pixels. */
function getSplitWidth(host: WarGanttChart): number {
  const at = host.splitterPosition;
  if (!(at > 0)) return 0;
  return host.splitterUnit === 'px'
    ? at
    : Math.round((host.viewport.width * at) / 100);
}

/** Widths of the two panes for the current view. */
export function computePanes(host: WarGanttChart) {
  const view = host.shownView;
  const showTable = view !== 'timeline';
  const showLane = view !== 'table';
  const { width } = host.viewport;
  const isStacked = showTable && showLane && host.layoutMode === 'stacked';
  // Stacked: a task list of names as wide as the chart.
  const columns = isStacked
    ? [{ field: 'name', width: Math.max(80, width) }]
    : (host.tableColumns ?? getColumns(host));
  const sum = columns.reduce((total, c) => total + (c.width ?? 120), 0);
  const base = { showTable, showLane, isStacked, columns, sum };
  if (!showTable) return { ...base, tableWidth: 0 };
  if (isStacked) return { ...base, tableWidth: sum };
  const wanted =
    host.tableWidth || getSplitWidth(host) || Math.round(width * 0.55);
  const tableWidth = showLane
    ? Math.max(80, Math.min(wanted, sum, width - 81))
    : sum;
  return { ...base, tableWidth };
}

/** Visible width of the timeline. */
export function measureLane(host: WarGanttChart): number {
  const { tableWidth, isStacked } = computePanes(host);
  if (isStacked) return Math.max(80, host.viewport.width);
  const splitter = tableWidth ? 1 : 0;
  return Math.max(80, host.viewport.width - tableWidth - splitter);
}

/** Reads the size, direction and scroll of the panes; true when something changed. */
export function measureViewport(host: WarGanttChart): boolean {
  const frame = host.renderRoot?.querySelector<HTMLElement>('.frame');
  const scroller = getScroller(host);
  if (!frame || !scroller) return false;
  const old = host.viewport;
  const next = {
    top: scroller.scrollTop,
    left: Math.abs(getTimeline(host)?.scrollLeft ?? 0),
    width: frame.clientWidth || old.width,
    height: scroller.clientHeight || old.height,
    isRtl: getComputedStyle(frame).direction === 'rtl',
  };
  const keys = Object.keys(next) as (keyof GanttViewport)[];
  if (keys.every((key) => next[key] === old[key])) return false;
  host.viewport = next;
  return true;
}

/** What a scroll position puts on screen: it changes only when something new must be drawn. */
export function computeScrollKey(host: WarGanttChart): string {
  const { top, left, width, height } = host.viewport;
  // Draw again before a scroll gets past the extra rows.
  const rows = Math.max(1, Math.min(4, getRowOptions(host).overscan));
  return [
    Math.floor(top / host.rowHeight / rows),
    Math.floor((top + height) / host.rowHeight / rows),
    Math.floor(left / 200),
    Math.floor((left + width) / 200),
  ].join();
}

/** Scrolls the timeline so that `day` sits a third of the way in. */
export function applyScrollDay(
  host: WarGanttChart,
  day: number,
  behavior?: 'auto' | 'smooth',
): void {
  const scroller = getTimeline(host);
  if (!scroller) return;
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  const x = Math.max(0, (day - range.start) * dayWidth - space / 3);
  const left = host.viewport.isRtl ? -x : x;
  if (behavior) scroller.scrollTo({ left, behavior });
  else scroller.scrollLeft = left;
  if (measureViewport(host)) host.requestUpdate();
}

/** The day at the middle of the visible timeline. */
export function computeMiddleDay(host: WarGanttChart): number {
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  return range.start + (host.viewport.left + space / 2) / dayWidth;
}

/** Scrolls to a date, or to today. */
export function applyScrollDate(
  host: WarGanttChart,
  date?: string | Date,
  behavior?: 'auto' | 'smooth',
): void {
  const day = date === undefined ? getToday(host) : parseDay(date);
  if (day !== undefined) applyScrollDay(host, day, behavior);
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
  if (y < scroller.scrollTop) applyScrollTop(host, y);
  else if (y + rowHeight > scroller.scrollTop + room)
    applyScrollTop(host, y + rowHeight - room);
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
