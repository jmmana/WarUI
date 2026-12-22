import { virtualScrollerBuildGroups } from './virtual-scroller-groups.js';
import { VirtualScrollerGroupRows } from './virtual-scroller-group-rows.js';

/** Expands and collapses groups and nodes. */
export abstract class VirtualScrollerGroupToggle extends VirtualScrollerGroupRows {
  protected reflow(
    action: () => void,
    anchorKey?: unknown,
    forcedBefore?: number,
  ): void {
    this.syncRows();
    const at =
      anchorKey === undefined ? -1 : this.keysByIndex.indexOf(anchorKey);
    const before =
      forcedBefore ?? (at >= 0 ? this.offsetOf(at) - this.scrollOffset : 0);
    action();
    this.rowsDirty = false;
    this.recompute();
    this.axisKey = '';
    this.rebuild();
    if (anchorKey !== undefined) {
      if (forcedBefore !== undefined) this.pendingScroll = null;
      const now = this.keysByIndex.indexOf(anchorKey);
      if (now >= 0) this.setScroll(this.offsetOf(now) - before);
    }
    this.requestUpdate();
  }

  protected emitCollapsed(): void {
    this.send('collapsedgroupschange', { collapsed: [...this.collapsed] });
    this.saveView();
  }

  /** Opens or closes a group; the header keeps its place on screen. */
  toggleGroup(key: unknown, expanded?: boolean): void {
    this.syncRows();
    const open = expanded ?? this.collapsed.has(key);
    this.send('grouptoggle', { key, expanded: open });
    if (this.controlledGroups) {
      const next = new Set(this.collapsed);
      if (open) next.delete(key);
      else next.add(key);
      return void this.send('collapsedgroupschange', { collapsed: [...next] });
    }
    this.reflow(() => {
      if (open) this.collapsed.delete(key);
      else this.collapsed.add(key);
    }, this.groupAnchor(key));
    this.emitCollapsed();
  }

  /** Sets which groups are collapsed; one layout pass. */
  setCollapsedGroups(keys: unknown[]): void {
    this.syncRows();
    const started = performance.now();
    const at = this.rangeOf().visibleStart;
    let anchor: unknown;
    let forced: number | undefined;
    const kept = this.bulkAnchor;
    if (kept && kept.after === this.scrollOffset && !keys.length) {
      anchor = kept.key;
      forced = kept.screen;
    } else
      for (let i = at; i >= 0 && this.rows; i--) {
        const row = this.rows[i];
        if (row?.kind === 'header') {
          anchor = row.key;
          break;
        }
      }
    const index = this.keysByIndex.indexOf(anchor);
    const screen = index >= 0 ? this.offsetOf(index) - this.scrollOffset : 0;
    this.reflow(
      () => {
        this.collapsed = new Set(keys);
      },
      anchor,
      forced,
    );
    this.bulkAnchor =
      keys.length && anchor !== undefined
        ? { key: anchor, screen, after: this.scrollOffset }
        : null;
    this.lastBulkMs = performance.now() - started;
    this.send('measurebatch', {
      keys: [...this.collapsed],
      ms: this.lastBulkMs,
    });
    this.emitCollapsed();
  }

  /** Opens every group. */
  expandAll(): void {
    if (this.controlledGroups)
      return void this.send('collapsedgroupschange', { collapsed: [] });
    this.setCollapsedGroups([]);
  }

  /** Closes every group, nested ones too. */
  collapseAll(): void {
    this.syncRows();
    const all = new Set<unknown>();
    if (this.items && this.groupBy) {
      const levels = Array.isArray(this.groupBy)
        ? this.groupBy
        : [this.groupBy];
      for (const g of virtualScrollerBuildGroups(this.items, {
        levels,
        order: this.groupSort,
        itemSort: null,
        collapsed: new Set(),
        footers: false,
      }).groups)
        all.add(g.key);
    }
    if (this.controlledGroups)
      return void this.send('collapsedgroupschange', { collapsed: [...all] });
    this.setCollapsedGroups([...all]);
  }

  /** Opens or closes a tree node; a node with unloaded children is loaded once. */
  toggleNode(key: unknown, open?: boolean): void {
    this.syncRows();
    const want = open ?? !this.expanded.has(key);
    this.reflow(() => {
      if (want) this.expanded.add(key);
      else this.expanded.delete(key);
    }, key);
    this.send('nodetoggle', { key, expanded: want });
    if (want) void this.loadNode(key);
    this.saveView();
  }

  /** Opens every node down to a level; the roots are level 1. */
  expandToLevel(level: number): void {
    const open = new Set<unknown>();
    const visit = (nodes: unknown[], depth: number) => {
      if (depth >= level) return;
      for (const node of nodes) {
        const kids =
          this.getChildren?.(node) ??
          (node as { children?: unknown[] } | null)?.children;
        if (kids?.length) {
          open.add(this.nodeKey(node));
          visit(kids, depth + 1);
        }
      }
    };
    this.reflow(() => {
      visit(this.items ?? [], 1);
      this.expanded = open;
    });
  }

  protected async loadNode(key: unknown, force = false): Promise<void> {
    const node = this.items && this.rows?.find((r) => r.key === key)?.item;
    if (!node || !this.loadChildren) return;
    if (this.loadingNodes.has(key)) return;
    if (!force && this.loadedKids.has(key) && this.cacheChildren) return;
    if (
      (node as { children?: unknown[] }).children?.length ||
      !(
        (node as { hasChildren?: boolean }).hasChildren ??
        this.hasChildren?.(node)
      )
    )
      return;
    this.loadingNodes.add(key);
    this.failedNodes.delete(key);
    this.requestUpdate();
    try {
      const kids = await this.loadChildren(node);
      this.loadedKids.set(key, kids);
      this.loadingNodes.delete(key);
      if (this.expanded.has(key)) this.reflow(() => undefined, key);
    } catch {
      this.loadingNodes.delete(key);
      this.failedNodes.add(key);
      this.send('childrenfailed', { key });
      this.requestUpdate();
    }
  }

  /** Loads the children of a node again after a failure. */
  retryLoad(key: unknown): void {
    void this.loadNode(key, true);
  }

  protected abstract groupAnchor(key: unknown): unknown;
}
