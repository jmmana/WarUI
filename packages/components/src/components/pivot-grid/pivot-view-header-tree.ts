import { type PivotAxisNode, getMemberPathKey } from './pivot-engine.js';

/** Header tree for the API. */
export interface WarPivotGridHeaderTreeNode {
  label: string;
  path: string[];
  level: string;
  expanded: boolean;
  children: WarPivotGridHeaderTreeNode[];
}


export function headerTree(
  node: PivotAxisNode,
  isExpanded: (path: readonly string[]) => boolean,
  visibleOnly: boolean,
): WarPivotGridHeaderTreeNode[] {
  return node.children.map((c) => {
    const expanded = c.children.length > 0 && isExpanded(c.path);
    return {
      label: c.label,
      path: c.path,
      level: c.level,
      expanded,
      children:
        !visibleOnly || expanded ? headerTree(c, isExpanded, visibleOnly) : [],
    };
  });
}


/** Members of a level (0-based) that have children. */
export function membersAtLevel(
  tree: PivotAxisNode,
  level: number,
): PivotAxisNode[] {
  const out: PivotAxisNode[] = [];
  const walk = (n: PivotAxisNode) => {
    for (const c of n.children) {
      if (c.depth - 1 === level && c.children.length) out.push(c);
      walk(c);
    }
  };
  walk(tree);
  return out;
}


export const pathOfKey = (key: string): string[] =>
  key ? key.split('\u0000').slice(1) : [];


export const keyOfPath = getMemberPathKey;
