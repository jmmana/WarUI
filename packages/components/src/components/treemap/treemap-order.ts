import type { WarHierarchyNode } from '../chart-kit/hierarchy.js';

/** Nodes with a value, in their first order when `stable`. */
export function getOrderedTiles(
  list: WarHierarchyNode[],
  order: Map<string, number> | undefined,
): WarHierarchyNode[] {
  const own = list.filter((n) => n.value > 0);
  if (!order) return own;
  for (const n of own) if (!order.has(n.key)) order.set(n.key, order.size);
  return own.sort((a, b) => order.get(a.key)! - order.get(b.key)!);
}
