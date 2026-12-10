/** Shared immutable tree helpers for the WarDockManager layout model (#288). */
import type { DockNode, DockPane } from './document-area.js';
import type { DockLayout } from './layout.js';

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function isGroup(node: DockNode): boolean {
  return Array.isArray(node.panes);
}

export function visit(
  node: DockNode,
  fn: (node: DockNode, parent: DockNode | undefined) => void,
  parent?: DockNode,
): void {
  fn(node, parent);
  node.children?.forEach((child) => visit(child, fn, node));
}

/** All roots of a layout: the main root plus every floating window root. */
export function allRoots(layout: DockLayout): DockNode[] {
  const floating = Array.isArray(layout['floating'])
    ? (layout['floating'] as { root?: DockNode }[])
    : [];
  return [layout.root, ...floating.flatMap((w) => (w.root ? [w.root] : []))];
}

export function findPane(
  layout: DockLayout,
  paneId: string,
): { pane: DockPane; group: DockNode } | undefined {
  for (const root of allRoots(layout)) {
    let found: { pane: DockPane; group: DockNode } | undefined;
    visit(root, (node) => {
      const pane = node.panes?.find((p) => p.id === paneId);
      if (pane && !found) found = { pane, group: node };
    });
    if (found) return found;
  }
  return undefined;
}

/** Removes a pane (in a cloned layout). Returns the pane and its new layout. */
export function detachPane(
  layout: DockLayout,
  paneId: string,
): { layout: DockLayout; pane: DockPane } | undefined {
  const next = clone(layout);
  const hit = findPane(next, paneId);
  if (!hit) return undefined;
  const { pane, group } = hit;
  const panes = group.panes as DockPane[];
  const index = panes.indexOf(pane);
  panes.splice(index, 1);
  if (group.activePaneId === paneId) {
    group.activePaneId = (panes[index] ?? panes[index - 1])?.id ?? null;
  }
  return { layout: next, pane };
}

export function getGroup(layout: DockLayout, id: string): DockNode | undefined {
  let found: DockNode | undefined;
  for (const root of allRoots(layout)) {
    visit(root, (n) => {
      if (n.id === id && !found) found = n;
    });
  }
  return found;
}
