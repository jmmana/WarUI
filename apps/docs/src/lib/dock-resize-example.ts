/** Live examples of resizing the splits of a real `war-dock-manager`. */
import type { WarDockManager } from '@warlockcode/warui';
import type { DockLayout, DockNode } from '@warlockcode/warui-core';
import { defineKitExample, type KitExtras } from './kit-example.js';

export type { DockLayout, DockNode };

/** A group with one pane, named like it. */
export const pane = (id: string, title: string): DockNode => ({
  type: 'tabs',
  id,
  title,
  activePaneId: `${id}-pane`,
  panes: [{ id: `${id}-pane`, kind: 'tool', title }],
});

/** A split of panes; `sizes` are their shares. */
export const split = (
  id: string,
  orientation: 'horizontal' | 'vertical',
  sizes: number[],
  children: DockNode[],
): DockNode => ({ type: 'split', id, orientation, sizes, children });

/** Sets a layout and gives every new pane some text. */
export function showLayout(dock: WarDockManager, root: DockNode): void {
  dock.layout = { root };
  const walk = (node: DockNode): void => {
    for (const item of node.panes ?? []) {
      if (dock.querySelector(`:scope > [slot="${item.id}"]`)) continue;
      const body = dock.ownerDocument.createElement('p');
      body.slot = item.id;
      body.textContent = `${String(item.title)}: text that a drag must not select.`;
      dock.append(body);
    }
    node.children?.forEach(walk);
  };
  walk(root);
}

/** The share of each child of the outer split, as text. */
export function formatShares(dock: WarDockManager): string {
  const root = dock.getLayout()?.root;
  const sizes = (root?.['sizes'] as number[] | undefined) ?? [];
  return (root?.children ?? [])
    .map(
      (child, i) =>
        `${String(child.title ?? child.id)} ${((sizes[i] ?? 0) * 100).toFixed(1)}%`,
    )
    .join(' | ');
}

/** Builds one resize example over a layout of its own. */
export function dockResizeExample(
  featureId: string,
  title: string,
  description: string,
  layout: () => DockNode,
  extras: KitExtras<WarDockManager> = {},
) {
  return defineKitExample<WarDockManager>({
    tag: 'war-dock-manager',
    react: 'WarDockManager',
    events: [],
    prepare(dock) {
      dock.setAttribute('label', title);
      showLayout(dock, layout());
    },
    show: () => undefined,
  })(featureId, title, description, extras);
}
