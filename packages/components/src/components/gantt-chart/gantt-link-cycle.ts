/** The loop a new link would close, to tell it by the names of its tasks. */
import type { GanttModel, GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { WarGanttDependency } from './gantt-types.js';

/** A node and everything under it. */
const getBranch = (node: GanttNode): GanttNode[] => [
  node,
  ...node.children.flatMap(getBranch),
];

/** The successors of every task, by id. */
function getSuccessors(links: readonly WarGanttDependency[]) {
  const successors = new Map<string, string[]>();
  for (const { from, to } of links) {
    const known = successors.get(String(from));
    if (known) known.push(String(to));
    else successors.set(String(from), [String(to)]);
  }
  return successors;
}

/** Walks the search back from where it met the start of the new link. */
function getPath(
  before: Map<GanttNode, GanttNode | undefined>,
  end: GanttNode,
  from: string,
): string[] {
  const path: string[] = [];
  for (let node: GanttNode | undefined = end; node; node = before.get(node))
    path.unshift(node.id);
  if (path.at(-1) !== from) path.push(from);
  return [from, ...path];
}

/**
 * The ids from `from` round to `from` again if a link `from` to `to` closes a
 * loop. A link of a summary holds for everything under it. Visits each task
 * and link once.
 */
export function getCyclePath(
  model: GanttModel,
  links: readonly WarGanttDependency[],
  from: string,
  to: string,
): string[] | undefined {
  const [first, last] = [model.byId.get(from), model.byId.get(to)];
  if (!first || !last) return undefined;
  if (first === last) return [from, from];
  const goal = new Set(getBranch(first));
  const successors = getSuccessors(links);
  const before = new Map<GanttNode, GanttNode | undefined>();
  const queue: GanttNode[] = [];
  const visit = (node: GanttNode, parent: GanttNode | undefined) => {
    for (const item of getBranch(node))
      if (!before.has(item)) {
        before.set(item, parent);
        queue.push(item);
      }
  };
  visit(last, undefined);
  for (let at = 0; at < queue.length; at++) {
    const node = queue[at]!;
    if (goal.has(node)) return getPath(before, node, from);
    for (let own: GanttNode | undefined = node; own; own = own.parent)
      for (const id of successors.get(own.id) ?? []) {
        const next = model.byId.get(id);
        if (next) visit(next, node);
      }
  }
  return undefined;
}
