/** Changes to a task list, kept apart from the code that reads it. */
import type { GanttTask } from './types.js';

/** A copy of the task list with the changes applied; untouched tasks are kept as they are. */
export function patchTasks(
  tasks: readonly GanttTask[],
  patches: ReadonlyMap<string, Partial<GanttTask>>,
): GanttTask[] {
  return tasks.map((task) => {
    const patch = patches.get(String(task.id));
    const children = task.children && patchTasks(task.children, patches);
    const changed = children?.some((child, i) => child !== task.children![i]);
    if (!patch && !changed) return task;
    return { ...task, ...patch, ...(changed ? { children } : {}) };
  });
}
