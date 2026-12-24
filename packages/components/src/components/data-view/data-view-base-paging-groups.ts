import { retryBatch, hasMore, setPagerContainerWidth } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import { dataViewFeatures as F } from './features.js';
import { scrollToGroup, scrollToGroupItem, groupWindow, refreshGroup, refreshGroups } from './data-view-editing-selection-paging.js';
import { getLazyGroups, expandLazyGroup, collapseLazyGroup, loadMoreGroup, exportGroupedView, exportAllGroups, getViewState, setViewState } from './data-view-lazy-groups-view-state.js';
import { clearPersistedExpansion, updateExpandAll, updateCollapseAll } from './data-view-row-rendering.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewVirtualWindow } from './groupvirtual.js';
import type { WarDataViewLazyGroupState } from './grouplazysource.js';
import type {
  WarDataViewGroupExportOptions,
  WarDataViewViewState,
} from './groupexport.js';
import type { WarDataViewGroupExportAllOptions } from './groupserver-export.js';
import { DataViewHistorySelectionBase } from './data-view-base-history-selection.js';

/** Holds the batch retry, cursor paging, pager and lazy group handling of the data view. */
export class DataViewPagingGroupsBase extends DataViewHistorySelectionBase {
  retryBatch(): void {
    retryBatch(getDataViewHost(this));
  }

  loadNextCursor(): void {
    const host = getDataViewHost(this);
    applyFeatureCall(host, 'paging', () => F.loadNextCursor?.(host as never), undefined);
  }

  loadMore(): void {
    const host = getDataViewHost(this);
    applyFeatureCall(host, 'paging', () => F.loadMore?.(host as never), undefined);
  }

  get hasMore(): boolean {
    return hasMore(getDataViewHost(this));
  }

  refreshPage(): void {
    const host = getDataViewHost(this);
    applyFeatureCall(host, 'paging', () => F.refreshPaging?.(host as never), undefined);
  }

  setPagerContainerWidth(width: number): void {
    setPagerContainerWidth(getDataViewHost(this), width);
  }

  setPageSize(size: number | 'all'): void {
    const host = getDataViewHost(this);
    applyFeatureCall(host, 'paging', () => F.setPageSize?.(host as never, size), undefined);
  }

  /** Moves the pager to a page: `goToPage()` of the pager in the specification (`goToPage` here loads a server page). */
  goToPagerPage(page: number): void {
    const host = getDataViewHost(this);
    applyFeatureCall(host, 'paging', () => F.goToPagerPage?.(host as never, page, 'api'), undefined);
  }

  scrollToGroup(keyPath: string[]): void {
    scrollToGroup(getDataViewHost(this), keyPath);
  }

  scrollToGroupItem(key: WarDataViewKey): void {
    scrollToGroupItem(getDataViewHost(this), key);
  }

  groupWindow(
    scrollTop: number,
    viewport: number,
  ): WarDataViewVirtualWindow | undefined {
    return groupWindow(getDataViewHost(this), scrollTop, viewport);
  }

  refreshGroup(keyPath: string[]): void {
    refreshGroup(getDataViewHost(this), keyPath);
  }

  refreshGroups(): void {
    refreshGroups(getDataViewHost(this));
  }

  getLazyGroups(): WarDataViewLazyGroupState[] {
    return getLazyGroups(getDataViewHost(this));
  }

  expandLazyGroup(keyPath: string[]): void {
    expandLazyGroup(getDataViewHost(this), keyPath);
  }

  collapseLazyGroup(keyPath: string[]): void {
    collapseLazyGroup(getDataViewHost(this), keyPath);
  }

  loadMoreGroup(keyPath: string[]): void {
    loadMoreGroup(getDataViewHost(this), keyPath);
  }

  exportGroupedView(options: WarDataViewGroupExportOptions): string {
    return exportGroupedView(getDataViewHost(this), options);
  }

  /** The grouped export with every page of the server groups; `signal` cancels it. */
  exportAllGroups(options: WarDataViewGroupExportAllOptions): Promise<string> {
    return exportAllGroups(getDataViewHost(this), options);
  }

  getViewState(): WarDataViewViewState | undefined {
    return getViewState(getDataViewHost(this));
  }

  setViewState(state: WarDataViewViewState): void {
    setViewState(getDataViewHost(this), state);
  }

  clearPersistedExpansion(): void {
    clearPersistedExpansion(getDataViewHost(this));
  }

  expandAll(level?: number): void {
    updateExpandAll(getDataViewHost(this), level);
  }

  collapseAll(level?: number): void {
    updateCollapseAll(getDataViewHost(this), level);
  }
}
