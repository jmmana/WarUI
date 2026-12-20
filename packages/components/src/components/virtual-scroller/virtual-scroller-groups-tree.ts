import { virtualScrollerBuildGroups, virtualScrollerFlattenTree } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { handleSaveView } from './virtual-scroller-scroll-restoration.js';
import { handleGroupAnchor } from './virtual-scroller-scroll-anchoring.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleNodeKey } from './virtual-scroller-tree-nodes.js';
import { handleIndexSource } from './virtual-scroller-index-rail.js';

/** Executes syncRows for WarVirtualScroller. */
export function syncRows(host: VirtualScrollerHost): void {
  const now = [
    host.items,
    host.groupBy,
    host.groupSort,
    host.itemSort,
    host.showGroupFooters,
    host.tree,
    host.getChildren,
    host.hasChildren,
    host.expandedNodes,
    host.collapsedGroups,
    host.trackBy,
  ];
  if (now.some((v, i) => v !== host.sigs[i])) {
    if (now[8] !== host.sigs[8]) host.expanded = new Set(host.expandedNodes);
    if (now[9] !== host.sigs[9])
      host.collapsed = new Set(host.collapsedGroups);
    host.sigs = now;
    host.rowsDirty = true;
  }
  if (host.rowsDirty) {
    host.rowsDirty = false;
    handleRecompute(host);
  }
}

/** Executes getRows for WarVirtualScroller. */
export function getRows(host: VirtualScrollerHost): WarVirtualScrollerRow[] {
  syncRows(host);
  return host.rows ?? [];
}

/** Executes reflow for WarVirtualScroller. */
export function handleReflow(host: VirtualScrollerHost, action: () => void, anchorKey?: unknown, forcedBefore?: number,): void {
  syncRows(host);
  const at =
    anchorKey === undefined ? -1 : host.keysByIndex.indexOf(anchorKey);
  const before =
    forcedBefore ?? (at >= 0 ? host.offsetOf(at) - host.scrollOffset : 0);
  action();
  host.rowsDirty = false;
  handleRecompute(host);
  host.axisKey = '';
  handleRebuild(host);
  if (anchorKey !== undefined) {
    if (forcedBefore !== undefined) host.pendingScroll = null;
    const now = host.keysByIndex.indexOf(anchorKey);
    if (now >= 0) setScroll(host, host.offsetOf(now) - before);
  }
  host.requestUpdate();
}

/** Executes emitCollapsed for WarVirtualScroller. */
export function emitCollapsed(host: VirtualScrollerHost): void {
  host.send('collapsedgroupschange', { collapsed: [...host.collapsed] });
  handleSaveView(host);
}

/** Executes toggleGroup for WarVirtualScroller. */
export function toggleGroup(host: VirtualScrollerHost, key: unknown, expanded?: boolean): void {
  syncRows(host);
  const open = expanded ?? host.collapsed.has(key);
  host.send('grouptoggle', { key, expanded: open });
  if (host.controlledGroups) {
    const next = new Set(host.collapsed);
    if (open) next.delete(key);
    else next.add(key);
    return void host.send('collapsedgroupschange', { collapsed: [...next] });
  }
  host.reflow(() => {
    if (open) host.collapsed.delete(key);
    else host.collapsed.add(key);
  }, handleGroupAnchor(host, key));
  emitCollapsed(host);
}

/** Executes setCollapsedGroups for WarVirtualScroller. */
export function setCollapsedGroups(host: VirtualScrollerHost, keys: unknown[]): void {
  syncRows(host);
  const started = performance.now();
  const at = handleRangeOf(host).visibleStart;
  let anchor: unknown;
  let forced: number | undefined;
  const kept = host.bulkAnchor;
  if (kept && kept.after === host.scrollOffset && !keys.length) {
    anchor = kept.key;
    forced = kept.screen;
  } else
    for (let i = at; i >= 0 && host.rows; i--) {
      const row = host.rows[i];
      if (row?.kind === 'header') {
        anchor = row.key;
        break;
      }
    }
  const index = host.keysByIndex.indexOf(anchor);
  const screen = index >= 0 ? host.offsetOf(index) - host.scrollOffset : 0;
  host.reflow(
    () => {
      host.collapsed = new Set(keys);
    },
    anchor,
    forced,
  );
  host.bulkAnchor =
    keys.length && anchor !== undefined
      ? { key: anchor, screen, after: host.scrollOffset }
      : null;
  host.lastBulkMs = performance.now() - started;
  host.send('measurebatch', {
    keys: [...host.collapsed],
    ms: host.lastBulkMs,
  });
  emitCollapsed(host);
}

