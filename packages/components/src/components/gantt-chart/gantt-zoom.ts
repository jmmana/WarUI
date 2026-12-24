import { DAY_MS } from '@warlockcode/warui-core/datetime/period-views';
import type { ReactiveController } from 'lit';
import { GanttFormat } from './gantt-format.js';
import { ZOOM_LEVELS } from './gantt-levels.js';
import type { WarGanttZoomLevel } from './gantt-option-types.js';
import { DAY_WIDTH, fitScale } from '@warlockcode/warui-core/gantt/scale';
import { getTimeline } from './gantt-scroll.js';
import { computeLayout, getData } from './gantt-state.js';
import { measureLane, measureViewport } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { setPartMessages } from './gantt-part-messages.js';
import { handleAnnounce } from './gantt-announce.js';

setPartMessages();

/** The day at the middle of the visible timeline. */
function computeMiddleDay(host: WarGanttChart): number {
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  return range.start + (host.viewport.left + space / 2) / dayWidth;
}

/** Remembers the date in the middle until the new scale is drawn. */
export function syncMiddle(host: WarGanttChart, dayWidth: number): void {
  const day = host.zoomAnchor?.isPending
    ? host.zoomAnchor.day
    : computeMiddleDay(host);
  const half = measureLane(host) / 2 / dayWidth;
  host.zoomAnchor = { day, from: day - half, to: day + half, isPending: true };
}

/** Shows a level and tells the application and the screen reader. */
function applyLevel(host: WarGanttChart, to: WarGanttZoomLevel): void {
  const from = host.zoomLevel;
  const level = ZOOM_LEVELS.find((item) => item.id === to)!;
  syncMiddle(host, level.dayWidth);
  host.zoomLevel = to;
  const centerDate = new Date(host.zoomAnchor!.day * DAY_MS);
  const detail = { from, to, centerDate };
  host.onZoomChange?.(detail);
  host.emitEvent('zoom-change', detail);
  handleAnnounce(host, new GanttFormat(host.languageTag).level(level));
}

/** Scrolls so that a new scale keeps its middle date. */
function applyHeldMiddle(host: WarGanttChart): void {
  const anchor = host.zoomAnchor;
  const scroller = getTimeline(host);
  if (!anchor?.isPending || !scroller) return;
  anchor.isPending = false;
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  const x = Math.max(0, (anchor.day - range.start) * dayWidth - space / 2);
  scroller.scrollLeft = host.viewport.isRtl ? -x : x;
  if (measureViewport(host)) host.requestUpdate();
}

/** Shows the level asked for, unless a bar is being dragged. */
export function applyPendingLevel(host: WarGanttChart): void {
  const waiting = host.pendingLevel;
  if (!waiting || host.getEditor()?.stopDrag) return;
  host.pendingLevel = undefined;
  applyLevel(host, waiting);
}

/** Finishes a zoom after each picture: the scroll, then a level that waited. */
export function createZoomController(host: WarGanttChart): ReactiveController {
  return {
    hostUpdated() {
      applyHeldMiddle(host);
      applyPendingLevel(host);
    },
  };
}

/** Tells the application the scale or the zoom the user chose. */
function emitScale(host: WarGanttChart): void {
  host.emitEvent('scale-change', { scale: host.scale, zoom: host.zoom });
}

/** Changes the scale and keeps the middle of the timeline in place. */
export async function applyScale(
  host: WarGanttChart,
  scale: WarGanttChart['scale'],
): Promise<void> {
  syncMiddle(host, DAY_WIDTH[scale]);
  host.scale = scale;
  host.zoom = 1;
  await host.updateComplete;
  emitScale(host);
}

/** Picks the scale and zoom that show the whole project. */
export async function applyFit(host: WarGanttChart): Promise<void> {
  const [first, last] = getData(host).bounds;
  const { scale, zoom } = fitScale(last - first + 2, measureLane(host));
  host.zoomAnchor = undefined;
  host.scale = scale;
  host.zoom = zoom;
  await host.updateComplete;
  const scroller = getTimeline(host);
  if (!scroller) return;
  const { range, dayWidth } = computeLayout(host, measureLane(host));
  const x = Math.max(0, (first - 1 - range.start) * dayWidth);
  scroller.scrollLeft = host.viewport.isRtl ? -x : x;
  if (measureViewport(host)) host.requestUpdate();
  emitScale(host);
}
