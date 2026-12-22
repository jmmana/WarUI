import { isQueryGroup } from './rules.js';
import type { QueryGroup, QueryNode } from './types.js';
import { getQueryDepth } from './validate.js';

/** Item indexes from the root group to a node. */
export type QueryPath = readonly number[];

/** The node at a path, or undefined. */
export function getQueryNode(
  root: QueryGroup,
  path: QueryPath,
): QueryNode | undefined {
  let node: QueryNode | undefined = root;
  for (const index of path)
    node = node && isQueryGroup(node) ? node.items[index] : undefined;
  return node;
}

/** A new tree where the items of the group at `path` are replaced by `change(items)`. */
function changeItems(
  root: QueryGroup,
  path: QueryPath,
  change: (items: QueryNode[]) => void,
): QueryGroup {
  const [index, ...rest] = path;
  const items = [...root.items];
  if (index === undefined) change(items);
  else items[index] = changeItems(items[index] as QueryGroup, rest, change);
  return { ...root, items };
}

/** A new tree with the node at `path` replaced. An empty path replaces the root. */
export function setQueryNode(
  root: QueryGroup,
  path: QueryPath,
  node: QueryNode,
): QueryGroup {
  if (!path.length) return node as QueryGroup;
  return changeItems(root, path.slice(0, -1), (items) => {
    items[path[path.length - 1]!] = node;
  });
}

/** A new tree with `node` inserted in the group at `parent`. */
export const insertQueryNode = (
  root: QueryGroup,
  parent: QueryPath,
  index: number,
  node: QueryNode,
): QueryGroup =>
  changeItems(root, parent, (items) => void items.splice(index, 0, node));

/** A new tree without the node at `path`. */
export const removeQueryNode = (
  root: QueryGroup,
  path: QueryPath,
): QueryGroup =>
  changeItems(
    root,
    path.slice(0, -1),
    (items) => void items.splice(path[path.length - 1]!, 1),
  );

/** Where a moved node ends up, and the new tree. */
export interface QueryMove {
  readonly query: QueryGroup;
  readonly path: QueryPath;
}

/**
 * Moves a node so that it sits at `index` of the group at `parent`, both read
 * from the tree before the move. Returns undefined when nothing can move.
 */
export function moveQueryNode(
  root: QueryGroup,
  from: QueryPath,
  parent: QueryPath,
  index: number,
  maxDepth: number,
): QueryMove | undefined {
  const node = getQueryNode(root, from);
  if (!node || !from.length) return undefined;
  if (from.every((step, i) => parent[i] === step)) return undefined;
  if (parent.length + 1 + getQueryDepth(node) > maxDepth) return undefined;
  const depth = from.length - 1;
  const sameBranch = from
    .slice(0, depth)
    .every((step, i) => parent[i] === step);
  const target = [...parent];
  let at = index;
  if (sameBranch && parent.length > depth && parent[depth]! > from[depth]!)
    target[depth]! -= 1;
  if (sameBranch && parent.length === depth && index > from[depth]!) at -= 1;
  const path = [...target, at];
  if (path.join() === from.join()) return undefined;
  const removed = removeQueryNode(root, from);
  return { query: insertQueryNode(removed, target, at, node), path };
}

/**
 * One keyboard step up (-1) or down (1): swaps with the neighbour, enters a
 * neighbouring group, or leaves the group at its edge.
 */
export function stepQueryNode(
  root: QueryGroup,
  path: QueryPath,
  step: -1 | 1,
  maxDepth: number,
): QueryMove | undefined {
  const node = getQueryNode(root, path);
  if (!node || !path.length) return undefined;
  const parent = path.slice(0, -1);
  const index = path[path.length - 1]!;
  const group = getQueryNode(root, parent) as QueryGroup;
  const neighbour = group.items[index + step];
  if (neighbour && isQueryGroup(neighbour)) {
    const inside = [...parent, index + step];
    const at = step < 0 ? neighbour.items.length : 0;
    const move = moveQueryNode(root, path, inside, at, maxDepth);
    if (move) return move;
  }
  if (neighbour) {
    const at = step < 0 ? index - 1 : index + 2;
    return moveQueryNode(root, path, parent, at, maxDepth);
  }
  if (!parent.length) return undefined;
  const outer = parent[parent.length - 1]! + (step < 0 ? 0 : 1);
  return moveQueryNode(root, path, parent.slice(0, -1), outer, maxDepth);
}
