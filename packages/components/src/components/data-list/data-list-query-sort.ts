import type { DataListHost } from './data-list-host.js';
import type { WarDataListQueryDirection,WarDataListQueryFilterModel,WarDataListQuerySortEntry } from './query.js';
import { facetCounts,filterItems,highlightRanges,searchItems,sortItems } from './query.js';
import type { WarDataListItem } from './types.js';
import type { WarDataList } from './war-data-list.js';
import { persistQuery } from './data-list-filters-chips.js';
import { syncUrl, requestServer } from './data-list-server-query.js';
import { facetModel } from './data-list-swipe-checkboxes.js';

/** Executes runQuery for WarDataList. */
export function handleRunQuery(host: DataListHost, items: WarDataListItem[]): WarDataListItem[] {
  let result = items;
  const fields = host.filterFields ?? [];
  if (host.filterModel)
    result = filterItems(result, host.filterModel, fields);
  const facet = facetModel(host);
  if (facet.length) result = filterItems(result, facet);
  if (host.searchTerm && host.searchTerm.length >= host.searchMinLength) {
    const names =
      host.searchFields ?? (host.sortFields ?? []).map((f) => f.field);
    result = searchItems(
      result,
      host.searchTerm,
      names.length
        ? names
        : typeof host.textField === 'string'
          ? [host.textField]
          : [],
      host.searchNormalize,
      host.fuzzy,
    );
  }
  if (host.sortModel?.length)
    result = sortItems(
      result,
      host.sortModel,
      host.sortFields,
      host.collation,
    );
  if (host.facets?.length) {
    host.facetCountsState = facetCounts(
      host.filterModel ? filterItems(items, host.filterModel, fields) : items,
      host.facets,
      host.facetSelection,
    );
  }
  return result;
}

/** Executes getQuery for WarDataList. */
export function getQuery(host: DataListHost): { sort: WarDataListQuerySortEntry[]; filter?: WarDataListQueryFilterModel; search: string; facets: Record<string, unknown[]>; } {
  return {
    sort: [...(host.sortModel ?? [])],
    filter: host.filterModel,
    search: host.searchTerm,
    facets: { ...host.facetSelection },
  };
}

/** Executes setQuery for WarDataList. */
export function setQuery(host: DataListHost, query: Partial<ReturnType<WarDataList['getQuery']>>, source: 'api' | 'user' | 'restore' | 'url' = 'api',): void {
  if (query.sort !== undefined) host.sortModel = query.sort;
  if (query.filter !== undefined) host.filterModel = query.filter;
  if (query.search !== undefined) host.searchTerm = query.search;
  if (query.facets !== undefined) host.facetSelection = { ...query.facets };
  handleQueryChanged(host, source, Object.keys(query));
}

/** Executes resetQuery for WarDataList. */
export function updateQuery(host: DataListHost): void {
  host.sortModel = host.defaultSort ? [...host.defaultSort] : [];
  host.filterModel = undefined;
  host.searchTerm = '';
  host.draftSearch = '';
  host.facetSelection = {};
  handleQueryChanged(host, 'api', ['sort', 'filter', 'search', 'facets']);
}

/** Executes queryChanged for WarDataList. */
export function handleQueryChanged(host: DataListHost, source: string, changed: string[]): void {
  host.forceAll = true;
  host.dirty = true;
  host.requestUpdate();
  host.event('queryChange', { query: host.getQuery(), source, changed });
  persistQuery(host);
  syncUrl(host);
  if (host.executionMode === 'server') requestServer(host);
  else host.forceAll = true;
}

/** Executes setSort for WarDataList. */
export function setSort(host: DataListHost, model: WarDataListQuerySortEntry[], source = 'api'): void {
  const limited = host.multiSort
    ? model.slice(0, host.maxSortFields || undefined)
    : model.slice(0, 1);
  host.sortModel = limited;
  host.event('sortChange', { sort: limited, source });
  handleQueryChanged(host, source, ['sort']);
}

/** Executes clearSort for WarDataList. */
export function clearSort(host: DataListHost): void {
  host.setSort([], 'api');
}

/** Executes toggleSort for WarDataList. */
export function toggleSort(host: DataListHost, field: string, additive = false): void {
  const current = host.sortModel ?? [];
  const found = current.find((entry) => entry.field === field);
  const cycle =
    host.sortCycle ??
    (host.allowUnsorted ? ['asc', 'desc', 'none'] : ['asc', 'desc']);
  const state = found ? found.direction : 'none';
  const next = cycle[(cycle.indexOf(state) + 1) % cycle.length]!;
  const others =
    additive && host.multiSort
      ? current.filter((entry) => entry.field !== field)
      : [];
  host.setSort(
    next === 'none' ? others : [...others, { field, direction: next }],
    'user',
  );
}

/** Executes addSortField for WarDataList. */
export function addSortField(host: DataListHost, field: string, direction: WarDataListQueryDirection = 'asc',): void {
  if (!host.multiSort) return host.setSort([{ field, direction }]);
  const rest = (host.sortModel ?? []).filter(
    (entry) => entry.field !== field,
  );
  host.setSort([...rest, { field, direction }]);
}

/** Executes removeSortField for WarDataList. */
export function removeSortField(host: DataListHost, field: string): void {
  host.setSort(
    (host.sortModel ?? []).filter((entry) => entry.field !== field),
  );
}

/** Executes moveSortField for WarDataList. */
export function moveSortField(host: DataListHost, field: string, toIndex: number): void {
  const list = [...(host.sortModel ?? [])];
  const from = list.findIndex((entry) => entry.field === field);
  if (from < 0) return;
  const [entry] = list.splice(from, 1);
  list.splice(Math.max(0, Math.min(list.length, toIndex)), 0, entry!);
  host.setSort(list);
}

/** Executes setSearchTerm for WarDataList. */
export function setSearchTerm(host: DataListHost, term: string, options: { immediate?: boolean; source?: string } = {},): void {
  host.draftSearch = term;
  clearTimeout(host.searchTimer);
  const commit = () => {
    host.searchPending = false;
    const applied =
      term.length >= host.searchMinLength || term === ''
        ? term
        : host.searchTerm;
    if (applied === host.searchTerm) return host.requestUpdate();
    host.searchTerm = applied;
    host.event('searchChange', {
      term: applied,
      source: options.source ?? 'api',
    });
    handleQueryChanged(host, options.source ?? 'api', ['search']);
  };
  if (options.immediate || host.searchDebounceMs <= 0) commit();
  else {
    host.searchPending = true;
    host.requestUpdate();
    host.searchTimer = setTimeout(commit, host.searchDebounceMs);
    host.pendingCommit = commit;
  }
}

/** Executes flushSearch for WarDataList. */
export function flushSearch(host: DataListHost): void {
  clearTimeout(host.searchTimer);
  const commit = host.pendingCommit;
  host.pendingCommit = undefined;
  if (host.searchPending) commit?.();
}

/** Executes clearSearch for WarDataList. */
export function clearSearch(host: DataListHost): void {
  host.setSearchTerm('', { immediate: true });
}

/** Executes getHighlightRanges for WarDataList. */
export function getHighlightRanges(host: DataListHost, text: string): [number, number][] {
  return highlightRanges(text, host.searchTerm, host.searchNormalize);
}
