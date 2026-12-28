import { getRowAt } from './gantt-row-geometry.js';
import { parseDay } from '@warlockcode/warui-core/gantt/days';
import { getColumns } from './gantt-cells.js';
import { getRowOptions, getScroller, getTimeline } from './gantt-scroll.js';
import { computeLayout, getToday } from './gantt-state.js';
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
  // The splitter code decides the width; until it is here, the usual one.
  const tableWidth = showLane
    ? (host.askTableWidth(sum) ?? Math.min(sum, Math.round(width * 0.55)))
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
    Math.floor(getRowAt(host, top) / rows),
    Math.floor(getRowAt(host, top + height) / rows),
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

/** Scrolls to a date, or to today. */
export function applyScrollDate(
  host: WarGanttChart,
  date?: string | Date,
  behavior?: 'auto' | 'smooth',
): void {
  const day = date === undefined ? getToday(host) : parseDay(date);
  if (day !== undefined) applyScrollDay(host, day, behavior);
}