/** Executes expandAll for WarVirtualScroller. */
export function handleExpandAll(host: VirtualScrollerHost): void {
  if (host.controlledGroups)
    return void host.send('collapsedgroupschange', { collapsed: [] });
  host.setCollapsedGroups([]);
}

/** Executes collapseAll for WarVirtualScroller. */
export function handleCollapseAll(host: VirtualScrollerHost): void {
  syncRows(host);
  const all = new Set<unknown>();
  if (host.items && host.groupBy) {
    const levels = Array.isArray(host.groupBy)
      ? host.groupBy
      : [host.groupBy];
    for (const g of virtualScrollerBuildGroups(host.items, {
      levels,
      order: host.groupSort,
      itemSort: null,
      collapsed: new Set(),
      footers: false,
    }).groups)
      all.add(g.key);
  }
  if (host.controlledGroups)
    return void host.send('collapsedgroupschange', { collapsed: [...all] });
  host.setCollapsedGroups([...all]);
}

/** Computes grouped for WarVirtualScroller. */
export function getGrouped(host: VirtualScrollerHost): boolean {
  return host.groupBy !== null || host.tree;
}

/** Executes recompute for WarVirtualScroller. */
export function handleRecompute(host: VirtualScrollerHost): void {
  host.recomputes++;
  if (!getGrouped(host) || !host.items) {
    host.rows = null;
    host.groupList = [];
    return;
  }
  const before = host.groupList
    .map((g) => `${String(g.key)}:${g.count}`)
    .join();
  if (host.tree) {
    host.rows = virtualScrollerFlattenTree(host.items, {
      children: (n) =>
        host.getChildren?.(n) ??
        host.loadedKids.get(handleNodeKey(host, n)) ??
        (n as { children?: unknown[] } | null)?.children,
      hasChildren: (n) =>
        host.hasChildren?.(n) ??
        (!!(n as { hasChildren?: boolean } | null)?.hasChildren ||
          !!(n as { children?: unknown[] } | null)?.children?.length),
      key: (n) => handleNodeKey(host, n),
      expanded: host.expanded,
    });
    host.groupList = [];
  } else {
    const levels = Array.isArray(host.groupBy)
      ? host.groupBy
      : [host.groupBy!];
    const built = virtualScrollerBuildGroups(handleIndexSource(host, host.items), {
      levels,
      order: host.groupSort,
      itemSort: host.itemSort,
      collapsed: host.collapsed,
      footers: host.showGroupFooters,
    });
    const keyFn = host.trackBy ?? host.getItemKey;
    for (const row of built.rows)
      if (row.kind === 'item' && keyFn && row.source !== undefined)
        row.key = keyFn(row.item, row.source);
    host.rows = built.rows;
    host.groupList = built.groups;
  }
  const after = host.groupList
    .map((g) => `${String(g.key)}:${g.count}`)
    .join();
  if (before !== after && !host.tree)
    host.send('groupschange', {
      groups: host.groupList.map((g) => ({ key: g.key, count: g.count })),
    });
}

/** Executes getGroupStats for WarVirtualScroller. */
export function getGroupStats(host: VirtualScrollerHost): { recomputes: number; groups: number; rows: number } {
  return {
    recomputes: host.recomputes,
    groups: host.groupList.length,
    rows: host.rows?.length ?? 0,
  };
}

/** Executes getGroups for WarVirtualScroller. */
export function getGroups(host: VirtualScrollerHost): { key: unknown; count: number; collapsed: boolean }[] {
  syncRows(host);
  return host.groupList.map((g) => ({
    key: g.key,
    count: g.count,
    collapsed: g.collapsed,
  }));
}
