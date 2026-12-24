import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import { getSplitId, getSplits } from './model.js';
import { getResizeHost, measureSplit, type ResizeSource } from './session.js';
import { getChild, type SplitChild } from './units.js';

/** The child a splitter collapses, or null when neither can collapse. */
export function getTarget(node: DockNode, index: number): number | null {
  const list = node['splitters'] as { collapseTarget?: string }[] | undefined;
  const side = list?.[index]?.collapseTarget;
  const wanted =
    side === 'before'
      ? [index]
      : side === 'after'
        ? [index + 1]
        : [index, index + 1];
  return wanted.find((i) => getChild(node, i).collapsible) ?? null;
}

/** Where a child with this node id sits. */
export function getPane(
  host: WarDockManager,
  nodeId: string,
): { order: number; index: number } | null {
  const splits = getSplits(getResizeHost(host).current);
  for (const [order, node] of splits.entries()) {
    const index = node.children?.findIndex((c) => c.id === nodeId) ?? -1;
    if (index >= 0) return { order, index };
  }
  return null;
}

/**
 * Collapses or expands one child of a split. `war-before-collapse` or
 * `war-before-expand` may refuse it. Resolves with true when it changed.
 */
export async function toggleCollapsed(
  host: WarDockManager,
  order: number,
  index: number,
  collapsed: boolean,
  source: ResizeSource,
): Promise<boolean> {
  const node = getSplits(getResizeHost(host).current)[order];
  const child = node && getChild(node, index);
  if (!node || !child?.collapsible || !!child.collapsed === collapsed)
    return false;
  const name = collapsed ? 'collapse' : 'expand';
  const detail = {
    splitId: getSplitId(node, order),
    index,
    nodeId: node.children?.[index]?.id,
    source,
    pixelsBefore: measureSplit(host, order).pixels,
  };
  const emit = (type: string, more = {}): boolean =>
    host.dispatchEvent(
      new CustomEvent(type, {
        bubbles: true,
        composed: true,
        cancelable: type.startsWith('war-before'),
        detail: { ...detail, ...more },
      }),
    );
  if (!emit(`war-before-${name}`)) return false;
  getResizeHost(host).edit((layout) => {
    const options = getSplits(layout)[order]?.children?.[index] as unknown as
      SplitChild | undefined;
    if (options && collapsed) options.collapsed = true;
    else delete options?.collapsed;
    return layout;
  });
  await host.updateComplete;
  emit(`war-${name}`, { pixelsAfter: measureSplit(host, order).pixels });
  return true;
}
