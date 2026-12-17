import { type TreeNode, nodeState } from './tree-model.js';
import type { TreeDropPosition } from './tree-dnd-types.js';
import { TreeDndState } from './tree-dnd-state.js';

/** Node lookups, drop position and destination of a move. */
export abstract class TreeDndGeometry extends TreeDndState {
  // ------------------------------------------------------------- lookups

  node(id: string): TreeNode | undefined {
    return this.grid.model.getNode(id);
  }

  isDescendantOf(id: string, ancestorId: string): boolean {
    for (let n = this.node(id)?.parent; n; n = n.parent)
      if (n.id === ancestorId) return true;
    return false;
  }

  getNodeIndex(id: string): number {
    const n = this.node(id);
    if (!n) return -1;
    return this.siblings(n.parent).indexOf(n);
  }

  getNodeLevel(id: string): number {
    let level = 0;
    for (let n = this.node(id); n; n = n.parent) level++;
    return level;
  }

  protected siblings(parent: TreeNode | undefined): TreeNode[] {
    return parent
      ? [...nodeState(parent).children]
      : [...this.grid.getRootNodes()];
  }

  protected height(n: TreeNode): number {
    let h = 1;
    for (const c of nodeState(n).children) h = Math.max(h, 1 + this.height(c));
    return h;
  }

  protected dedupe(ids: readonly string[]): TreeNode[] {
    const set = new Set(ids);
    const out: TreeNode[] = [];
    for (const id of ids) {
      const n = this.node(id);
      if (!n) continue;
      if (this.g.dedupeDescendants !== false) {
        let skip = false;
        for (let p = n.parent; p; p = p.parent) if (set.has(p.id)) skip = true;
        if (skip) continue;
      }
      if (!out.includes(n)) out.push(n);
    }
    // keep the visual order
    const order = new Map<string, number>();
    let i = 0;
    this.grid.forEachNode((n) => order.set(n.id, i++));
    return out.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }

  getDraggedNodes(): TreeNode[] {
    return [...this.dragged];
  }

  // ----------------------------------------------------------- positions

  ratio(): number {
    const r = this.g.dropZoneRatio ?? 0.25;
    return Math.min(0.5, Math.max(0, r));
  }

  /** Maps a vertical fraction (0 top, 1 bottom) of a row to a position. */
  getDropPosition(
    targetId: string,
    fraction: number,
    touch = false,
  ): TreeDropPosition {
    const target = this.node(targetId);
    const r = touch ? (this.g.touchDropZoneRatio ?? 0.4) : this.ratio();
    const canInside =
      this.g.allowDropInside !== false &&
      (this.g.allowDropInsideLeaves !== false ||
        this.grid.model.isExpandable(target!));
    if (fraction < r) return 'before';
    if (fraction > 1 - r) return 'after';
    if (canInside) return 'inside';
    return fraction < 0.5 ? 'before' : 'after';
  }

  protected destination(
    nodes: TreeNode[],
    target: TreeNode,
    position: TreeDropPosition,
  ): { parent: TreeNode | undefined; index: number } {
    if (position === 'inside') {
      const kids = this.siblings(target).filter((k) => !nodes.includes(k));
      return {
        parent: target,
        index: this.g.insideInsertPosition === 'first' ? 0 : kids.length,
      };
    }
    const parent = target.parent;
    const list = this.siblings(parent).filter((k) => !nodes.includes(k));
    let at = list.indexOf(target);
    if (this.grid.query.filterActive() && this.g.filteredSiblingPlacement) {
      const vis = this.grid.query.view()?.visible;
      if (vis) {
        if (
          position === 'after' &&
          this.g.filteredSiblingPlacement === 'afterHidden'
        )
          while (at + 1 < list.length && !vis.has(list[at + 1]!.id)) at++;
        if (
          position === 'before' &&
          this.g.filteredSiblingPlacement === 'beforeHidden'
        )
          while (at - 1 >= 0 && !vis.has(list[at - 1]!.id)) at--;
      }
    }
    return { parent, index: position === 'before' ? at : at + 1 };
  }
}
