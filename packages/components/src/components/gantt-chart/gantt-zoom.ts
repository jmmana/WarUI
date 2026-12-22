import { clampZoom, fitScale } from '@warlockcode/warui-core/gantt/scale';
import { computeLayout, getData } from './gantt-state.js';
import {
  applyScrollDay,
  measureLane,
  measureViewport,
} from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The day at the middle of the visible timeline. */
function computeMiddleDay(host: WarGanttChart): number {
  const space = measureLane(host);
  const { range, dayWidth } = computeLayout(host, space);
  return range.start + (host.viewport.left + space / 2) / dayWidth;
}

/** Tells the application the scale or the zoom the user chose. */
function emitScale(host: WarGanttChart): void {
  host.emitEvent('scale-change', { scale: host.scale, zoom: host.zoom });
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
  emitScale(host);
}

/** One step in (1) or out (-1). */
export function applyZoomStep(host: WarGanttChart, step: 1 | -1): void {
  void applyZoom(host, { zoom: host.zoom * 1.25 ** step });
}

/** Picks the scale and zoom that show the whole project. */
export async function applyFit(host: WarGanttChart): Promise<void> {
  const [first, last] = getData(host).bounds;
  const { scale, zoom } = fitScale(last - first + 2, measureLane(host));
  host.scale = scale;
  host.zoom = zoom;
  await host.updateComplete;
  const scroller = host.renderRoot.querySelector<HTMLElement>('.scroller');
  if (!scroller) return;
  const { range, dayWidth } = computeLayout(host, measureLane(host));
  const x = Math.max(0, (first - 1 - range.start) * dayWidth);
  scroller.scrollLeft = host.viewport.isRtl ? -x : x;
  if (measureViewport(host)) host.requestUpdate();
  emitScale(host);
}
