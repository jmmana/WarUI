/** What the chart does around an update besides drawing. */
import { getCriticalOptions } from './gantt-critical.js';
import { isScheduling } from './gantt-lifecycle.js';
import { getTimeline } from './gantt-scroll.js';
import { computeLayout, getData } from './gantt-state.js';
import { getViewName } from './gantt-view-name.js';
import { measureLane } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** True when something on the chart is told by colour and needs a second sign. */
const hasColourCues = (host: WarGanttChart): boolean =>
  !!host.legend?.visible ||
  !!host.dependencies?.length ||
  !!host.tasks?.some((task) => task['status'] || task.category);

const hasTableMode = ({ view }: WarGanttChart): boolean =>
  typeof view === 'object' && (!!view.allowTableMode || view.mode === 'table');

/** Asks for the code the current properties need, to notice a failed download. */
export function loadNeeded(host: WarGanttChart): Promise<unknown>[] {
  const needed: [boolean, string][] = [
    // Always: the link methods answer at once on any chart that is ready.
    [true, 'links'],
    [isScheduling(host) || getCriticalOptions(host).enabled, 'schedule'],
    [host.showBaseline, 'baseline'],
    [!!host.layout || !!host.a11y?.textSpacingSafe, 'layout'],
    [hasColourCues(host), 'legend'],
    [getViewName(host) === 'text', 'text'],
    [hasTableMode(host), 'tableView'],
    [!host.hideToolbar, 'toolbar'],
    [true, 'speech'],
    // Always: the splitter, scroll positions and size reports of every view.
    [true, 'pane'],
  ];
  return needed.flatMap(([isNeeded, name]) =>
    isNeeded ? [host.loadPart(name)] : [],
  );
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
  getTimeline(host)?.scrollBy({
    left: days * dayWidth * (host.viewport.isRtl ? -1 : 1),
  });
  return range.start;
}
