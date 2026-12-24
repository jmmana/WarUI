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
    path.push(node.id);
  path.reverse();
  if (path.at(-1) !== from) path.push(from);
  return [from, ...path];
}

/**
 * The ids from `from` round to `from` again if a link `from` to `to` closes a
 * loop. A link of a summary holds for everything under it. Each task, and the
 * links of each task and summary, are looked at once.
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
  // A task that was seen brought everything under it along.
  const visit = (node: GanttNode, parent: GanttNode | undefined) => {
    if (before.has(node)) return;
    before.set(node, parent);
    queue.push(node);
    for (const child of node.children) visit(child, parent);
  };
  // The tasks whose own successors were looked at, and so their parents'.
  const asked = new Set<GanttNode>();
  visit(last, undefined);
  for (let at = 0; at < queue.length; at++) {
    const node = queue[at]!;
    if (goal.has(node)) return getPath(before, node, from);
    let own: GanttNode | undefined = node;
    for (; own && !asked.has(own); own = own.parent) {
      asked.add(own);
      for (const id of successors.get(own.id) ?? []) {
        const next = model.byId.get(id);
        if (next) visit(next, node);
      }
    }
  }
  return undefined;
}
