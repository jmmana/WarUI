import { retryBatch, loadNextCursor, loadMore, hasMore, refreshPage, setPagerContainerWidth, setPageSize, goToPagerPage } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import { scrollToGroup, scrollToGroupItem, groupWindow, refreshGroup, refreshGroups } from './data-view-editing-selection-paging.js';
import { getLazyGroups, expandLazyGroup, collapseLazyGroup, loadMoreGroup, exportGroupedView, getViewState, setViewState } from './data-view-lazy-groups-view-state.js';
import { clearPersistedExpansion, expandAll, collapseAll } from './data-view-row-rendering.js';
import { key } from './data-view-masonry-strip-index.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewVirtualWindow } from './groupvirtual.js';
import type { WarDataViewLazyGroupState } from './grouplazysource.js';
import type {
  WarDataViewGroupExportOptions,
  WarDataViewViewState,
} from './groupexport.js';
import { DataViewHistorySelectionBase } from './data-view-base-history-selection.js';

/** Holds the batch retry, cursor paging, pager and lazy group handling of the data view. */
export class DataViewPagingGroupsBase extends DataViewHistorySelectionBase {
  retryBatch(): void {
    retryBatch(getDataViewHost(this));
  }

  loadNextCursor(): void {
    loadNextCursor(getDataViewHost(this));
  }

  loadMore(): void {
    loadMore(getDataViewHost(this));
  }

  get hasMore(): boolean {
    return hasMore(getDataViewHost(this));
  }

  refreshPage(): void {
    refreshPage(getDataViewHost(this));
  }

  setPagerContainerWidth(width: number): void {
    setPagerContainerWidth(getDataViewHost(this), width);
  }

  setPageSize(size: number | 'all'): void {
    setPageSize(getDataViewHost(this), size);
  }

  goToPagerPage(page: number): void {
    goToPagerPage(getDataViewHost(this), page);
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
    expandAll(getDataViewHost(this), level);
  }

  collapseAll(level?: number): void {
    collapseAll(getDataViewHost(this), level);
  }
}
