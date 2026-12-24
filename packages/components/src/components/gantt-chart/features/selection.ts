/** Choosing and opening tasks with the pointer (loaded on the first click). */
import { setSelectedTask } from '../gantt-select.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

/** A click on the expand mark or on a row. */
export function handleClick(
  host: WarGanttChart,
  toggle: string | undefined,
  id: string | undefined,
): void {
  if (toggle) return host.toggle(toggle);
  if (id !== undefined) setSelectedTask(host, id);
}
