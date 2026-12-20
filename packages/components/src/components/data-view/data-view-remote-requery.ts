import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewSearchField,
  WarDataViewQuery,
  WarDataViewDataProvider,
  WarDataViewRequest,
  WarDataViewLoadReason,
  WarDataViewFilterExpression,
} from './types.js';
import { dataViewFeatures as F, facetId } from './features.js';
import { key } from './data-view-masonry-strip-index.js';
import { toText } from './data-view-constants.js';
import { request } from './data-view-remote-mutations.js';
import { items } from './data-view-sort-data-state.js';

/** Executes runRequery for WarDataView. */
export function runRequery(host: DataViewHost): void {
  if (!host.requeryQueued) return;
  host.requeryQueued = false;
  host.requeryTimer = undefined;
  void host.start(
    host.state === 'loaded' || host.state === 'empty',
    host.query,
  );
}
/** Computes grouped for WarDataView. */
export function grouped(host: DataViewHost): boolean {
  return Boolean(
    host.remoteOperations.grouping && host.groupDescriptors.length,
  );
}
type EntryList = [WarDataViewKey, WarDataViewItem][];

/** Best match score of one item over the searched fields (0 = no match). */
function scoreItem(
  host: DataViewHost,
  item: WarDataViewItem,
  search: { needle: string; fieldList?: WarDataViewSearchField[]; trimmed: string; fold: (text: string) => string },
  fuzzy: DataViewHost['fuzzy'],
): number {
  const { needle, fieldList, trimmed, fold } = search;
  const scoped = host.searchScope
    ? fieldList?.filter((f) => f.field === host.searchScope)
    : fieldList;
  const fields: WarDataViewSearchField[] =
    scoped ?? Object.keys(item).map((field) => ({ field }));
  let best = 0;
  for (const f of fields) {
    const value = f.accessor ? f.accessor(item) : item[f.field];
    const text = Array.isArray(value)
      ? value.map(toText).join(' ')
      : toText(value);
    if (!text) continue;
    const weight = f.weight ?? 1;
    if (fuzzy && needle.length > 2) {
      const hit = F.fuzzyMatch?.(text, trimmed, fuzzy);
      if (hit) best = Math.max(best, hit.score * weight);
    } else if (fold(text).includes(needle)) best = Math.max(best, weight);
  }
  return best;
}

/** Keeps the entries matching the search text and ranks fuzzy results. */
function searchEntries(
  host: DataViewHost,
  entries: EntryList,
  search: { needle: string; fieldList?: WarDataViewSearchField[]; trimmed: string; fold: (text: string) => string },
): EntryList {
  const fuzzy = host.fuzzy?.enabled ? host.fuzzy : undefined;
  const found = entries.filter(([key, item]) => {
    const best = scoreItem(host, item, search, fuzzy);
    if (best > 0) host.scores.set(key, best);
    return best > 0;
  });
  if (
    host.fuzzy?.enabled &&
    host.fuzzy.rankResults !== false &&
    !host.sortDescriptors.length
  )
    found.sort(
      (a, b) => (host.scores.get(b[0]) ?? 0) - (host.scores.get(a[0]) ?? 0),
    );
  return found;
}

/** Executes visible for WarDataView. */
export function visible(
  host: DataViewHost,
): [WarDataViewKey, WarDataViewItem][] {
  let entries = [...host.keyed];
  if (host.mode === 'server') return entries;
  let needle;
  let fieldList;
  let trimmed;
  let fold;
  ({ needle, fieldList, trimmed, fold, entries } = computeFold(host, entries));
  if (needle)
    entries = searchEntries(host, entries, { needle, fieldList, trimmed, fold });
  const expression = host.remoteOperations.filter
    ? undefined
    : host.filterExpression;
  entries = computeOperators(host, expression, entries);
  const shown = host.treeData
    ? (F.treeVisible?.(host as never, entries) ?? entries)
    : entries;
  return host.paging ? (F.pageSlice?.(host as never, shown) ?? shown) : shown;
}
/** Computes fold for visible. */
function computeFold(host: DataViewHost, entries: [WarDataViewKey, WarDataViewItem][]) {
  if (host.filter) entries = entries.filter(([, item]) => host.filter?.(item));
  const fold = (text: string): string => {
    if (host.searchSensitivity && F.foldSearch)
      return F.foldSearch(host as never, text);
    const base = text.normalize('NFC');
    const cased = host.searchCaseSensitive ? base : base.toLowerCase();
    return host.highlightOptions().on &&
      host.highlightOptions().ignoreDiacritics
      ? cased.normalize('NFD').replace(/\p{M}/gu, '')
      : cased;
  };
  const trimmed = host.searchText.trim();
  const fieldList = host.searchFieldList();
  if (fieldList && !fieldList.length && trimmed)
    console.warn('WarDataView: searchFields is empty, search is disabled');
  const needle = trimmed.length >= host.searchMinLength && !(fieldList && !fieldList.length)
    ? fold(trimmed)
    : '';
  host.scores.clear();
  return { needle, fieldList, trimmed, fold, entries };
}

