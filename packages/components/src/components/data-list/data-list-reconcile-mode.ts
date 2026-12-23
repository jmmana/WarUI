import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { clampPage,pageSlice } from './paging.js';
import type { WarDataListDiff,WarDataListItem,WarDataListKey } from './types.js';
import { localBatching } from './data-list-drag-reorder.js';
import { handleRunQuery } from './data-list-query-sort.js';
import { checksum } from './data-list-range-snapshot.js';
import { groupActive, treeActive, getGroupItems } from './data-list-scroll-grouping-persist.js';
import { cancel } from './data-list-server-query.js';
import { queryActive } from './data-list-swipe-checkboxes.js';
import { getTreeItems, buildDisplay } from './data-list-tree-groups.js';

/** Builds the row of one item, reusing the cached row state and filling the diff. */
function createRow(
  host: DataListHost,
  item: WarDataListItem,
  index: number,
  previous: Map<WarDataListKey, Row>,
  next: Map<WarDataListKey, Row>,
  diff: WarDataListDiff,
): Row {
  const key = host.getKey(item, index);
  const duplicate = next.get(key);
  if (duplicate)
    host.event('keyCollision', {
      key,
      indices: [duplicate.index, index],
      firstIndex: duplicate.index,
      secondIndex: index,
    });
  const old = duplicate ? undefined : previous.get(key);
  const row: Row = {
    key,
    token: old?.token ?? {},
    item,
    index,
    content: old?.content,
    ctxKey: old?.ctxKey,
    checksum: old?.checksum,
  };
  const changed =
    !old ||
    old.item !== item ||
    host.forceAll ||
    host.forced.has(key) ||
    (host.diffStrategy === 'shallow' && old.checksum !== checksum(host, item));
  if (!duplicate) {
    if (!old) diff.inserted.push(key);
    else {
      if (changed) diff.updated.push(key);
      if (old.index !== index)
        diff.moved.push({ key, from: old.index, to: index });
    }
    next.set(key, row);
  }
  if (changed || old?.index !== index) row.content = undefined;
  if (
    (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV ||
    host.diffStrategy === 'shallow'
  )
    row.checksum = checksum(host, item);
  return row;
}

/** Announces the diff counts to assistive technology. */
function announceDiff(host: DataListHost, diff: WarDataListDiff): void {
  if (
    host.announceChanges &&
    (!host.patchMode || Date.now() - host.announcementAt >= 5000)
  ) {
    host.announcement = `${diff.inserted.length} added, ${diff.updated.length} updated, ${diff.removed.length} removed`;
    host.announcementAt = Date.now();
  }
}

/** Executes reconcile for WarDataList. */
export function applyReconcile(host: DataListHost): void {
  const previous = host.byKey;
  const next = new Map<WarDataListKey, Row>();
  const diff: WarDataListDiff = {
    inserted: [],
    updated: [],
    removed: [],
    moved: [],
  };
  host.restoreFocus =
    host.shadowRoot?.activeElement?.getAttribute('role')?.endsWith('item') ===
    true;
  host.rows = getViewItems(host)
    .map((item, index) => createRow(host, item, index, previous, next, diff));
  for (const key of previous.keys())
    if (!next.has(key)) {
      diff.removed.push(key);
      host.renderCount.delete(key);
    }
  host.byKey = next;
  for (const row of host.rows) row.node = host.treeIndex?.get(row.key);
  buildDisplay(host);
  host.lastDiff = diff;
  host.dirty = false;
  host.forceAll = false;
  host.forced.clear();
  host.event('itemsChange', { items: host.rawItems, diff });
  announceDiff(host, diff);
}

/** Executes viewItems for WarDataList. */
export function getViewItems(host: DataListHost): WarDataListItem[] {
  const base = getBaseItems(host);
  host.baseList = base;
  host.plan = undefined;
  host.display = undefined;
  host.treeRoots = undefined;
  host.treeIndex = undefined;
  host.groupTree = [];
  if (host.pagingMode === 'pages' && host.pageSize <= 0) host.pageSize = 20;
  let result = base;
  if (treeActive(host)) result = getTreeItems(host, base);
  else if (groupActive(host)) result = getGroupItems(host, base);
  host.unfilteredCount = result.length;
  if (localBatching(host)) {
    if (!host.localLimit) host.localLimit = host.pageSize;
    host.hasMore = host.localLimit < result.length;
    return result.slice(0, host.localLimit);
  }
  if (
    host.pagingMode === 'pages' &&
    !treeActive(host) &&
    !groupActive(host)
  ) {
    host.page = clampPage(host.page ?? 1, result.length, host.pageSize);
    return pageSlice(result, host.page, host.pageSize);
  }
  return result;
}

/** Executes baseItems for WarDataList. */
export function getBaseItems(host: DataListHost): WarDataListItem[] {
  if (
    host.executionMode === 'client' &&
    !host.dataProvider &&
    (queryActive(host) || host.facets?.length)
  ) {
    const hit = handleRunQuery(host, host.rawItems);
    host.lastResultCount = hit.length;
    return hit;
  }
  if (
    host.activeMode !== 'client' ||
    (!host.dataProvider && host.mode !== 'client')
  )
    return host.rawItems;
  let result = host.rawItems;
  if (host.filter !== undefined && host.filter !== '' && host.filter !== null)
    result = host.clientFilter
      ? host.clientFilter(result, host.filter)
      : result.filter((item, index) =>
          String(
            typeof item === 'object'
              ? host.fieldAccessor(item, host.textField, index)
              : item,
          )
            .toLowerCase()
            .includes(String(host.filter).toLowerCase()),
        );
  const sort = host.sort as
    { field?: string; direction?: string } | undefined;
  if (host.clientSort) return host.clientSort([...result], host.sort);
  if (sort?.field) {
    const sign = sort.direction === 'desc' ? -1 : 1;
    result = [...result].sort((a, b) => {
      const x = host.fieldAccessor(a, sort.field, 0);
      const y = host.fieldAccessor(b, sort.field, 0);
      return (
        sign *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y)))
      );
    });
  }
  return result;
}

/** Executes setMode for WarDataList. */
export function setMode(host: DataListHost, mode: 'client' | 'server', reason: string): void {
  const previous = host.activeMode;
  host.activeMode = mode;
  if (previous !== mode) host.event('modeChange', { mode, previous, reason });
}

/** Executes switchMode for WarDataList. */
export function applySwitchMode(host: DataListHost): void {
  const target = host.mode === 'auto' ? host.activeMode : host.mode;
  if (host.mode === 'auto') host.modeSettled = false;
  setMode(host, target, 'mode');
  if (host.dataProvider) {
    cancel(host, 'superseded');
    host.load();
  } else host.dirty = true;
}
