/** Copy on write that keeps shared objects shared, also through cycles. */
import { createNodeCopy, isEditableObject } from './object-path.js';

type Node = Record<string, unknown>;

const isNode = (value: unknown): value is Node =>
  Array.isArray(value) || isEditableObject(value);

/** Every object below `root`, with the objects that point at each. */
function getParentsOf(root: object): Map<object, Set<object>> {
  const parents = new Map<object, Set<object>>([[root, new Set()]]);
  for (const node of parents.keys())
    for (const key of Object.keys(node)) {
      const child = Object.getOwnPropertyDescriptor(node, key)
        ?.value as unknown;
      if (!isNode(child)) continue;
      if (!parents.has(child)) parents.set(child, new Set());
      parents.get(child)!.add(node);
    }
  return parents;
}

/** The old and new node of every step of a path, from the root. */
function getCopiesOf(
  before: object,
  after: object,
  path: readonly string[],
): Map<object, object> {
  const copies = new Map<object, object>([[before, after]]);
  let old = before as Node;
  let next = after as Node;
  for (const key of path.slice(0, -1)) {
    old = old[key] as Node;
    next = next[key] as Node;
    if (!isNode(old) || !isNode(next)) break;
    copies.set(old, next);
  }
  return copies;
}

/**
 * After one write, points every other reference to a replaced object at its one
 * copy. Without shared objects or cycles, `after` is returned untouched.
 */
export function updateSharedLinks(
  before: object,
  after: object,
  path: readonly string[],
): object {
  const parents = getParentsOf(before);
  const copies = getCopiesOf(before, after, path);
  const shared = [...copies.keys()].some(
    (node) => parents.get(node)!.size > (node === before ? 0 : 1),
  );
  if (!shared) return after;
  const waiting = [...copies.keys()];
  for (const node of waiting)
    for (const parent of parents.get(node)!) {
      if (copies.has(parent)) continue;
      copies.set(parent, createNodeCopy(parent));
      waiting.push(parent);
    }
  for (const [old, copy] of copies)
    for (const key of Object.keys(old)) {
      const child = (old as Node)[key];
      const next = isNode(child) ? copies.get(child) : undefined;
      if (next) (copy as Node)[key] = next;
    }
  return copies.get(before)!;
}
