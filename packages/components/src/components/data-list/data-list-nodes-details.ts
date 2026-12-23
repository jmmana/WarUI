import type { DataListHost } from './data-list-host.js';
import type { WarDataListTreeNode } from './grouping.js';
import { allTreeKeys,ancestorsOf,deserializeGrouping,serializeGrouping } from './grouping.js';
import type { WarDataListKey } from './types.js';
import { warnGrouping, handleMarkGrouping } from './data-list-scroll-grouping-persist.js';

/** Executes findNode for WarDataList. */
export function findNode(host: DataListHost, key: WarDataListKey): WarDataListTreeNode | undefined {
  const walk = (
    list: WarDataListTreeNode[],
  ): WarDataListTreeNode | undefined => {
    for (const node of list) {
      if (node.key === key) return node;
      const hit = walk(node.children);
      if (hit) return hit;
    }
    return undefined;
  };
  return walk(host.treeRoots ?? []);
}

/** Executes isNodeExpanded for WarDataList. */
export function isNodeExpanded(host: DataListHost, key: WarDataListKey): boolean {
  return host.expandedNodes.has(key);
}

/** Executes toggleNode for WarDataList. */
export function toggleNode(host: DataListHost, key: WarDataListKey, expanded?: boolean): void {
  const node = findNode(host, key);
  if (!node?.hasChildren) return;
  const next = expanded ?? !host.expandedNodes.has(key);
  if (next === host.expandedNodes.has(key)) return;
  if (next) {
    host.expandedNodes.add(key);
    if (node.lazy && host.treeLoadChildren) loadChildren(host, key);
  } else host.expandedNodes.delete(key);
  host.event('nodeToggle', { key, expanded: next, item: node.item });
  handleMarkGrouping(host);
}

/** Executes expandAllNodes for WarDataList. */
export function updateExpandAllNodes(host: DataListHost): void {
  for (const key of allTreeKeys(host.treeRoots ?? []))
    host.expandedNodes.add(key);
  handleMarkGrouping(host);
}

/** Executes collapseAllNodes for WarDataList. */
export function updateCollapseAllNodes(host: DataListHost): void {
  host.expandedNodes.clear();
  handleMarkGrouping(host);
}

/** Executes revealKey for WarDataList. */
export function updateRevealKey(host: DataListHost, key: WarDataListKey): boolean {
  const path = ancestorsOf(host.treeRoots ?? [], key);
  if (!path.length && !findNode(host, key)) return false;
  path.forEach((ancestor) => host.expandedNodes.add(ancestor));
  handleMarkGrouping(host);
  void host.updateComplete.then(() => host.scrollToKey(key));
  return true;
}

/** Executes loadChildren for WarDataList. */
export function loadChildren(host: DataListHost, key: WarDataListKey, more = false): void {
  const node = findNode(host, key);
  const loader = host.treeLoadChildren;
  if (!node || !loader) return;
  const previous = host.childState.get(key);
  if (previous?.status === 'loading') return;
  const page = more ? (previous?.page ?? 0) + 1 : 0;
  host.childAborts.get(key)?.abort();
  const controller = new AbortController();
  host.childAborts.set(key, controller);
  host.childState.set(key, { status: 'loading', page, hasMore: false });
  host.requestUpdate();
  void Promise.resolve()
    .then(() => loader(node.item, { page, signal: controller.signal }))
    .then((result) => {
      if (controller.signal.aborted) return;
      const items = Array.isArray(result) ? result : result.items;
      const hasMore = Array.isArray(result) ? false : !!result.hasMore;
      host.loadedChildren.set(
        key,
        more ? [...(host.loadedChildren.get(key) ?? []), ...items] : items,
      );
      host.childState.set(key, { status: 'done', page, hasMore });
      host.event('childrenLoad', { key, count: items.length, page, hasMore });
      handleMarkGrouping(host);
    })
    .catch((error: unknown) => {
      if (controller.signal.aborted) return;
      host.childState.set(key, {
        status: 'error',
        error,
        page: Math.max(0, page - (more ? 1 : 0)),
        hasMore: false,
      });
      host.event('childrenError', { key, error });
      host.requestUpdate();
    });
}

/** Executes retryChildren for WarDataList. */
export function handleRetryChildren(host: DataListHost, key: WarDataListKey): void {
  const state = host.childState.get(key);
  host.childState.delete(key);
  loadChildren(host, 
    key,
    !!state && state.page > 0 && host.loadedChildren.has(key),
  );
}

/** Executes loadMoreChildren for WarDataList. */
export function loadMoreChildren(host: DataListHost, key: WarDataListKey): void {
  loadChildren(host, key, true);
}

/** Executes isDetailOpen for WarDataList. */
export function isDetailOpen(host: DataListHost, key: WarDataListKey): boolean {
  return host.detailOpen.has(key);
}

/** Executes toggleDetail for WarDataList. */
export function toggleDetail(host: DataListHost, key: WarDataListKey, open?: boolean): void {
  const next = open ?? !host.detailOpen.has(key);
  if (next === host.detailOpen.has(key)) return;
  if (next) host.detailOpen.add(key);
  else host.detailOpen.delete(key);
  host.event('detailToggle', { key, open: next });
  host.requestUpdate();
}

/** Executes getGroupingState for WarDataList. */
export function getGroupingState(host: DataListHost): string {
  return serializeGrouping({
    groupBy: (Array.isArray(host.groupBy)
      ? host.groupBy
      : [host.groupBy]
    ).filter((v): v is string => typeof v === 'string'),
    collapsed: [...host.collapsedGroups],
    expanded: [...host.expandedNodes] as (string | number)[],
    groupOrder: host.groupOrder,
  });
}

/** Executes setGroupingState for WarDataList. */
export function setGroupingState(host: DataListHost, state: string): boolean {
  const parsed = deserializeGrouping(state, (m) => warnGrouping(host, m));
  if (!parsed) return false;
  if (parsed.groupBy?.length)
    host.groupBy =
      parsed.groupBy.length === 1 ? parsed.groupBy[0] : parsed.groupBy;
  if (parsed.groupOrder) host.groupOrder = parsed.groupOrder;
  host.collapsedGroups = new Set(parsed.collapsed);
  host.seenGroups = new Set(parsed.collapsed);
  host.expandedNodes = new Set(parsed.expanded);
  host.treeInitialised = true;
  host.dirty = true;
  host.forceAll = true;
  host.requestUpdate();
  return true;
}

/** Executes groupingStore for WarDataList. */
export function groupingStore(host: DataListHost) {
  try {
    return host.stateStorage?.adapter ?? globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Executes persistGrouping for WarDataList. */
export function setGrouping(host: DataListHost): void {
  if (!host.groupingPersistKey) return;
  try {
    groupingStore(host)?.setItem(
      host.groupingPersistKey,
      host.getGroupingState(),
    );
  } catch {
    /* storage may be blocked */
  }
}
