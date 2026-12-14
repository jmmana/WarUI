/** Partial save/restore (DOCK-A01-F18, #288). */
import { DockLayoutError, type DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import { allRoots, clone, visit } from './tree.js';

export type SubtreePosition =
  'replace' | 'left' | 'right' | 'top' | 'bottom' | 'tab';
export type IdConflict = 'regenerate' | 'replace' | 'skip' | 'error';

export function exportSubtree(layout: DockLayout, nodeId: string): DockNode {
  for (const r of allRoots(layout)) {
    let hit: DockNode | undefined;
    visit(r, (n) => {
      if (n.id === nodeId && !hit) hit = n;
    });
    if (hit) return clone(hit);
  }
  throw new DockLayoutError(`Unknown node: ${nodeId}`);
}

function ids(node: DockNode): string[] {
  const out: string[] = [];
  visit(node, (n) => {
    if (n.id) out.push(n.id);
    n.panes?.forEach((p) => out.push(p.id));
  });
  return out;
}

export function importSubtree(
  layout: DockLayout,
  fragment: DockNode,
  target: { nodeId: string; position: SubtreePosition },
  options: { onIdConflict?: IdConflict } = {},
): DockLayout {
  const mode = options.onIdConflict ?? 'regenerate';
  let frag = clone(fragment);
  const existing = new Set<string>();
  allRoots(layout).forEach((r) => ids(r).forEach((i) => existing.add(i)));
  const clash = ids(frag).filter((i) => existing.has(i));
  if (clash.length > 0) {
    if (mode === 'error') throw new DockLayoutError(`Id conflict: ${clash[0]}`);
    if (mode === 'skip') return clone(layout);
    if (mode === 'regenerate') {
      let n = 0;
      const fresh = (id: string) => {
        let c = `${id}-imported-${++n}`;
        while (existing.has(c)) c = `${id}-imported-${++n}`;
        existing.add(c);
        return c;
      };
      visit(frag, (node) => {
        if (node.id && clash.includes(node.id)) node.id = fresh(node.id);
        node.panes?.forEach((p) => {
          if (clash.includes(p.id)) p.id = fresh(p.id);
        });
      });
    }
  }
  const out = clone(layout);
  let done = false;
  const place = (node: DockNode, parent: DockNode | undefined): DockNode => {
    if (node.id !== target.nodeId || done) return node;
    done = true;
    if (target.position === 'replace') return frag;
    if (target.position === 'tab') {
      if (!node.panes || !frag.panes)
        throw new DockLayoutError('tab import needs two tab groups');
      node.panes.push(...frag.panes);
      return node;
    }
    const horizontal =
      target.position === 'left' || target.position === 'right';
    const first = target.position === 'left' || target.position === 'top';
    void parent;
    return {
      type: 'split',
      id: `${node.id}-split`,
      orientation: horizontal ? 'horizontal' : 'vertical',
      sizes: [0.5, 0.5],
      children: first ? [frag, node] : [node, frag],
    };
  };
  const rewrite = (node: DockNode, parent?: DockNode): DockNode => {
    const mapped = place(node, parent);
    if (mapped === node && node.children)
      node.children = node.children.map((c) => rewrite(c, node));
    return mapped;
  };
  out.root = rewrite(out.root);
  if (!done) throw new DockLayoutError(`Unknown target: ${target.nodeId}`);
  frag = out.root;
  return out;
}
