import type { WorkCalendar } from './calendar.js';
import { parseDay } from './days.js';
import { spanAt, workingDays } from './span.js';
import type { GanttSpan, GanttTask, GanttTaskType } from './types.js';

/** One task of the model. `start` and `end` are day numbers, `end` exclusive. */
export interface GanttNode extends GanttSpan {
  id: string;
  task: GanttTask;
  type: GanttTaskType;
  parent: GanttNode | undefined;
  children: GanttNode[];
  /** 1 for a root. */
  level: number;
  position: number;
  setSize: number;
  /** Outline number such as `2.1.3`. */
  wbs: string;
  /** `false` when neither the task nor its children give a date. */
  dated: boolean;
  progress: number;
  baseline: GanttSpan | undefined;
}

export interface GanttModel {
  roots: GanttNode[];
  /** Every node in outline order. */
  nodes: GanttNode[];
  byId: Map<string, GanttNode>;
}

/** Makes the empty node of a task. */
function createNode(task: GanttTask): GanttNode {
  return {
    id: String(task.id),
    task,
    type: task.type ?? 'task',
    parent: undefined,
    children: [],
    level: 1,
    position: 1,
    setSize: 1,
    wbs: '',
    dated: false,
    progress: 0,
    baseline: undefined,
    start: 0,
    end: 0,
  };
}

/** Reads nested and `parentId` input into nodes; repeated ids are dropped. */
function collect(tasks: readonly GanttTask[]) {
  const byId = new Map<string, GanttNode>();
  const list: [GanttNode, string | undefined][] = [];
  const visit = (items: readonly GanttTask[], parentId?: string) => {
    for (const task of items) {
      if (!task || byId.has(String(task.id))) continue;
      const node = createNode(task);
      byId.set(node.id, node);
      const given = parentId ?? task.parentId;
      list.push([node, given == null ? undefined : String(given)]);
      if (task.children) visit(task.children, node.id);
    }
  };
  visit(tasks);
  return { byId, list };
}

/** Tells whether `node` is `other` or one of its ancestors. */
function holds(node: GanttNode, other: GanttNode | undefined): boolean {
  for (let p = other; p; p = p.parent) if (p === node) return true;
  return false;
}

/** Joins children to parents; unknown parents and parent loops become roots. */
function link(
  list: [GanttNode, string | undefined][],
  byId: Map<string, GanttNode>,
): GanttNode[] {
  const roots: GanttNode[] = [];
  for (const [node, parentId] of list) {
    const parent = parentId === undefined ? undefined : byId.get(parentId);
    if (!parent || holds(node, parent)) roots.push(node);
    else {
      node.parent = parent;
      parent.children.push(node);
    }
  }
  return roots;
}

/** Numbers the outline and lists the nodes in display order. */
function order(roots: GanttNode[]): GanttNode[] {
  const nodes: GanttNode[] = [];
  const visit = (items: GanttNode[], level: number, prefix: string) => {
    items.forEach((node, index) => {
      node.level = level;
      node.position = index + 1;
      node.setSize = items.length;
      node.wbs = `${prefix}${index + 1}`;
      nodes.push(node);
      visit(node.children, level + 1, `${node.wbs}.`);
    });
  };
  visit(roots, 1, '');
  return nodes;
}

/** Keeps a percentage between 0 and 100. */
export const clampProgress = (value: unknown): number =>
  Math.max(0, Math.min(100, Number(value) || 0));

/** Reads the dates of a task without children. */
function dateLeaf(node: GanttNode, calendar: WorkCalendar): void {
  const { task } = node;
  const first = parseDay(task.start);
  const last = parseDay(task.end);
  const duration = Number.isFinite(task.duration)
    ? Math.max(0, Math.round(task.duration!))
    : undefined;
  if (task.type === 'milestone' || duration === 0) node.type = 'milestone';
  node.progress = clampProgress(task.progress);
  const start = first ?? last;
  if (start === undefined) return;
  node.dated = true;
  node.start = start;
  if (node.type === 'milestone') node.end = start;
  else if (last !== undefined) node.end = Math.max(start, last) + 1;
  else node.end = spanAt(calendar, calendar.ordinal(start), duration ?? 1).end;
}

/** Gives a parent the span of its children and their weighted progress. */
function rollUp(node: GanttNode, calendar: WorkCalendar): void {
  node.type = 'summary';
  let start = Infinity;
  let end = -Infinity;
  let done = 0;
  let total = 0;
  for (const child of node.children) {
    if (!child.dated) continue;
    start = Math.min(start, child.start);
    end = Math.max(end, child.end);
    const weight = workingDays(calendar, child);
    done += child.progress * weight;
    total += weight;
  }
  node.dated = start !== Infinity;
  node.start = node.dated ? start : 0;
  node.end = node.dated ? end : 0;
  node.progress =
    node.task.progress === undefined
      ? Math.round(total ? done / total : 0)
      : clampProgress(node.task.progress);
}

/** The task fields that hold the planned dates. */
export interface GanttBaselineFields {
  start: string;
  end: string;
}

/** Reads the baseline dates of a task. */
function baselineOf(
  task: GanttTask,
  fields: GanttBaselineFields,
): GanttSpan | undefined {
  const start = parseDay(task[fields.start]);
  if (start === undefined) return undefined;
  const last = parseDay(task[fields.end]);
  return { start, end: last === undefined ? start : Math.max(start, last) + 1 };
}

/** A summary without planned dates of its own covers those of its children. */
function rollUpBaseline(node: GanttNode): GanttSpan | undefined {
  const spans = node.children.flatMap((child) => child.baseline ?? []);
  if (!spans.length) return undefined;
  return {
    start: Math.min(...spans.map((span) => span.start)),
    end: Math.max(...spans.map((span) => span.end)),
  };
}

/** Builds the task tree from a flat (`parentId`) or nested (`children`) list. */
export function buildGanttModel(
  tasks: readonly GanttTask[],
  calendar: WorkCalendar,
  fields: GanttBaselineFields = { start: 'baselineStart', end: 'baselineEnd' },
): GanttModel {
  const { byId, list } = collect(tasks ?? []);
  const roots = link(list, byId);
  const nodes = order(roots);
  // Children come after their parent, so walking backwards is bottom-up.
  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i]!;
    if (node.children.length) rollUp(node, calendar);
    else dateLeaf(node, calendar);
    node.baseline =
      baselineOf(node.task, fields) ??
      (node.children.length ? rollUpBaseline(node) : undefined);
  }
  return { roots, nodes, byId };
}

/** The nodes shown: all except those inside a collapsed parent. */
export function visibleNodes(
  model: GanttModel,
  collapsed: ReadonlySet<string>,
): GanttNode[] {
  const rows: GanttNode[] = [];
  const visit = (items: GanttNode[]) => {
    for (const node of items) {
      rows.push(node);
      if (!collapsed.has(node.id)) visit(node.children);
    }
  };
  visit(model.roots);
  return rows;
}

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
