import {
  virtualScrollerBuildGroups,
  virtualScrollerFlattenTree,
} from './virtual-scroller-groups.js';
import { VirtualScrollerGridRender } from './virtual-scroller-grid-render.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';

/** Group and tree rows. */
export abstract class VirtualScrollerGroupRows extends VirtualScrollerGridRender {
  protected get grouped(): boolean {
    return this.groupBy !== null || this.tree;
  }

  protected nodeKey(node: unknown): unknown {
    if (this.getItemKey) return this.getItemKey(node, 0);
    return (node as { id?: unknown } | null)?.id ?? node;
  }

  /** Builds the flat rows again from the items, groups, tree and collapse state. */
  protected recompute(): void {
    this.recomputes++;
    if (!this.grouped || !this.items) {
      this.rows = null;
      this.groupList = [];
      return;
    }
    const before = this.groupList
      .map((g) => `${String(g.key)}:${g.count}`)
      .join();
    if (this.tree) {
      this.rows = virtualScrollerFlattenTree(this.items, {
        children: (n) =>
          this.getChildren?.(n) ??
          this.loadedKids.get(this.nodeKey(n)) ??
          (n as { children?: unknown[] } | null)?.children,
        hasChildren: (n) =>
          this.hasChildren?.(n) ??
          (!!(n as { hasChildren?: boolean } | null)?.hasChildren ||
            !!(n as { children?: unknown[] } | null)?.children?.length),
        key: (n) => this.nodeKey(n),
        expanded: this.expanded,
      });
      this.groupList = [];
    } else {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy!];
      const built = virtualScrollerBuildGroups(this.indexSource(this.items), {
        levels,
        order: this.groupSort,
        itemSort: this.itemSort,
        collapsed: this.collapsed,
        footers: this.showGroupFooters,
      });
      const keyFn = this.trackBy ?? this.getItemKey;
      for (const row of built.rows)
        if (row.kind === 'item' && keyFn && row.source !== undefined)
          row.key = keyFn(row.item, row.source);
      this.rows = built.rows;
      this.groupList = built.groups;
    }
    const after = this.groupList
      .map((g) => `${String(g.key)}:${g.count}`)
      .join();
    if (before !== after && !this.tree)
      this.send('groupschange', {
        groups: this.groupList.map((g) => ({ key: g.key, count: g.count })),
      });
  }

  /** Counts how often the flat rows were rebuilt. */
  getGroupStats(): { recomputes: number; groups: number; rows: number } {
    return {
      recomputes: this.recomputes,
      groups: this.groupList.length,
      rows: this.rows?.length ?? 0,
    };
  }

  /** The groups, in order, with their sizes and whether they are collapsed. */
  getGroups(): { key: unknown; count: number; collapsed: boolean }[] {
    this.syncRows();
    return this.groupList.map((g) => ({
      key: g.key,
      count: g.count,
      collapsed: g.collapsed,
    }));
  }

  protected syncRows(): void {
    const now = [
      this.items,
      this.groupBy,
      this.groupSort,
      this.itemSort,
      this.showGroupFooters,
      this.tree,
      this.getChildren,
      this.hasChildren,
      this.expandedNodes,
      this.collapsedGroups,
      this.trackBy,
    ];
    if (now.some((v, i) => v !== this.sigs[i])) {
      if (now[8] !== this.sigs[8]) this.expanded = new Set(this.expandedNodes);
      if (now[9] !== this.sigs[9])
        this.collapsed = new Set(this.collapsedGroups);
      this.sigs = now;
      this.rowsDirty = true;
    }
    if (this.rowsDirty) {
      this.rowsDirty = false;
      this.recompute();
    }
  }

  /** The flat rows: headers, items and footers, or tree nodes. */
  getRows(): WarVirtualScrollerRow[] {
    this.syncRows();
    return this.rows ?? [];
  }

  protected abstract indexSource(items: unknown[]): unknown[];
}
