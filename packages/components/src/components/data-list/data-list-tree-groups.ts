import type { DataListHost } from './data-list-host.js';
import type { WarDataListGroup,WarDataListTreeNode,WarDataListTriState } from './grouping.js';
import { buildTree,descendantKeys,expandToLevel,filterTree,flatGroups,flattenTree,triState as groupTriState,isEmptyKey } from './grouping.js';
import type { WarDataListItem,WarDataListKey } from './types.js';
import { findNode } from './data-list-nodes-details.js';
import { handleRunQuery } from './data-list-query-sort.js';
import { warnGrouping, handleMarkGrouping } from './data-list-scroll-grouping-persist.js';
import { queryActive } from './data-list-swipe-checkboxes.js';

/** Builds the tree roots from nested children or parent ids. */
function createTreeRoots(host: DataListHost, source: WarDataListItem[]): WarDataListTreeNode[] {
  const childrenField = host.treeChildren;
  const parentField = host.treeParentField;
  return buildTree(source, {
    getKey: (item, index) => host.getKey(item, index),
    childrenOf: childrenField
      ? (item) => {
          const value =
            typeof childrenField === 'function'
              ? childrenField(item)
              : host.fieldAccessor(item, childrenField);
          return Array.isArray(value) ? value : undefined;
        }
      : undefined,
    parentOf: parentField
      ? (item) => {
          const value = host.fieldAccessor(item, parentField);
          return isEmptyKey(value) ? undefined : (value as string | number);
        }
      : undefined,
    hasChildren: host.treeHasChildren,
    loaded: host.loadedChildren,
    maxDepth: host.treeMaxDepth,
    warn: (message) => warnGrouping(host, message),
  });
}

/** Filters the tree by the active query and expands matching ancestors. */
function applyTreeQueryFilter(host: DataListHost, roots: WarDataListTreeNode[], expanded: Set<WarDataListKey>) {
  const everything: unknown[] = [];
  const collect = (list: WarDataListTreeNode[]) =>
    list.forEach((node) => {
      everything.push(node.item);
      collect(node.children);
    });
  collect(roots);
  const hits = new Set(handleRunQuery(host, everything));
  const result = filterTree(
    roots,
    (item) => hits.has(item),
    host.treeFilterKeepDescendants,
  );
  host.matchedKeys = result.matched;
  return {
    roots: result.nodes,
    expanded: new Set([...expanded, ...result.ancestors]),
  };
}

/** Executes treeItems for WarDataList. */
export function getTreeItems(host: DataListHost, base: WarDataListItem[]): WarDataListItem[] {
  const filtered =
    host.executionMode === 'client' &&
    !host.dataProvider &&
    (queryActive(host) || !!host.facets?.length);
  const source = filtered ? host.rawItems : base;
  let roots = createTreeRoots(host, source);
  let expanded: Set<WarDataListKey> = host.expandedNodes;
  if (!host.treeInitialised && roots.length) {
    host.treeInitialised = true;
    for (const key of expandToLevel(roots, host.defaultExpandLevel))
      host.expandedNodes.add(key);
  }
  host.matchedKeys = new Set();
  if (filtered) ({ roots, expanded } = applyTreeQueryFilter(host, roots, expanded));
  host.treeRoots = roots;
  const visible = flattenTree(roots, expanded);
  host.treeIndex = new Map(visible.map((node) => [node.key, node]));
  return visible.map((node) => node.item);
}

/** Executes buildDisplay for WarDataList. */
export function buildDisplay(host: DataListHost): void {
  if (!host.plan) {
    host.display = undefined;
    return;
  }
  let at = 0;
  host.display = host.plan.map((entry) =>
    entry.type === 'header'
      ? entry
      : { type: 'row' as const, row: host.rows[at++]! },
  );
}

/** Executes getGroups for WarDataList. */
export function getGroups(host: DataListHost): WarDataListGroup[] {
  return host.groupTree;
}

/** Executes isGroupCollapsed for WarDataList. */
export function isGroupCollapsed(host: DataListHost, id: string): boolean {
  return host.collapsedGroups.has(id);
}

/** Executes toggleGroup for WarDataList. */
export function toggleGroup(host: DataListHost, id: string, collapsed?: boolean): void {
  const next = collapsed ?? !host.collapsedGroups.has(id);
  if (next === host.collapsedGroups.has(id)) return;
  if (next) host.collapsedGroups.add(id);
  else host.collapsedGroups.delete(id);
  const group = flatGroups(host.groupTree).find((g) => g.id === id);
  host.groupAnnouncement = `${group?.label ?? id} ${next ? 'collapsed' : 'expanded'}`;
  host.event('groupToggle', { id, key: group?.key, collapsed: next });
  handleMarkGrouping(host);
}

/** Executes collapseAllGroups for WarDataList. */
export function updateCollapseAllGroups(host: DataListHost): void {
  for (const group of flatGroups(host.groupTree))
    host.collapsedGroups.add(group.id);
  host.event('groupToggle', { id: undefined, collapsed: true });
  handleMarkGrouping(host);
}

/** Executes expandAllGroups for WarDataList. */
export function updateExpandAllGroups(host: DataListHost): void {
  host.collapsedGroups.clear();
  host.event('groupToggle', { id: undefined, collapsed: false });
  handleMarkGrouping(host);
}

/** Executes groupKeys for WarDataList. */
export function groupKeys(host: DataListHost, group: WarDataListGroup): WarDataListKey[] {
  const keys: WarDataListKey[] = [];
  const walk = (g: WarDataListGroup) => {
    for (const index of g.indexes)
      keys.push(host.getKey(host.baseList[index], index));
    g.children.forEach(walk);
  };
  walk(group);
  return keys;
}

/** Executes groupItemsOf for WarDataList. */
export function getGroupItemsOf(host: DataListHost, group: WarDataListGroup): unknown[] {
  return groupKeys(host, group).map(
    (key) =>
      host.byKey.get(key)?.item ??
      host.baseList.find((item, i) => host.getKey(item, i) === key),
  );
}

/** Executes getGroupSelectionState for WarDataList. */
export function getGroupSelectionState(host: DataListHost, id: string): WarDataListTriState {
  const group = flatGroups(host.groupTree).find((g) => g.id === id);
  return group
    ? groupTriState(
        groupKeys(host, group),
        new Set(host.selectedKeys as (string | number)[]),
      )
    : 'unchecked';
}

/** Executes toggleGroupSelection for WarDataList. */
export function toggleGroupSelection(host: DataListHost, id: string): void {
  const group = flatGroups(host.groupTree).find((g) => g.id === id);
  if (!group) return;
  const keys = groupKeys(host, group);
  if (host.getGroupSelectionState(id) === 'checked') host.deselectKeys(keys);
  else host.selectKeys(keys);
}

/** Executes getNodeSelectionState for WarDataList. */
export function getNodeSelectionState(host: DataListHost, key: WarDataListKey): WarDataListTriState {
  const node = findNode(host, key);
  if (!node) return 'unchecked';
  const leaves = node.children.length
    ? descendantKeys(node, true)
    : [node.key];
  return groupTriState(
    leaves,
    new Set(host.selectedKeys as (string | number)[]),
  );
}

/** Executes toggleNodeSelection for WarDataList. */
export function toggleNodeSelection(host: DataListHost, key: WarDataListKey): void {
  const node = findNode(host, key);
  if (!node) return;
  const leaves = node.children.length
    ? descendantKeys(node, true)
    : [node.key];
  if (host.getNodeSelectionState(key) === 'checked')
    host.deselectKeys(leaves);
  else host.selectKeys(leaves);
}
