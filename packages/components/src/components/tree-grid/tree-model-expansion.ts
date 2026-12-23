import { TreeNode, nodeState } from './tree-node.js';
import { read } from './tree-model-support.js';
import type { TreeExpandSource, Rec } from './tree-model-types.js';
import { TreeModelRows } from './tree-model-rows.js';

/** Default expansion and expanding or collapsing nodes. */
export abstract class TreeModelExpansion extends TreeModelRows {
  protected applyDefaultExpansion(first: boolean): void {
    const o = this.opt;
    const depth = o.defaultExpandDepth ?? 0;
    const initial = new Set(o.initialExpandedRowIds ?? []);
    const field = o.expandedField;
    const ids: string[] = [];
    const visit = (node: TreeNode) => {
      const s = nodeState(node);
      if (this.isLeafNode(node)) return;
      if (this.known.has(s.id)) return;
      let open: boolean;
      if (initial.size) open = initial.has(s.id);
      else if (o.persistedExpanded && first)
        open = o.persistedExpanded.includes(s.id);
      else if (field && read(s.row, field) !== undefined)
        open = Boolean(read(s.row, field));
      else if (depth === -1) open = !this.isLazy(node);
      else
        open =
          node.level < depth &&
          (!this.isLazy(node) || !!o.autoLoadOnDefaultExpand);
      if (open) {
        this.expanded.add(s.id);
        ids.push(s.id);
      }
    };
    for (const n of this.nodes.values()) visit(n);
    for (const n of this.nodes.values()) this.known.add(nodeState(n).id);
    if (first)
      this.host.emit('expansion-state-change', {
        reason: 'init',
        expanded: ids,
        collapsed: [],
        removed: [],
      });
    if (o.autoLoadOnDefaultExpand)
      for (const id of ids) {
        const n = this.nodes.get(id);
        if (n && this.isLazy(n)) void this.loadNode(n);
      }
  }

  // ------------------------------------------------------------- expansion

  isExpanded(id: string): boolean {
    return this.expanded.has(String(id));
  }

  /**
   * Expands or collapses one row. Returns the new state synchronously, or a
   * Promise when a before-handler is asynchronous. Calls made from inside an
   * event handler run after it returns.
   */
  setExpanded(
    id: string,
    open: boolean,
    source: TreeExpandSource = 'api',
  ): boolean | Promise<boolean> {
    const node = this.nodes.get(String(id));
    if (!node) {
      this.host.warn(`no row with id "${id}".`);
      return false;
    }
    if (this.dispatching) {
      this.queued.push(() => void this.setExpanded(id, open, source));
      return this.expanded.has(node.id);
    }
    if (open && this.isLeafNode(node)) return false;
    if (this.expanded.has(node.id) === open) return open;
    const detail = { rowId: node.id, row: node.row, level: node.level, source };
    const before = open ? 'before-row-expand' : 'before-row-collapse';
    this.dispatching = true;
    try {
      if (!this.host.emit(before, detail, true))
        return this.expanded.has(node.id);
    } finally {
      this.endDispatch();
    }
    const hook = (this.opt as Rec)[
      open ? 'beforeRowExpand' : 'beforeRowCollapse'
    ] as ((d: typeof detail) => unknown) | undefined;
    const guard = (this.opt as Rec)['guard'] as
      | ((kind: string, d: unknown, key: string) => boolean | Promise<boolean>)
      | undefined;
    const gv = guard?.(open ? 'expand' : 'collapse', detail, node.id);
    const own = hook?.(detail);
    const verdict =
      gv === undefined || gv === true
        ? own
        : gv === false
          ? false
          : Promise.resolve(gv).then((ok) => (ok === false ? false : own));
    if (verdict && typeof (verdict as Promise<unknown>).then === 'function')
      return (verdict as Promise<unknown>).then((v) =>
        v === false
          ? this.expanded.has(node.id)
          : this.commitExpand(node, open, detail),
      );
    if (verdict === false) return this.expanded.has(node.id);
    return this.commitExpand(node, open, detail);
  }

  protected endDispatch(): void {
    this.dispatching = false;
  }

  protected commitExpand(
    node: TreeNode,
    open: boolean,
    detail: {
      rowId: string;
      row: unknown;
      level: number;
      source: TreeExpandSource;
    },
  ): boolean {
    if (this.expanded.has(node.id) === open) return open;
    const base =
      this.flatCache &&
      this.flatCache.key === this.flatKey() &&
      this.flatCache.ver === this.ver
        ? this.flatCache
        : undefined;
    if (open) this.expanded.add(node.id);
    else {
      this.expanded.delete(node.id);
      const s = nodeState(node);
      if (s.loadState === 'loading' && s.loader && this.opt.abortOnCollapse)
        this.abortLoad(node, 'collapsed');
    }
    this.dispatching = true;
    try {
      this.host.emit(open ? 'row-expand' : 'row-collapse', detail);
      this.host.emit('expansion-state-change', {
        reason: open ? 'expand' : 'collapse',
        expanded: open ? [node.id] : [],
        collapsed: open ? [] : [node.id],
        source: detail.source,
      });
    } finally {
      this.endDispatch();
    }
    this.flatPending = base ? { cache: base, id: node.id, open } : undefined;
    this.touch();
    if (open && this.isLazy(node) && nodeState(node).loadState === 'idle')
      void this.loadNode(node);
    else if (open && nodeState(node).loadState === 'error')
      void this.retryNodeLoad(node.id);
    else if (open && this.needsRefetch(node))
      void this.loadNode(node, { force: true });
    const run = this.queued.splice(0);
    for (const fn of run) fn();
    return open;
  }

  /** Bulk change with one event and no per-row events. */
  setMany(
    reason: string,
    open: boolean,
    ids: readonly string[],
    source?: TreeExpandSource,
  ): string[] {
    const changed: string[] = [];
    for (const id of ids) {
      const node = this.nodes.get(id);
      if (!node || this.isLeafNode(node)) continue;
      if (open) {
        if (this.isLazy(node) && !this.opt.loadChildren) continue;
        if (!this.expanded.has(id)) changed.push(id);
        this.expanded.add(id);
      } else if (this.expanded.delete(id)) changed.push(id);
    }
    this.host.emit('expansion-state-change', {
      reason,
      expanded: open ? changed : [],
      collapsed: open ? [] : changed,
      ids: changed,
      ...(source ? { source } : {}),
    });
    this.touch();
    return changed;
  }
}
