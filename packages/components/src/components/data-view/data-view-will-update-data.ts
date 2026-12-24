import type { PropertyValues } from 'lit';
import { handleUrlRestore } from './data-view-feature-calls.js';
import { dataViewFeatures as F } from './features.js';
import type { DataViewHost } from './data-view-host.js';
import type { WarDataView } from './war-data-view.js';
import type * as Transition from './features/transition.js';
import { reindex } from './data-view-masonry-strip-index.js';
import { callProvider, loadRequery } from './data-view-remote-requery.js';
import type * as PersistedModule from './features/persisted-layout.js';
import { queryStateChanged } from './data-view-facets-search-layout.js';

type PersistedLayout = typeof PersistedModule;

/** Reacts to changed data, source and query properties before an update. */
export function handleDataWillUpdate(host: DataViewHost, changes: PropertyValues<WarDataView>): void {
  if (
    changes.has('selectionMode') &&
    changes.get('selectionMode') !== undefined
  )
    F.reconcileSelectionMode?.(host);
  if (changes.has('virtualization') && host.virtualization?.enabled)
    host.virtual = true;
  const isFiltered = isNewFilter(host, changes);
  handleGroupOptions(host, changes, isFiltered);
  if (!host.hasUpdated && (host.presetStorage || host.presets.length))
    void host.loadPresets().then(() => {
      if (host.defaultPresetId) host.applyPreset(host.defaultPresetId);
    });
  handleHasUpdated(host, changes, isFiltered);
}

/** Per host, the filter expression last acted on. */
const actedFilters = new WeakMap<DataViewHost, unknown>();

/**
 * True when the filter itself changed. The query code asks for another update
 * when it arrives, and that one must not send the same filter again.
 */
function isNewFilter(host: DataViewHost, changes: PropertyValues<WarDataView>): boolean {
  if (!changes.has('filterExpression')) return false;
  const last = actedFilters.get(host);
  actedFilters.set(host, host.filterExpression);
  return last !== host.filterExpression;
}

/** Handles has updated for willUpdateData. */
function handleHasUpdated(host: DataViewHost, changes: PropertyValues<WarDataView>, isFiltered: boolean) {
  if (host.hasUpdated &&
    changes.has('urlSync') &&
    host.urlSync?.enabled !== false) {
    handleUrlRestore(host);
  }
  if (host.hasUpdated &&
    !host.restoringState &&
    (changes.has('sortDescriptors') ||
      changes.has('searchText') ||
      changes.has('searchScope') ||
      changes.has('facetState') ||
      isFiltered))
    queueMicrotask(() => queryStateChanged(host));
  handleHas(changes, host);
  if (changes.has('groupDescriptors') && host.remoteOperations.grouping) {
    host.groupStates.clear();
    host.expandedGroupKeys = [];
    loadRequery(host, 'group');
  }
  if (changes.has('sortDescriptors') && host.remoteOperations.sort)
    loadRequery(host, 'sort');
  if (isFiltered && host.remoteOperations.filter) {
    if (host.remoteOperations.paging && host.pageIndex !== 0)
      host.pageIndex = 0;
    loadRequery(host, 'filter', host.filterDebounce);
  }
  if ((changes.has('pageIndex') || changes.has('pageSize')) &&
    host.remoteOperations.paging &&
    changes.get('pageIndex') !== undefined) {
    const detail = { pageIndex: host.pageIndex, pageSize: host.pageSize };
    host.onPageChange?.(detail);
    host.emit('page-change', detail);
    loadRequery(host, 'page');
  }
}

/** Handles has for willUpdateData. */
function handleHas(changes: PropertyValues<WarDataView>, host: DataViewHost) {
  if ((changes.has('searchFields') || changes.has('searchScope')) &&
    host.searchScope &&
    !host.searchFieldList()?.some((f) => f.field === host.searchScope))
    host.searchScope = '';
  if ((changes.has('multiSort') || changes.has('maxSortLevels')) &&
    host.hasUpdated) {
    const cap = host.multiSort ? Math.max(1, host.maxSortLevels) : 1;
    if (host.sortDescriptors.length > cap)
      host.setSort(host.getSort().slice(0, cap), 'api');
  }
  if (changes.has('persistLayout'))
    host.feature<PersistedLayout>('persistedLayout')?.applyPersisted(host);
  if ((changes.has('layout') && changes.get('layout') !== undefined) ||
    (changes.has('density') && changes.get('density') !== undefined) ||
    (changes.has('gridColumns') && changes.get('gridColumns') !== undefined))
    host.feature<PersistedLayout>('persistedLayout')?.setPersisted(host);
  if (changes.has('layout') && changes.get('layout') !== undefined) {
    host.feature<typeof Transition>('transition')?.setFlip(host);
    const active = host.shadowRoot?.activeElement as HTMLElement | null;
    host.restoreFocusKey = active ? host.focusedKey : undefined;
    if (!host.preserveFocus) active?.blur();
    if (!host.announcement.startsWith('Layout:'))
      host.announcement = `Layout: ${host.layout}`;
  }
  if (changes.has('keyField') ||
    changes.has('keyFn') ||
    changes.has('fieldMap'))
    reindex(host);
  if (changes.has('dataProvider')) {
    const provider = host.dataProvider;
    if (provider) {
      if (typeof provider.load !== 'function')
        throw new TypeError('WarDataView dataProvider.load is required');
      host.reason = 'initial';
      host.data = (request) => callProvider(host, provider, request);
    }
  } else if (changes.has('query') && host.dataProvider) loadRequery(host, 'query');
}

/** Handles group options for willUpdateData. */
function handleGroupOptions(host: DataViewHost, changes: PropertyValues<WarDataView>, isFiltered: boolean) {
  if (host.groupOptions?.expansionPersistence)
    F.restoreExpansion?.(host);
  if (changes.has('mode') && host.mode === 'server')
    host.remoteOperations = {
      sort: true,
      filter: true,
      paging: true,
      grouping: true,
    };
  F.applyPagedSource?.(host);
  if (changes.has('dataSource') && host.dataSource) {
    const source = host.dataSource;
    host.dataProvider = {
      load: async ({ signal, query }) => {
        host.facetCountsLoading = host.requestFacetCounts;
        try {
          const response = await source.query(query, { signal });
          if (!response ||
            !Array.isArray(response.items) ||
            (response.total !== undefined &&
              response.total !== null &&
              typeof response.total !== 'number'))
            throw new TypeError(
              'dataSource.query must resolve { items, total }'
            );
          return response;
        } catch (error) {
          host.facetCountsLoading = false;
          if (!signal.aborted) host.onQueryError?.(error);
          throw error;
        }
      },
    };
  }
  if (host.mode === 'server' &&
    host.hasUpdated &&
    (changes.has('searchText') ||
      changes.has('searchScope') ||
      changes.has('facetState') ||
      isFiltered))
    loadRequery(host, 'filter');
}
