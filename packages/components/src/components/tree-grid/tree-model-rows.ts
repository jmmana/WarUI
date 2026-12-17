import type { TreeRow } from './tree-model-types.js';
import { TreeNode, nodeState } from './tree-node.js';
import { read } from './tree-model-support.js';
import { TreeModelQuery } from './tree-model-query.js';

/** Flattening expanded nodes into visible rows. */
export abstract class TreeModelRows extends TreeModelQuery {
  /** The rows to draw: every node whose ancestors are all expanded. */
  rows(): TreeRow[] {
    const t0 = typeof performance === 'undefined' ? 0 : performance.now();
    const key = this.flatKey();
    const cache = this.flatCache;
    if (cache && cache.key === key && cache.ver === this.ver) return cache.rows;
    const pending = this.flatPending;
    this.flatPending = undefined;
    const strategy =
      (this.opt as { flattenStrategy?: string }).flattenStrategy ??
      'incremental';
    let rows: TreeRow[] | undefined;
    if (
      pending &&
      cache &&
      pending.cache === cache &&
      strategy === 'incremental' &&
      (!this.view || this.viewIdentity?.()) &&
      !(this.opt.loadChildrenRange && this.opt.childCountField) &&
      cache.rev === this.rev &&
      cache.ev + 1 === this.expanded.ver
    ) {
      rows = this.spliceRows(cache.rows, pending.id, pending.open);
    }
    if (!rows) {
      rows = this.flatten(
        this.view ? this.view.list(this.roots, undefined) : this.roots,
        1,
      );
      this.flatStats.rowsTouched = rows.length;
      this.flatStats.strategy = 'full';
      this.flatStats.rebuilds++;
    } else this.flatStats.strategy = 'incremental';
    this.flatStats.ms =
      (typeof performance === 'undefined' ? 0 : performance.now()) - t0;
    this.flatCache = {
      key,
      rows,
      ver: this.ver,
      ev: this.expanded.ver,
      rev: this.rev,
    };
    return rows;
  }

  protected spliceRows(
    rows: TreeRow[],
    id: string,
    open: boolean,
  ): TreeRow[] | undefined {
    const at = rows.findIndex((r) => r.key === id && r.kind === 'node');
    if (at < 0) return undefined;
    const node = rows[at]!.node;
    const level = rows[at]!.level;
    const next = rows.slice();
    if (open) {
      const sub = this.flatten([node], level).slice(1);
      next.splice(at + 1, 0, ...sub);
      this.flatStats.rowsTouched = sub.length;
    } else {
      let end = at + 1;
      while (end < next.length && next[end]!.level > level) end++;
      next.splice(at + 1, end - at - 1);
      this.flatStats.rowsTouched = end - at - 1;
    }
    this.flatStats.last = { id, open };
    return next;
  }

  protected flatten(start: readonly TreeNode[], level0: number): TreeRow[] {
    const out: TreeRow[] = [];
    const stack: {
      list: readonly TreeNode[];
      i: number;
      level: number;
      parent?: TreeNode;
    }[] = [
      {
        list: start,
        i: 0,
        level: level0,
      },
    ];
    while (stack.length) {
      const f = stack[stack.length - 1]!;
      if (f.i >= f.list.length) {
        stack.pop();
        if (f.parent) this.tailRows(f.parent, f.level, out);
        continue;
      }
      const node = f.list[f.i]!;
      const s = nodeState(node);
      out.push({
        kind: 'node',
        node,
        level: f.level,
        posinset: f.i + 1,
        setsize: f.parent
          ? (nodeState(f.parent).total ?? f.list.length)
          : f.list.length,
        key: s.id,
      });
      f.i++;
      if (this.expanded.has(s.id) && !this.isLeafNode(node)) {
        if (this.opt.loadChildrenRange && this.opt.childCountField) {
          this.rangeRows(node, f.level + 1, out);
        } else if (s.children.length)
          stack.push({
            list: this.view ? this.view.list(s.children, node) : s.children,
            i: 0,
            level: f.level + 1,
            parent: node,
          });
        else this.tailRows(node, f.level + 1, out);
      }
    }
    return out;
  }

  /** Pushes one row or placeholder per child slot of a range-loaded node. */
  protected rangeRows(node: TreeNode, level: number, out: TreeRow[]): void {
    const s = nodeState(node);
    const total = Number(read(s.row, this.opt.childCountField!)) || 0;
    s.rangeTotal = total;
    s.slots ??= [];
    for (let i = 0; i < total; i++) {
      const kid = s.slots[i];
      out.push(
        kid
          ? {
              kind: 'node',
              node: kid,
              level,
              posinset: i + 1,
              setsize: total,
              key: nodeState(kid).id,
            }
          : {
              kind: 'placeholder',
              node,
              level,
              posinset: i + 1,
              setsize: total,
              key: `${s.id}#placeholder${i}`,
            },
      );
    }
  }

  protected tailRows(parent: TreeNode, level: number, out: TreeRow[]): void {
    const s = nodeState(parent);
    const mk = (kind: TreeRow['kind']): TreeRow => ({
      kind,
      node: parent,
      level,
      posinset: 1,
      setsize: 1,
      key: `${s.id}#${kind}`,
    });
    if (s.loadState === 'loading' && !s.children.length)
      out.push(mk('loading'));
    else if (s.loadState === 'error' && !s.loader) out.push(mk('error'));
    else if (
      !s.children.length &&
      (s.loadState === 'loaded' ||
        s.hasArray ||
        this.opt.hasChildren ||
        this.opt.hasChildrenField)
    )
      out.push(mk('empty'));
    if (s.nextCursor !== undefined && s.loadState === 'loaded')
      out.push(mk('loadMore'));
  }
}
