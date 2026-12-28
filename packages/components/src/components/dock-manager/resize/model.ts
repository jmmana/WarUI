import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { getFloating } from '@warlockcode/warui-core/dock/floating';

/** Every split of a layout, depth first, floating windows last. */
export function getSplits(layout: DockLayout | null): DockNode[] {
  const found: DockNode[] = [];
  const walk = (node: DockNode): void => {
    if (node.type === 'split') found.push(node);
    node.children?.forEach(walk);
  };
  if (layout)
    [layout.root, ...getFloating(layout).map((w) => w.root)].forEach(walk);
  return found;
}

/** Every splitter in the order they are drawn, as split position and index. */
export function getSplitters(
  layout: DockLayout | null,
): { order: number; index: number }[] {
  const splits = getSplits(layout);
  const found: { order: number; index: number }[] = [];
  const walk = (node: DockNode): void => {
    node.children?.forEach((child, i) => {
      walk(child);
      if (node.type === 'split' && i < (node.children?.length ?? 0) - 1)
        found.push({ order: splits.indexOf(node), index: i });
    });
  };
  if (layout) walk(layout.root);
  return found;
}

/** The id of a split, or its position when the layout gives it none. */
export function getSplitId(node: DockNode, order: number): string {
  return node.id ?? `split-${order}`;
}

/**
 * What tells one split from another: its id and what it holds. Unlike its
 * position, it stays with the split when others are added or removed.
 */
export function getSplitKey(node: DockNode): string {
  const name = (child: DockNode): string =>
    child.id ??
    child.panes?.map((pane) => pane.id).join() ??
    child.children?.map(name).join() ??
    '';
  return JSON.stringify([node.id, node.children?.map(name)]);
}

/** The share of each child of a split. */
export function getShares(node: DockNode): number[] {
  const sizes = (node['sizes'] as number[] | undefined) ?? [];
  const count = node.children?.length ?? 0;
  return Array.from({ length: count }, (_, i) => sizes[i] ?? 1 / count);
}
