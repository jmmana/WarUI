import { treeStr, TreeModel, type TreeNode, nodeState } from './tree-model.js';

export const TREE_OPERATORS: Record<string, readonly string[]> = {
  text: [
    'contains',
    'notContains',
    'equals',
    'notEqual',
    'startsWith',
    'endsWith',
    'blank',
    'notBlank',
  ],
  number: [
    'equals',
    'notEqual',
    'gt',
    'gte',
    'lt',
    'lte',
    'between',
    'blank',
    'notBlank',
  ],
  date: [
    'equals',
    'notEqual',
    'before',
    'after',
    'between',
    'blank',
    'notBlank',
  ],
  boolean: ['equals', 'blank', 'notBlank'],
  enum: ['equals', 'notEqual', 'in', 'blank', 'notBlank'],
};

/** Natural-number aware comparison, for use as a column comparator. */
export const treeNaturalComparator = (a: unknown, b: unknown): number =>
  String(a).localeCompare(String(b), undefined, { numeric: true });

export const str = (v: unknown): string => treeStr(v ?? '');

export const isNull = (v: unknown): boolean =>
  v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v));

export const DAY = 86_400_000;

/** Collects every node of the tree in document order. */
export function collectAllNodes(model: TreeModel) {
  const all: TreeNode[] = [];
  const walk = (list: readonly TreeNode[]) => {
    const stack = [...list].reverse();
    while (stack.length) {
      const n = stack.pop()!;
      all.push(n);
      const kids = nodeState(n).children;
      for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
    }
  };
  walk(model.roots);
  return all;
}
