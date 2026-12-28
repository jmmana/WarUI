/** Bringing one row, and its bar, into view. Loads when first asked. */
import { getRowTop } from './gantt-row-geometry.js';
import { applyScrollTop, getScroller } from './gantt-scroll.js';
import { computeLayout, getRows } from './gantt-state.js';
import {
  applyScrollDay,
  measureLane,
  measureViewport,
} from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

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
  const { viewport } = host;
  const head = host.renderRoot.querySelector<HTMLElement>('.head');
  const room = viewport.height - (head?.offsetHeight || 48);
  const y = getRowTop(host, at);
  const bottom = getRowTop(host, at + 1);
  if (y < scroller.scrollTop) applyScrollTop(host, y);
  else if (bottom > scroller.scrollTop + room)
    applyScrollTop(host, bottom - room);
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
