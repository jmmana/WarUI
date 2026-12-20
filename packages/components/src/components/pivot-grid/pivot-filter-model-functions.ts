import type { PivotAxisNode } from './pivot-engine.js';

export const clone = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);



/** The child lists of every node one level above `level`. */
export function groupsAtLevel(tree: PivotAxisNode, level: number): PivotAxisNode[][] {
  const groups: PivotAxisNode[][] = [];
  const walk = (n: PivotAxisNode) => {
    if (n.depth === level) groups.push(n.children);
    else n.children.forEach(walk);
  };
  walk(tree);
  return groups;
}
