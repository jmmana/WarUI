import type { WarGanttChart } from './war-gantt-chart.js';

/** Chooses a task and says so. */
export function setSelectedTask(host: WarGanttChart, id: string): void {
  host.selectedId = id;
  host.emitEvent('task-select', { id });
}
