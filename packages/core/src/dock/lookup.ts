/** Stable ids and node lookup (DOCK-A01-F06, #288). */
import type { DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import { allRoots, visit } from './tree.js';

export function getNode(layout: DockLayout, id: string): DockNode | undefined {
  return findNodes(layout, (n) => n.id === id)[0];
}

export function hasNode(layout: DockLayout, id: string): boolean {
  return getNode(layout, id) !== undefined;
}

export function findNodes(
  layout: DockLayout,
  predicate: (node: DockNode) => boolean,
): DockNode[] {
  const found: DockNode[] = [];
  for (const root of allRoots(layout)) {
    visit(root, (n) => {
      if (predicate(n)) found.push(n);
    });
  }
  return found;
}

/** Ids from the root down to the node (inclusive), or undefined. */
export function getNodePath(
  layout: DockLayout,
  id: string,
): string[] | undefined {
  const search = (node: DockNode, trail: string[]): string[] | undefined => {
    const here = node.id ? [...trail, node.id] : trail;
    if (node.id === id) return here;
    for (const child of node.children ?? []) {
      const hit = search(child, here);
      if (hit) return hit;
    }
    return undefined;
  };
  for (const root of allRoots(layout)) {
    const hit = search(root, []);
    if (hit) return hit;
  }
  return undefined;
}

/** Deterministic id generator; never reuses an existing id. */
export function createIdGenerator(
  existing: Iterable<string> = [],
  prefix = 'node',
): (hint?: string) => string {
  const used = new Set(existing);
  let counter = 0;
  return (hint) => {
    const base = hint ?? prefix;
    let id = hint && !used.has(hint) ? hint : `${base}-${++counter}`;
    while (used.has(id)) id = `${base}-${++counter}`;
    used.add(id);
    return id;
  };
}

/** Assigns ids to every node and pane lacking one. */
export function assignIds(
  layout: DockLayout,
  generate?: (hint?: string) => string,
): DockLayout {
  const copy = JSON.parse(JSON.stringify(layout)) as DockLayout;
  const used: string[] = [];
  for (const root of allRoots(copy)) {
    visit(root, (n) => {
      if (n.id) used.push(n.id);
      n.panes?.forEach((p) => used.push(p.id));
    });
  }
  const gen = generate ?? createIdGenerator(used);
  for (const root of allRoots(copy)) {
    visit(root, (n) => {
      if (!n.id) n.id = gen(n.type);
    });
  }
  return copy;
}
