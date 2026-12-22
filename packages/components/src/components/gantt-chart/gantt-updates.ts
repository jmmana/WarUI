/** What the chart does around an update besides drawing. */
import { computeLayout, getData } from './gantt-state.js';
import { measureLane } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Asks for the code the current properties need, to notice a failed download. */
export function loadNeeded(host: WarGanttChart): void {
  if (host.dependencies?.length) void host.loadPart('links');
  if (host.autoSchedule || host.criticalPath) void host.loadPart('schedule');
  if (host.showBaseline) void host.loadPart('baseline');
  if (host.view === 'text') void host.loadPart('text');
  if (!host.hideToolbar) void host.loadPart('toolbar');
  if (host.shownView === 'split') void host.loadPart('pane');
}

/** Summaries given with `expanded: false` start closed, once. */
export function applyInitialCollapse(
  host: WarGanttChart,
  seen: Set<string>,
): void {
  const fresh = getData(host).model.nodes.filter((node) => !seen.has(node.id));
  if (!fresh.length) return;
  for (const node of fresh) seen.add(node.id);
  const closed = fresh.filter((node) => node.task.expanded === false);
  if (closed.length)
    host.collapsed = new Set([
      ...host.collapsed,
      ...closed.map((node) => node.id),
    ]);
}

/**
 * Keeps the days in place when the timeline grows or shrinks before them.
 * Returns the first day now drawn.
 */
export function syncScrollDay(
  host: WarGanttChart,
  changed: Map<string, unknown>,
  before: number | undefined,
): number {
  const { range, dayWidth } = computeLayout(host, measureLane(host));
  const days = (before ?? range.start) - range.start;
  if (!days || changed.has('scale') || changed.has('zoom')) return range.start;
  host.renderRoot.querySelector('.scroller')?.scrollBy({
    left: days * dayWidth * (host.viewport.isRtl ? -1 : 1),
  });
  return range.start;
}
