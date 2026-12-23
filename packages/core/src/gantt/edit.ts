import type { WorkCalendar } from './calendar.js';
import { buildGanttModel, type GanttModel, type GanttNode } from './tree.js';
import type { GanttTask } from './types.js';

/** One task while the outline is being rearranged. */
interface Branch {
  task: GanttTask;
  children: Branch[];
}

const toBranch = (node: GanttNode): Branch => ({
  task: node.task,
  children: node.children.map(toBranch),
});

/** True when the list links children to parents with `parentId`. */
const isFlat = (tasks: readonly GanttTask[]): boolean =>
  tasks.some((task) => task.parentId != null);

/** Writes the outline back flat, in outline order. */
function toFlat(branches: Branch[], parentId: string | null): GanttTask[] {
  return branches.flatMap(({ task, children }) => {
    const given = task.parentId == null ? null : String(task.parentId);
    // A nested list left on the task would bring a removed child back.
    const isSame = given === parentId && !task.children;
    const own = isSame ? task : { ...task, parentId };
    if (!isSame) delete own.children;
    return [own, ...toFlat(children, String(task.id))];
  });
}

/** Writes the outline back nested, keeping the objects that did not change. */
function toNested(branches: Branch[]): GanttTask[] {
  return branches.map(({ task, children }) => {
    const next = toNested(children);
    const old = task.children ?? [];
    const isSame =
      task.parentId == null &&
      next.length === old.length &&
      next.every((child, i) => child === old[i]);
    if (isSame) return task;
    const copy: GanttTask = { ...task, children: next };
    delete copy.parentId;
    if (!next.length) delete copy.children;
    return copy;
  });
}

/** The list of siblings that holds a task, with its place in it. */
function findPlace(
  list: Branch[],
  id: string,
  parent?: { list: Branch[]; at: number },
):
  | { list: Branch[]; at: number; parent?: { list: Branch[]; at: number } }
  | undefined {
  for (let at = 0; at < list.length; at++) {
    const branch = list[at]!;
    if (String(branch.task.id) === id) return { list, at, parent };
    const found = findPlace(branch.children, id, { list, at });
    if (found) return found;
  }
  return undefined;
}

/** Applies a change to the outline and returns a new task list of the same shape. */
function rearrange(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  change: (roots: Branch[]) => boolean,
): GanttTask[] | undefined {
  const model: GanttModel = buildGanttModel(tasks, calendar);
  const roots = model.roots.map(toBranch);
  if (!change(roots)) return undefined;
  return isFlat(tasks) ? toFlat(roots, null) : toNested(roots);
}

/** Puts a task after another one, as its sibling; at the end without one. */
export function insertTask(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  task: GanttTask,
  afterId?: string,
): GanttTask[] {
  return rearrange(tasks, calendar, (roots) => {
    const place = afterId === undefined ? undefined : findPlace(roots, afterId);
    const branch = { task, children: [] };
    if (place) place.list.splice(place.at + 1, 0, branch);
    else roots.push(branch);
    return true;
  })!;
}

/** Removes a task with everything under it; returns the ids that went. */
export function removeTask(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  id: string,
): { tasks: GanttTask[]; ids: string[] } | undefined {
  const ids: string[] = [];
  const collect = (branch: Branch) => {
    ids.push(String(branch.task.id));
    branch.children.forEach(collect);
  };
  const next = rearrange(tasks, calendar, (roots) => {
    const place = findPlace(roots, id);
    if (place) place.list.splice(place.at, 1).forEach(collect);
    return Boolean(place);
  });
  return next && { tasks: next, ids };
}

/** Makes a task the last child of the sibling before it. */
export function indentTask(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  id: string,
): GanttTask[] | undefined {
  return rearrange(tasks, calendar, (roots) => {
    const place = findPlace(roots, id);
    if (!place || place.at === 0) return false;
    const [branch] = place.list.splice(place.at, 1);
    place.list[place.at - 1]!.children.push(branch!);
    return true;
  });
}

/** Makes a task the sibling that follows its parent. */
export function outdentTask(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  id: string,
): GanttTask[] | undefined {
  return rearrange(tasks, calendar, (roots) => {
    const place = findPlace(roots, id);
    if (!place?.parent) return false;
    const [branch] = place.list.splice(place.at, 1);
    place.parent.list.splice(place.parent.at + 1, 0, branch!);
    return true;
  });
}
