import type { PropertyValues } from 'lit';
import { WarDataListCache } from './cache.js';
import type { DataListHost } from './data-list-host.js';
import { applyGrouping } from './data-list-group-headers.js';
import { loadRange, handleScheduleRange, updateCaptureState } from './data-list-range-snapshot.js';
import { applyReconcile, applySwitchMode } from './data-list-reconcile-mode.js';
import { applyState } from './data-list-state-undo.js';

const PRESENTATION_PROPS = [
  'textField',
  'descriptionField',
  'itemTemplate',
  'itemKey',
  'itemSlots',
  'cardTemplate',
  'templates',
  'templateSelector',
  'layoutTemplates',
  'layout',
  'defaultLayout',
  'responsiveLayout',
  'mediaFallback',
  'mediaAspectRatio',
  'mediaLoading',
];

const GROUPING_PROPS = [
  'groupBy',
  'emptyGroupLabel',
  'emptyGroupPosition',
  'groupOrder',
  'groupComparator',
  'itemComparator',
  'groupLocale',
  'groupCollation',
  'groupHeaderLabel',
  'groupInitialCollapse',
  'treeChildren',
  'treeParentField',
  'treeHasChildren',
  'treeMaxDepth',
  'defaultExpandLevel',
  'treeFilterKeepDescendants',
  'groupHeaderTemplate',
  'groupSummary',
  'showGroupCount',
  'collapsibleGroups',
  'groupSelection',
  'detailTemplate',
  'indexBar',
];

/** Applies sort, filter and selection model changes. */
export function applyModelChanges(host: DataListHost, changes: PropertyValues): void {
  if (!host.sortModel && host.defaultSort)
    host.sortModel = [...host.defaultSort];
  if (
    changes.has('sortModel') ||
    changes.has('filterModel') ||
    changes.has('searchTerm')
  ) {
    host.forceAll = true;
    host.dirty = true;
  }
  if (
    changes.has('defaultSelectedKeys') &&
    host.defaultSelectedKeys &&
    !host.selectionControlled
  )
    host.selectedKeys = [...host.defaultSelectedKeys];
  if (changes.has('selectedKeys') && !host.allMode)
    host.anchorKey ??= host.selectedKeys[0];
}

/** Applies mode and cache store changes. */
export function applyModeChanges(host: DataListHost, changes: PropertyValues): void {
  if (changes.has('mode') && host.hasUpdated) applySwitchMode(host);
  else if (changes.has('mode'))
    host.activeMode = host.mode === 'client' ? 'client' : 'server';
  if (changes.has('cache') || changes.has('dataProvider'))
    host.cacheStore = host.cache
      ? new WarDataListCache(host.cache)
      : undefined;
}

/** Resets fetched data when a server query changes. */
export function resetDataForQuery(host: DataListHost, changes: PropertyValues, query: boolean): void {
  if (
    query &&
    host.loadMode !== 'none' &&
    host.dataProvider &&
    !changes.has('start') &&
    !changes.has('cursor')
  ) {
    host.rawItems = [];
    host.proxyItems = undefined;
    host.hasSnapshot = false;
    host.fillCount = 0;
  }
}

/** Starts a range reload or a data load after source changes. */
export function applyLoadChanges(host: DataListHost, changes: PropertyValues, query: boolean, localQuery: boolean): void {
  if (host.rangeMode) {
    if (
      changes.has('dataProvider') ||
      changes.has('rangeBuffer') ||
      changes.has('pageCacheSize') ||
      changes.has('sort') ||
      changes.has('filter') ||
      changes.has('virtualize')
    )
      loadRange(host);
    else if (changes.has('viewportStart') || changes.has('viewportCount'))
      handleScheduleRange(host);
  } else if (
    changes.has('dataSource') ||
    changes.has('dataProvider') ||
    (changes.has('items') && host.sourceFromItems) ||
    (host.dataProvider && query && !localQuery)
  ) {
    if (changes.has('dataProvider')) host.modeSettled = false;
    if (
      host.hasSnapshot &&
      host.hasUpdated &&
      !host.snapshot &&
      (changes.has('dataSource') || changes.has('dataProvider'))
    )
      updateCaptureState(host);
    host.load();
  }
}

/** Marks the list dirty after presentation and paging changes. */
export function applyPresentationChanges(host: DataListHost, changes: PropertyValues): void {
  if (PRESENTATION_PROPS.some((name) => changes.has(name))) {
    host.forceAll = true;
    host.dirty = true;
  }
  if (
    changes.has('pagingMode') ||
    changes.has('pageSize') ||
    changes.has('page')
  ) {
    if (changes.has('pagingMode')) {
      if (host.pagingMode === 'loadMore') host.loadMode = 'button';
      else if (host.pagingMode === 'infinite') host.loadMode = 'scroll';
    }
    host.forceAll = true;
    host.dirty = true;
  }
}

/** Marks the list dirty after grouping changes and restores saved state. */
export function applyGroupingChanges(host: DataListHost, changes: PropertyValues): void {
  if (GROUPING_PROPS.some((name) => changes.has(name))) {
    if (changes.has('groupBy') || changes.has('groupInitialCollapse'))
      host.seenGroups.clear();
    host.forceAll = true;
    host.dirty = true;
  }
  if (changes.has('groupingPersistKey')) applyGrouping(host);
  if (changes.has('stateKey')) applyState(host);
}

/** Reconciles the rows and records the reconcile timing marks. */
export function applyReconcileWithProfile(host: DataListHost): void {
  const started =
    typeof performance === 'undefined' ? 0 : performance.now();
  if (host.profile && typeof performance !== 'undefined')
    performance.mark('war-data-list:reconcile:start');
  applyReconcile(host);
  host.lastReconcileMs =
    (typeof performance === 'undefined' ? 0 : performance.now()) - started;
  if (host.profile && typeof performance !== 'undefined') {
    performance.mark('war-data-list:reconcile:end');
    performance.measure(
      'war-data-list:reconcile',
      'war-data-list:reconcile:start',
      'war-data-list:reconcile:end',
    );
  }
}
