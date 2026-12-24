/** How one link is told apart, and how it is handed to the application. */
import type { WarGanttDependency, WarGanttLink } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The id a dependency gives in `linkIdField`, or one made of its tasks. */
export function getLinkId(
  host: WarGanttChart,
  link: WarGanttDependency,
): string {
  const own = (link as unknown as Record<string, unknown>)[host.linkIdField];
  return typeof own === 'string' || typeof own === 'number'
    ? String(own)
    : `${link.from}-${link.to}`;
}

/** A dependency with `source` and `target` too, as callbacks receive it. */
export const formatLink = (link: WarGanttDependency): WarGanttLink => ({
  ...link,
  source: link.from,
  target: link.to,
});