/** Computes operators for visible. */
function computeOperators(host: DataViewHost, expression: WarDataViewFilterExpression | undefined, entries: [WarDataViewKey, WarDataViewItem][]) {
  const operators = { ...F.builtInOperators, ...host.operators };
  if (expression)
    entries = entries.filter(
      ([, item]) => F.evaluateExpression?.(item, expression, operators) ?? true
    );
  host.preFacet = entries;
  if (host.facets.length &&
    !(expression && host.expressionCombineMode === 'replace')) {
    const now = host.now();
    entries = entries.filter(([, item]) => host.facets.every((facet) => (F.matchesFacet ?? (() => true))(
      item,
      facet,
      host.facetState[facetId(facet)],
      now
    )
    )
    );
  }
  if (host.sortDescriptors.length && !host.remoteOperations.sort)
    entries.sort((a, b) => {
      for (const { field, direction } of host.sortDescriptors) {
        const option = host.sortOptions.find((o) => o.field === field);
        const x = option?.sortValue ? option.sortValue(a[1]) : a[1][field];
        const y = option?.sortValue ? option.sortValue(b[1]) : b[1][field];
        const missingX = x === null || x === undefined;
        const missingY = y === null || y === undefined;
        if (missingX || missingY) {
          if (missingX && missingY) continue;
          const first = (option?.collation?.nullsPosition ??
            host.collation?.nullsPosition) === 'first';
          return missingX === first ? -1 : 1;
        }
        const order = host.compareField(field, direction, a[1], b[1]);
        if (order) return direction === 'desc' ? -order : order;
      }
      return 0;
    });
  if (host.compare && host.insertPosition === 'sorted')
    entries.sort((a, b) => host.compare!(a[1], b[1]));
  return entries;
}

/** Executes accept for WarDataView. */
export function accept(
  host: DataViewHost,
  rows: WarDataViewItem[],
  reason: string,
): void {
  if (!Array.isArray(rows))
    throw new TypeError('WarDataView data must resolve to an array');
  const oldCount = host.itemCount;
  const refreshing = host.state === 'refreshing';
  host.rows = [...rows];
  host.failure = undefined;
  host.attempt = 0;
  host.reindex();
  host.setLoadState(host.itemCount ? 'loaded' : 'empty', reason);
  if (oldCount !== host.itemCount) {
    if (host.footerTemplate || host.slots?.footer)
      host.announcement = `Showing ${host.itemCount} of ${host.total ?? host.itemCount}`;
    else if (refreshing) host.announcement = `${host.itemCount} items`;
  }
  host.onDataChange?.(host.rows.length);
  host.emit('data-change', { count: host.rows.length });
  host.requestUpdate();
}
/** Executes invalidateCache for WarDataView. */
export function invalidateCache(host: DataViewHost): void {
  (host.cache?.store ?? host.localCache).clear();
  host.localCache.clear();
  host.cacheKeys.length = 0;
}
/** Executes remoteQuery for WarDataView. */
export function remoteQuery(host: DataViewHost): WarDataViewQuery {
  const query: Record<string, unknown> = {};
  if (host.mode === 'server') {
    if (host.searchText.trim()) query.search = host.searchText.trim();
    if (host.searchScope) query.searchScope = host.searchScope;
    if (Object.keys(host.facetState).length) query.facets = host.getFilters();
    if (host.requestFacetCounts)
      query.facetCounts = host.facets.map((f) => facetId(f));
  }
  if (host.remoteOperations.paging) {
    query.pageIndex = host.pageIndex;
    query.pageSize = host.pageSize;
  }
  if (host.remoteOperations.grouping && host.groupDescriptors.length)
    query.group = host.groupDescriptors.map(({ field }) => ({ field }));
  if (host.remoteOperations.sort)
    query.sort = host.sortDescriptors.map(({ field, direction }) => ({
      field,
      direction: direction === 'desc' ? 'desc' : 'asc',
    }));
  if (host.remoteOperations.sort && host.sortDescriptors.length) {
    query.locale = host.collation?.locale ?? (host.locale || undefined);
    if (host.collation) query.collation = { ...host.collation };
  }
  if (host.remoteOperations.filter && host.filterExpression)
    query.filter = host.serializeFilter
      ? host.serializeFilter(host.filterExpression)
      : host.filterExpression;
  return query;
}
/** Executes callProvider for WarDataView. */
export function callProvider(
  host: DataViewHost,
  provider: WarDataViewDataProvider,
  request: WarDataViewRequest,
): Promise<WarDataViewItem[]> {
  const query = { version: 1, ...request.query, ...host.remoteQuery() };
  const reason = host.reason;
  host.reason = 'refresh';
  host.onQueryChange?.(query);
  host.emit('query-change', query);
  return Promise.resolve(
    provider.load({ signal: request.signal, query }, { reason }),
  ).then((response) => {
    const items = Array.isArray(response) ? response : response?.items;
    if (!Array.isArray(items))
      throw Object.assign(
        new Error('WarDataView dataProvider.load must resolve { items }'),
        { code: 'schema' },
      );
    host.total = Array.isArray(response) ? null : (response.total ?? null);
    if (!Array.isArray(response) && response.facets) {
      host.serverFacets = response.facets;
      host.facetCountsLoading = false;
      host.onFacetCountsChange?.(response.facets);
    }
    return items;
  });
}
/** Executes requery for WarDataView. */
export function requery(
  host: DataViewHost,
  reason: WarDataViewLoadReason,
  delay = 0,
): void {
  if (!host.dataProvider || !host.isConnected) return;
  host.reason = reason;
  if (delay > 0) {
    clearTimeout(host.requeryTimer);
    host.requeryQueued = true;
    host.requeryTimer = setTimeout(() => host.runRequery(), delay);
    return;
  }
  if (host.requeryQueued) return;
  host.requeryQueued = true;
  queueMicrotask(() => host.runRequery());
}
