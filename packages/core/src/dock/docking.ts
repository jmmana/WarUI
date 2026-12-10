/** Docking a pane next to or into a tab group (DOCK-A04). Pure functions. */
import { DockLayoutError, type DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import { clone, detachPane } from './tree.js';

export type DockZone = 'center' | 'left' | 'right' | 'top' | 'bottom';

function findWithParent(
  node: DockNode,
  id: string,
  parent?: DockNode,
): { node: DockNode; parent: DockNode | undefined } | undefined {
  if (node.id === id) return { node, parent };
  for (const child of node.children ?? []) {
    const hit = findWithParent(child, id, node);
    if (hit) return hit;
  }
  return undefined;
}

function prune(node: DockNode): DockNode | null {
  if (node.type === 'split') {
    const kept: DockNode[] = [];
    const sizes: number[] = [];
    const old = (node['sizes'] as number[] | undefined) ?? [];
    (node.children ?? []).forEach((child, i) => {
      const next = prune(child);
      if (next) {
        kept.push(next);
        sizes.push(old[i] ?? 1 / (node.children?.length ?? 1));
      }
    });
    if (kept.length === 0) return null;
    if (kept.length === 1) return kept[0] ?? null;
    const total = sizes.reduce((a, b) => a + b, 0) || 1;
    return { ...node, children: kept, sizes: sizes.map((s) => s / total) };
  }
  if (node.type === 'tabs' && (node.panes?.length ?? 0) === 0) return null;
  return node;
}

/**
 * Moves a pane into the target group (`center`, optionally at `index`) or
 * docks it in a new group beside it. Groups left empty are removed, except
 * document areas. Returns the same layout when the move is a no-op.
 */
export function dockAt(
  layout: DockLayout,
  paneId: string,
  targetGroupId: string,
  zone: DockZone,
  index?: number,
): DockLayout {
  const detached = detachPane(layout, paneId);
  if (!detached) throw new DockLayoutError(`Unknown pane: ${paneId}`);
  const next = detached.layout;
  const target = findWithParent(next.root, targetGroupId);
  if (!target?.node.panes) {
    throw new DockLayoutError(`Unknown target group: ${targetGroupId}`);
  }
  if (zone === 'center') {
    const panes = target.node.panes;
    const at = Math.min(Math.max(index ?? panes.length, 0), panes.length);
    const before = clone(layout);
    panes.splice(at, 0, detached.pane);
    target.node.activePaneId = paneId;
    const same = JSON.stringify(before.root) === JSON.stringify(next.root);
    return same ? layout : { ...next, root: prune(next.root) ?? next.root };
  }
  const group: DockNode = {
    type: 'tabs',
    id: `group-${paneId}`,
    activePaneId: paneId,
    panes: [detached.pane],
  };
  const orientation =
    zone === 'left' || zone === 'right' ? 'horizontal' : 'vertical';
  const first = zone === 'left' || zone === 'top';
  const parent = target.parent;
  if (
    parent?.type === 'split' &&
    parent['orientation'] === orientation &&
    parent.children
  ) {
    const at = parent.children.indexOf(target.node);
    const sizes = [...((parent['sizes'] as number[] | undefined) ?? [])];
    const half = (sizes[at] ?? 1 / parent.children.length) / 2;
    sizes[at] = half;
    parent.children.splice(first ? at : at + 1, 0, group);
    sizes.splice(first ? at : at + 1, 0, half);
    parent['sizes'] = sizes;
  } else {
    const wrapper: DockNode = {
      type: 'split',
      id: `split-${paneId}`,
      orientation,
      sizes: [0.5, 0.5],
      children: first ? [group, target.node] : [target.node, group],
    };
    if (parent?.children)
      parent.children[parent.children.indexOf(target.node)] = wrapper;
    else next.root = wrapper;
  }
  return { ...next, root: prune(next.root) ?? next.root };
}
