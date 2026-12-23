import { type TreeNode, nodeState } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import type {
  TreeSortItem,
  TreeQueryColumn,
  TreeComparatorContext,
  TreeQueryProps,
} from './tree-query-types.js';
import { isNull } from './tree-query-support.js';
import { TreeQuerySortModel } from './tree-query-sort-model.js';

/** Comparators and ordering of sibling lists. */
export abstract class TreeQuerySort extends TreeQuerySortModel {
  protected collatorFor(): Intl.Collator {
    const c = this.g.collator;
    if (c instanceof Intl.Collator) return c;
    const locale = this.grid.colsUi.cols.locale as string | undefined;
    const extra = this.g.collatorOptions;
    const key = JSON.stringify([c, locale, extra, this.g.sortCollation]);
    const hit = this.collatorCache.get(key);
    if (hit) return hit;
    let value: Intl.Collator;
    try {
      value =
        this.g.sortCollation === 'binary'
          ? ({
              compare: (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0),
            } as Intl.Collator)
          : typeof c === 'string'
            ? new Intl.Collator(c, extra)
            : new Intl.Collator(locale, { ...extra, ...c });
    } catch {
      value = new Intl.Collator(undefined, extra);
    }
    if (this.collatorCache.size > 50) this.collatorCache.clear();
    this.collatorCache.set(key, value);
    return value;
  }

  protected defaultCompare(a: unknown, b: unknown, def: TreeColumnDef): number {
    const base = this.grid.colsUi.cols.resolved(def).baseType;
    if (base === 'number' || base === 'currency') {
      const x = Number(a);
      const y = Number(b);
      if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
    }
    if (base === 'date' || a instanceof Date || b instanceof Date) {
      const x = new Date(a as string).getTime();
      const y = new Date(b as string).getTime();
      if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
    }
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (typeof a === 'boolean' && typeof b === 'boolean')
      return Number(a) - Number(b);
    if (typeof a !== typeof b)
      return typeof a < typeof b ? -1 : typeof a > typeof b ? 1 : 0;
    return this.collatorFor().compare(String(a), String(b));
  }

  /** Compares two decorated rows by the sort keys, keeping ties stable. */
  protected compareDecorated(
    x: { node: TreeNode; index: number; values: unknown[] },
    y: { node: TreeNode; index: number; values: unknown[] },
    keys: { s: TreeSortItem; def: TreeColumnDef & TreeQueryColumn }[],
    group: ((node: TreeNode) => number) | undefined,
  ): number {
    if (group) {
      const d = group(x.node) - group(y.node);
      if (d) return d;
    }
    for (let k = 0; k < keys.length; k++) {
      const { s, def } = keys[k]!;
      const dir = s.sort === 'asc' ? 1 : -1;
      const va = x.values[k];
      const vb = y.values[k];
      const na = isNull(va);
      const nb = isNull(vb);
      if (na || nb) {
        if (na && nb) continue;
        const place = def.sortNulls ?? this.g.sortNulls ?? 'natural';
        if (place === 'first') return na ? -1 : 1;
        if (place === 'last') return na ? 1 : -1;
        return (na ? -1 : 1) * dir;
      }
      const ctx: TreeComparatorContext = {
        direction: s.sort,
        column: def,
        colId: s.colId,
      };
      const cmp = def.comparator;
      const r = cmp
        ? cmp(va, vb, x.node, y.node, ctx)
        : this.defaultCompare(va, vb, def);
      if (r) return r * dir;
    }
    return x.index - y.index;
  }

  protected sortList(
    list: readonly TreeNode[],
    model: readonly TreeSortItem[],
    parentKey: string,
  ): readonly TreeNode[] {
    const cols = this.grid.colsUi.cols;
    const keys = model.map((s) => {
      const def = this.columnDef(s.colId);
      return { s, def };
    });
    const decorated = list.map((node, index) => ({
      node,
      index,
      values: keys.map(({ def }) => cols.valueOf(def, node.row)),
    }));
    const group = this.g.sortGroup;
    try {
      decorated.sort((x, y) => this.compareDecorated(x, y, keys, group));
    } catch (error) {
      if (!this.comparatorFailed) {
        this.comparatorFailed = true;
        this.fire('error', {
          source: 'comparator',
          error,
        });
      }
      return this.lastGood.get(parentKey) ?? list;
    }
    const out = decorated.map((d) => d.node);
    this.lastGood.set(parentKey, out);
    return out;
  }

  /** Orders and filters one sibling list. */
  protected rootsPaged(): boolean {
    const g = this.g as TreeQueryProps & {
      pagination?: boolean;
      paginationMode?: string;
      rowModelType?: string;
    };
    return (
      !!g.pagination &&
      g.paginationMode !== 'flat' &&
      g.rowModelType !== 'serverPaged'
    );
  }

  list(
    list: readonly TreeNode[],
    parent: TreeNode | undefined,
  ): readonly TreeNode[] {
    if (this.server) return list;
    const view = this.view();
    const model = this.grid.sortModel as TreeSortItem[];
    const g = this.g;
    const only = g.showSelectedOnly && this.grid.selection.mode !== 'none';
    const paged = g.pagination && !parent && this.rootsPaged();
    if (!view?.visible && !model.length && !only && !paged) return list;
    const key = `${this.grid.model.rev}:${this.version}:${this.grid.selection.version}:${g.page ?? 0}`;
    if (key !== this.sortKey) {
      this.sortKey = key;
      this.sortCache.clear();
      this.comparatorFailed = false;
    }
    const pid = parent ? nodeState(parent).id : '';
    const cached = this.sortCache.get(pid);
    if (cached) return cached;
    let out = list;
    if (view?.visible) {
      const keep = view.visible;
      out = out.filter((n) => keep.has(nodeState(n).id));
    }
    if (only) {
      const keep = this.grid.selection.visibleWithContext();
      out = out.filter((n) => keep.has(nodeState(n).id));
    }
    if (model.length && out.length > 1) {
      const t = performance.now();
      out = this.sortList(out, model, pid);
      this.metrics.push({
        operation: 'sort',
        durationMs: performance.now() - t,
        nodes: out.length,
      });
    }
    if (paged) {
      const size = g.pageSize ?? 25;
      out = out.slice((g.page ?? 0) * size, (g.page ?? 0) * size + size);
    }
    this.sortCache.set(pid, out);
    return out;
  }
}
