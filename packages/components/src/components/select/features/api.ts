/** api: optional public tree methods of the select; loaded on first use. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */

import type { WarSelectTreeStrategy } from '../select-tree.js';

/** The component instance; its private members are read here. */
type Host = HTMLElement & Record<string, any>;

export function expandAll(h: Host): void {
  h.expandedValues = [...h.nodes.values()]
    .filter((node) => node.children.length)
    .map((node) => node.value);
  h.refreshTree();
}

export function collapseAll(h: Host): void {
  h.expandedValues = [];
  h.refreshTree();
}

export function revealValue(h: Host, value?: unknown): void {
  const wanted =
    value !== undefined
      ? [value]
      : h.multiple
        ? h.list
        : [h.getValue()];
  const open = new Set(h.expandedValues ?? []);
  for (const target of wanted)
    for (let n = h.nodes.get(target)?.parent; n; n = n.parent)
      open.add(n.value);
  h.expandedValues = [...open];
  h.refreshTree();
}

export function getTreeValue(h: Host, strategy: WarSelectTreeStrategy = 'all'): unknown[] {
  const chosen = h.multiple ? h.list : [h.getValue()];
  if (strategy === 'all') return chosen;
  return chosen.filter((value: unknown) => {
    const node = h.nodes.get(value);
    if (!node) return true;
    if (strategy === 'leaf') return !node.children.length && !node.lazy;
    return !node.parent || !h.chosen(node.parent.value);
  });
}
