import type { TreeCheckState, Snap } from './tree-selection-types.js';
import { type TreeNode, nodeState, type TreeRow } from './tree-model.js';
import { TreeSelectionBase } from './tree-selection-base.js';

/** Selection queries, visible sets and check propagation. */
export abstract class TreeSelectionQuery extends TreeSelectionBase {
  getCheckState(id: string): TreeCheckState {
    const node = this.grid.model.getNode(String(id));
    if (!node || this.mode === 'none') return 'unchecked';
    const key = `${this.grid.model.rev}:${this.version}:${this.grid.query.version}`;
    if (key !== this.memoKey) {
      this.memoKey = key;
      this.memo.clear();
    }
    return this.derive(this.snap(), node, this.memo);
  }



  isSelected(id: string): boolean {
    return this.getCheckState(id) === 'checked';
  }



  indeterminateKeys(): string[] {
    const out: string[] = [];
    this.grid.model.forEachNode((n) => {
      if (this.getCheckState(n.id) === 'indeterminate') out.push(n.id);
    });
    return out;
  }




  protected resolve(s: Snap): Set<string> {
    const out = new Set<string>();
    const memo = new Map<string, TreeCheckState>();
    this.grid.model.forEachNode((n) => {
      if (this.derive(s, n, memo) === 'checked') out.add(n.id);
    });
    return out;
  }




  protected visibleSet(): Set<string> | undefined {
    return this.grid.query.view()?.visible;
  }




  getSelectedKeys(options: { includeHidden?: boolean } = {}): string[] {
    const hide =
      options.includeHidden === false ||
      (options.includeHidden === undefined &&
        this.g.selectionFilterPolicy === 'keepButExcludeFromActions');
    const vis = hide ? this.visibleSet() : undefined;
    const out: string[] = [];
    for (const id of this.resolve(this.snap()))
      if (!vis || vis.has(id)) out.push(id);
    return out;
  }



  getSelectedRows(options: { includeHidden?: boolean } = {}): unknown[] {
    return this.getSelectedKeys(options).map(
      (k) => this.grid.model.getNode(k)!.row,
    );
  }



  getSelectionCounts(): { selected: number; hidden: number } {
    const vis = this.visibleSet();
    const keys = this.resolve(this.snap());
    let hidden = 0;
    if (vis) for (const k of keys) if (!vis.has(k)) hidden++;
    return { selected: keys.size, hidden };
  }



  getSelectionModel() {
    return {
      all: this.all,
      cascading: this.cascading,
      includedKeys: [...this.inc],
      excludedKeys: [...this.exc],
    };
  }



  getSelectedDescendantCount(id: string): number {
    const node = this.grid.model.getNode(id);
    if (!node) return 0;
    let n = 0;
    this.grid.model.walkSubtree(node, (d) => {
      if (d !== node && this.getCheckState(d.id) === 'checked') n++;
    });
    return n;
  }




  // ------------------------------------------------------------ changes

  protected under(id: string, node: TreeNode): boolean {
    const n = this.grid.model.getNode(id);
    for (let p: TreeNode | undefined = n; p; p = nodeState(p).parent)
      if (p === node) return true;
    return false;
  }




  protected setChecked(
    s: Snap,
    node: TreeNode,
    on: boolean,
    cascade: boolean,
  ): void {
    if (!this.selectable(node)) return;
    const id = nodeState(node).id;
    if (cascade && this.down) {
      for (const k of [...s.inc]) if (this.under(k, node)) s.inc.delete(k);
      for (const k of [...s.exc]) if (this.under(k, node)) s.exc.delete(k);
      const above = nodeState(node).parent;
      const eff = above ? this.decision(s, above) : s.all;
      if (on && !eff) s.inc.add(id);
      else if (!on && eff) s.exc.add(id);
    } else if (this.down) {
      s.exc.delete(id);
      s.inc.delete(id);
      const above = nodeState(node).parent;
      const eff = above ? this.decision(s, above) : s.all;
      if (on) {
        s.inc.add(id);
        for (const k of nodeState(node).children) s.exc.add(nodeState(k).id);
      } else if (eff) s.exc.add(id);
    } else if (on) {
      s.inc.add(id);
      s.exc.delete(id);
    } else {
      s.inc.delete(id);
      if (s.all) s.exc.add(id);
    }
  }




  protected diff(prev: Snap, next: Snap) {
    let cache: { added: string[]; removed: string[] } | undefined;
    const compute = () => {
      if (cache) return cache;
      const before = this.resolve(prev);
      const after = this.resolve(next);
      cache = {
        added: [...after].filter((k) => !before.has(k)),
        removed: [...before].filter((k) => !after.has(k)),
      };
      return cache;
    };
    return {
      get added() {
        return compute().added;
      },
      get removed() {
        return compute().removed;
      },
    };
  }




  protected rowsList(): TreeRow[] {
    return this.grid.getRows().filter((r) => r.kind === 'node');
  }




  // ------------------------------------------------- cells and ranges

  protected leafIds(): string[] {
    return this.grid.colsUi.cols.leaves().map((l) => l.id);
  }



  ensureVisible(id: string): void {
    const model = this.grid.model;
    const ids = model
      .getAncestors(id)
      .map((n) => nodeState(n).id)
      .filter((x) => !model.expanded.has(x));
    if (ids.length) model.setMany('reveal', true, ids, 'reveal');
    void this.grid.updateComplete.then(() => this.grid.scrollToKey(id));
  }
}
