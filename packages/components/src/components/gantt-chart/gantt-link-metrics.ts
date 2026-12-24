/** How long the links took to draw, told when asked. */
import type { WarGanttLinkMetrics } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Gives the figures to `performanceMetrics`. */
export function handleMetrics(
  host: WarGanttChart,
  metrics: WarGanttLinkMetrics,
): void {
  host.performanceMetrics?.(metrics);
}
