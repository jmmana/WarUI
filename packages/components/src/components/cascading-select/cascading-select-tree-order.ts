import type { CascadingNode, CascadingTreeConfig } from './cascading-select-tree-types.js';

/** Resolve lazy, leaf and selectable flags for every node. */
export function resolveNodeFlags(items: CascadingNode[], config: CascadingTreeConfig): void {
  for (const node of items) {
    node.lazy =
      !node.leaf && node.children.length === 0 && node.raw['isLeaf'] === false;
    if (node.children.length > 0) node.leaf = false;
    const levelOk = config.selectableLevels
      ? config.selectableLevels.includes(node.level)
      : true;
    const leafOk = config.leafOnly
      ? node.children.length === 0 && !node.lazy
      : true;
    node.selectable = levelOk && leafOk;
    resolveNodeFlags(node.children, config);
  }
}

/** Sort every sibling list by the configured comparator or label. */
export function applyNodeSort(roots: CascadingNode[], config: CascadingTreeConfig): void {
  const collator = new Intl.Collator(config.locale, {
    numeric: config.numericSort ?? false,
  });
  const compare =
    typeof config.sort === 'function'
      ? config.sort
      : (a: CascadingNode, b: CascadingNode) =>
          collator.compare(a.label, b.label);
  const order = (items: CascadingNode[]) => {
    items.sort(compare);
    for (const node of items) order(node.children);
  };
  order(roots);
}
