import { DataListBasePointerSelection } from './data-list-base-pointer-selection.js';
import { getDataListHost } from './data-list-host.js';
import { addSortField,clearSearch,clearSort,flushSearch,getHighlightRanges,getQuery,moveSortField,queryChanged,removeSortField,resetQuery,runQuery,setQuery,setSearchTerm,setSort,toggleSort } from './data-list-query-sort.js';
import { type WarDataListQueryDirection,type WarDataListQueryFilterModel,type WarDataListQuerySortEntry } from './query.js';
import type { WarDataListItem } from './types.js';
import type { WarDataList } from './war-data-list.js';

export class DataListBaseQuerySort extends DataListBasePointerSelection {
  private runQuery(items: WarDataListItem[]): WarDataListItem[] { return runQuery(getDataListHost(this), items); }

  getQuery(): { sort: WarDataListQuerySortEntry[]; filter?: WarDataListQueryFilterModel; search: string; facets: Record<string, unknown[]>; } { return getQuery(getDataListHost(this)); }

  setQuery(query: Partial<ReturnType<WarDataList['getQuery']>>, source: 'api' | 'user' | 'restore' | 'url' = 'api',): void { setQuery(getDataListHost(this), query, source); }

  resetQuery(): void { resetQuery(getDataListHost(this)); }

  private queryChanged(source: string, changed: string[]): void { queryChanged(getDataListHost(this), source, changed); }

  setSort(model: WarDataListQuerySortEntry[], source = 'api'): void { setSort(getDataListHost(this), model, source); }

  clearSort(): void { clearSort(getDataListHost(this)); }

  toggleSort(field: string, additive = false): void { toggleSort(getDataListHost(this), field, additive); }

  addSortField(field: string, direction: WarDataListQueryDirection = 'asc',): void { addSortField(getDataListHost(this), field, direction); }

  removeSortField(field: string): void { removeSortField(getDataListHost(this), field); }

  moveSortField(field: string, toIndex: number): void { moveSortField(getDataListHost(this), field, toIndex); }

  setSearchTerm(term: string, options: { immediate?: boolean; source?: string } = {},): void { setSearchTerm(getDataListHost(this), term, options); }

  flushSearch(): void { flushSearch(getDataListHost(this)); }

  clearSearch(): void { clearSearch(getDataListHost(this)); }

  getHighlightRanges(text: string): [number, number][] { return getHighlightRanges(getDataListHost(this), text); }
}
