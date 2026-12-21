import { setSearch, clearSearch, flushSearch, setSearchScope, searchFieldList, searchInput, clearFilters, emptyReason } from './data-view-facets-search-layout.js';
import { getDataViewHost, getDataViewElement } from './data-view-host.js';
import type { WarDataViewSearchField, WarDataViewEmptyReason } from './types.js';
import { dataViewFeatures as F } from './features.js';
import type { WarDataView } from './war-data-view.js';
import { DataViewToolbarFilterBase } from './data-view-base-toolbar-filter.js';
import { handleRunHooks } from './data-view-virtual-groups-detail.js';
import { clearPoll } from './data-view-group-paging-polling.js';
import { detachSource } from './data-view-remote-mutations.js';

/** Holds the search, empty state, connect and disconnect handling of the data view. */
export class DataViewSearchEmptyBase extends DataViewToolbarFilterBase {
  protected static readonly liveViews = new Set<WarDataView>();

  /** Applies a search query now; fires onSearchChange once per change. */
  setSearch(text: string, source: 'user' | 'api' = 'api'): void {
    setSearch(getDataViewHost(this), text, source);
  }

  clearSearch(): void {
    clearSearch(getDataViewHost(this));
  }

  /** Applies any pending debounced query right away. */
  flushSearch(): void {
    flushSearch(getDataViewHost(this));
  }

  setSearchScope(scope: string): void {
    setSearchScope(getDataViewHost(this), scope);
  }

  /** @internal */ searchFieldList(): WarDataViewSearchField[] | undefined {
    return searchFieldList(getDataViewHost(this));
  }

  /** @internal */ searchInput(value: string): void {
    searchInput(getDataViewHost(this), value);
  }

  /** Clears search text and filters, then moves focus to the first item. */
  clearFilters(): void {
    clearFilters(getDataViewHost(this));
  }

  get emptyReason(): WarDataViewEmptyReason {
    return emptyReason(getDataViewHost(this));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.urlSync && this.urlSync.enabled !== false) {
      const restored = F.parseQueryState?.(
        location.search,
        this.urlSync.paramPrefix,
      );
      if (restored) this.setQueryState(restored);
    }
    document.addEventListener('visibilitychange', this.onVisibility);
    DataViewSearchEmptyBase.liveViews.add(getDataViewElement(this));
    this.addEventListener('scroll', getDataViewHost(this).onHostScroll);
    if (this.autoLoad && this.source && !Array.isArray(this.source))
      void getDataViewHost(this).load();
  }

  override disconnectedCallback(): void {
    clearTimeout(this.searchTimer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.responsiveObserver?.disconnect();
    DataViewSearchEmptyBase.liveViews.delete(getDataViewElement(this));
    this.removeEventListener('scroll', getDataViewHost(this).onHostScroll);
    clearPoll(getDataViewHost(this));
    detachSource(getDataViewHost(this));
    this.mediaObserver?.disconnect();
    this.mediaObserver = undefined;
    handleRunHooks(getDataViewHost(this), true);
    super.disconnectedCallback();
  }
}
