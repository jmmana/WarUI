import type { PivotAxisNode } from './pivot-engine.js';

/** Creates a deep copy of a JSON-compatible value. */
export const createClone = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);



/** The child lists of every node one level above `level`. */
export function getGroupsAtLevel(tree: PivotAxisNode, level: number): PivotAxisNode[][] {
  const groups: PivotAxisNode[][] = [];
  const walk = (n: PivotAxisNode) => {
    if (n.depth === level) groups.push(n.children);
    else n.children.forEach(walk);
  };
  walk(tree);
  return groups;
}
