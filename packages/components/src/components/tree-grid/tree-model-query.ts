import { TreeNode, nodeState } from './tree-node.js';
import { read } from './tree-model-support.js';
import { TreeModelPath } from './tree-model-path.js';

/** Node lookups, laziness checks and dirty marking. */
export abstract class TreeModelQuery extends TreeModelPath {
  // ------------------------------------------------------------ leaf logic

  isLazy(node: TreeNode): boolean {
    const s = nodeState(node);
    return (
      !!this.opt.loadChildren && s.loadState !== 'loaded' && !s.children.length
    );
  }

  isLeafNode(node: TreeNode): boolean {
    const o = this.opt;
    const s = nodeState(node);
    if (s.synthetic && s.children.length) return false;
    if (o.isLeaf) return !!o.isLeaf(s.row, node.level);
    if (
      o.loadChildren &&
      s.loadState === 'loaded' &&
      !s.children.length &&
      !s.slots
    )
      return true;
    if (o.loadChildrenRange && o.childCountField)
      return !(Number(read(s.row, o.childCountField)) > 0);
    if (o.hasChildren) {
      const v = o.hasChildren(s.row);
      if (typeof v === 'boolean') return !v;
      if (v !== undefined)
        this.host.warn(
          'hasChildren returned a non-boolean value; it is coerced.',
        );
      if (v !== undefined) return !v;
    }
    if (o.hasChildrenField) {
      const v = read(s.row, o.hasChildrenField);
      if (v !== undefined) return !v;
    }
    if (s.children.length) return false;
    if (o.loadChildren) {
      if (s.loadState === 'loaded') return s.children.length === 0;
      if (s.loadState === 'error' || s.loadState === 'loading') return false;
      if (
        o.childCountField &&
        typeof read(s.row, o.childCountField) === 'number'
      )
        return (read(s.row, o.childCountField) as number) <= 0;
      return false;
    }
    if (s.hasArray && o.emptyChildrenAsLeaf === false) return false;
    return true;
  }

  isExpandable(node: TreeNode): boolean {
    return !this.isLeafNode(node);
  }

  // ----------------------------------------------------------- traversal

  getNode(id: string): TreeNode | undefined {
    return this.nodes.get(String(id));
  }

  forEachNode(cb: (node: TreeNode) => void): void {
    for (const root of this.roots) this.walkSubtree(root, (n) => (cb(n), true));
  }

  /** Depth-first; a callback that returns false stops the walk. */
  walkSubtree(start: TreeNode, cb: (node: TreeNode) => boolean | void): void {
    const stack = [start];
    while (stack.length) {
      const n = stack.pop()!;
      if (cb(n) === false) return;
      const kids = nodeState(n).children;
      for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
    }
  }

  findNodes(pred: (node: TreeNode) => boolean): TreeNode[] {
    const out: TreeNode[] = [];
    this.forEachNode((n) => {
      if (pred(n)) out.push(n);
    });
    return out;
  }

  getAncestors(id: string): TreeNode[] {
    const out: TreeNode[] = [];
    for (let p = this.nodes.get(String(id))?.parent; p; p = p.parent)
      out.unshift(p);
    return out;
  }

  protected markDirty(node: TreeNode): void {
    for (let n: TreeNode | undefined = node; n; n = nodeState(n).parent)
      this.dirtyAggregates.add(nodeState(n).id);
  }

  protected touch(): void {
    this.ver++;
    this.host.changed();
  }

  protected flatKey(): string {
    return `${this.rev}|${this.expanded.ver}|${this.viewVersion?.() ?? ''}|${this.view ? 1 : 0}`;
  }
}
