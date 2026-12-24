/** What `criticalPath` asks for and what the analysis says of each task. */
import type {
  WarGanttCriticalPathOptions,
  WarGanttCriticalTask,
} from './gantt-option-types.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The options of `criticalPath`, whether it was given as a flag or an object. */
export function getCriticalOptions(
  host: WarGanttChart,
): Required<WarGanttCriticalPathOptions> {
  const value = host.criticalPath;
  const options = typeof value === 'object' ? value : { enabled: !!value };
  return {
    enabled: !!options?.enabled,
    cssClass: options?.cssClass ?? '',
    highlight: options?.highlight ?? 'fill',
  };
}

/** The classes of a critical bar. */
export function getCriticalClasses(host: WarGanttChart): string {
  const { highlight, cssClass } = getCriticalOptions(host);
  return ` critical ${highlight}${cssClass ? ` ${cssClass}` : ''}`;
}

/** A task with `isCritical` and `totalSlack`; the task given is not changed. */
export function getCriticalTask(
  host: WarGanttChart,
  id: string,
): WarGanttCriticalTask | undefined {
  const node = getData(host).model.byId.get(id);
  if (!node) return undefined;
  return {
    ...node.task,
    isCritical: host.critical?.critical.has(id) ?? false,
    totalSlack: host.critical?.slack.get(id),
  };
}
