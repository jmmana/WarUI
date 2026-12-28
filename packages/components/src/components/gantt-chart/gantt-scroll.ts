/** The panes that scroll, the rows kept in the page and the rows on screen. */
import { getRowAt } from './gantt-row-geometry.js';
import { getRows } from './gantt-state.js';
import type { WarGanttVisibleRange } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const DEFAULT_OVERSCAN = 6;

const getElement = (host: WarGanttChart, selector: string) =>
  host.renderRoot?.querySelector<HTMLElement>(selector) ?? undefined;

/** The pane that scrolls sideways over the dates. */
export const getTimeline = (host: WarGanttChart) =>
  getElement(host, '.timeline-pane');

/** The element whose vertical scroll counts: the timeline, or the table alone. */
export const getScroller = (host: WarGanttChart) =>
  getTimeline(host) ?? getElement(host, '.grid-scroll');

// The position given to the follower pane, to tell its own scroll event apart.
const echoes = new WeakMap<HTMLElement, number>();

/** Gives the other pane the vertical scroll of the one that moved. */
export function syncPanes(host: WarGanttChart, source: HTMLElement): void {
  // Writing an echo back would stop a scroll that is still moving (WebKit).
  // One write can be reported twice, so the echo stays until the pane leaves it.
  if (Math.abs(echoes.get(source)! - source.scrollTop) < 1) return;
  echoes.delete(source);
  const other =
    source.className === 'timeline-pane'
      ? getElement(host, '.grid-scroll')
      : getTimeline(host);
  // A NaN is never `>= 1`, so it cannot go back and forth for ever.
  if (!other || !(Math.abs(other.scrollTop - source.scrollTop) >= 1)) return;
  const { scrollTop: top } = source;
  other.scrollTop = top;
  // Under zoom, WebKit can keep one pixel less than it is given.
  if (top - other.scrollTop >= 1) other.scrollTop = top + 1;
  echoes.set(other, other.scrollTop);
}

/** Sets the vertical scroll of both panes at once. */
export function applyScrollTop(host: WarGanttChart, top: number): void {
  const scroller = getScroller(host);
  if (!scroller) return;
  scroller.scrollTop = top;
  echoes.delete(scroller);
  syncPanes(host, scroller);
}

/** Whether rows are virtualized, and how many extra ones are kept. */
export function getRowOptions(host: WarGanttChart) {
  const rows = host.virtualization?.rows;
  const { virtualizeRows, rowBuffer } = host.layout ?? {};
  return {
    enabled: virtualizeRows ?? rows?.enabled !== false,
    overscan: Math.max(0, rowBuffer ?? rows?.overscan ?? DEFAULT_OVERSCAN),
  };
}

/** The first and last rows that are on screen; `endIndex` is -1 without tasks. */
export function computeVisibleRange(host: WarGanttChart): WarGanttVisibleRange {
  const count = getRows(host).rows.length;
  const { top, height } = host.viewport;
  const room = Math.max(1, height - (host.headHeight ?? 48));
  const startIndex = Math.min(Math.max(0, count - 1), getRowAt(host, top));
  const endIndex = Math.min(count - 1, getRowAt(host, top + room - 1));
  return { startIndex, endIndex };
}
