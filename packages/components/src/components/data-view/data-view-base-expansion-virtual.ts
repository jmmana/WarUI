import { notifyGroups, setGroups, toggleLocalGroup, expandGroup, collapseGroup } from './data-view-virtual-groups-detail.js';
import { getDataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import { openDetail, closeDetail, expandItem, collapseItem, reloadChildren, expandToItem, visibleKeys, selectGroup, deselectGroup, getSelection } from './data-view-virtual-groups-detail.js';
import { getPageInfo, scrollToItemKey, getScrollState, restoreScrollState, remeasure, measureVirtualItem, getItemOffset, resetItemSizes, getVisibleRange, hasMoreBefore, hasMoreAfter } from './data-view-scroll-state-export.js';
import type { WarDataViewKey } from './types.js';
import type { WarDataViewGroupSelection } from './groupselect.js';
import type { WarDataViewPageInfo } from './paging.js';
import type { WarDataViewScrollToItemOptions } from './scrolltokey.js';
import type { WarDataViewScrollState } from './scrollrestore.js';
import type { WarDataViewRange } from './virtualengine.js';
import { DataViewHooksVirtualBase } from './data-view-base-hooks-virtual.js';

/** Holds the group and detail expansion, scroll state and virtual item sizing of the data view. */
export class DataViewExpansionVirtualBase extends DataViewHooksVirtualBase {
  protected notifyGroups(): void {
    notifyGroups(getDataViewHost(this));
  }

  protected setGroups(
    keyPaths: string[][] | undefined,
    mode: boolean | 'toggle',
    source: 'user' | 'api',
    level?: number,
  ): void {
    setGroups(getDataViewHost(this), keyPaths, mode, source, level);
  }

  toggleLocalGroup(key: string): void {
    toggleLocalGroup(getDataViewHost(this), key);
  }

  expandGroup(keyPath: string[]): void {
    expandGroup(getDataViewHost(this), keyPath);
  }

  collapseGroup(keyPath: string[]): void {
    collapseGroup(getDataViewHost(this), keyPath);
  }

  openDetail(key: WarDataViewKey): void {
    openDetail(getDataViewHost(this), key);
  }

  closeDetail(key: WarDataViewKey): void {
    closeDetail(getDataViewHost(this), key);
  }

  expandItem(key: WarDataViewKey): void {
    expandItem(getDataViewHost(this), key);
  }

  collapseItem(key: WarDataViewKey): void {
    collapseItem(getDataViewHost(this), key);
  }

  reloadChildren(key: WarDataViewKey): void {
    reloadChildren(getDataViewHost(this), key);
  }

  expandToItem(key: WarDataViewKey): void {
    expandToItem(getDataViewHost(this), key);
  }

  visibleKeys(): WarDataViewKey[] {
    return visibleKeys(getDataViewHost(this));
  }

  selectGroup(keyPath: string[]): void {
    selectGroup(getDataViewHost(this), keyPath);
  }

  deselectGroup(keyPath: string[]): void {
    deselectGroup(getDataViewHost(this), keyPath);
  }

  getSelection(): WarDataViewGroupSelection | undefined {
    return getSelection(getDataViewHost(this));
  }

  getPageInfo(): WarDataViewPageInfo | undefined {
    return getPageInfo(getDataViewHost(this));
  }

  scrollToItemKey(
    key: WarDataViewKey,
    options?: WarDataViewScrollToItemOptions,
  ): Promise<void> {
    return scrollToItemKey(getDataViewHost(this), key, options);
  }

  getScrollState(): WarDataViewScrollState | undefined {
    return getScrollState(getDataViewHost(this));
  }

  restoreScrollState(state: WarDataViewScrollState): boolean {
    return restoreScrollState(getDataViewHost(this), state);
  }

  remeasure(): void {
    remeasure(getDataViewHost(this));
  }

  measureVirtualItem(key: WarDataViewKey, height: number): number {
    return measureVirtualItem(getDataViewHost(this), key, height);
  }

  getItemOffset(index: number): number {
    return getItemOffset(getDataViewHost(this), index);
  }

  resetItemSizes(fromIndex = 0): void {
    resetItemSizes(getDataViewHost(this), fromIndex);
  }

  getVisibleRange(): WarDataViewRange | undefined {
    return getVisibleRange(getDataViewHost(this));
  }

  get hasMoreBefore(): boolean {
    return hasMoreBefore(getDataViewHost(this));
  }

  get hasMoreAfter(): boolean {
    return hasMoreAfter(getDataViewHost(this));
  }
}
