import { toggleLocalGroup, updateExpandGroup, updateCollapseGroup } from './data-view-virtual-groups-detail.js';
import { getDataViewHost } from './data-view-host.js';
import { openDetail, closeDetail, expandItem, collapseItem, reloadChildren, expandToItem, visibleKeys, applyGroupSelection, applyGroupDeselection, getSelection } from './data-view-virtual-groups-detail.js';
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

  toggleLocalGroup(key: string): void {
    toggleLocalGroup(getDataViewHost(this), key);
  }

  expandGroup(keyPath: string[]): void {
    updateExpandGroup(getDataViewHost(this), keyPath);
  }

  collapseGroup(keyPath: string[]): void {
    updateCollapseGroup(getDataViewHost(this), keyPath);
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
    applyGroupSelection(getDataViewHost(this), keyPath);
  }

  deselectGroup(keyPath: string[]): void {
    applyGroupDeselection(getDataViewHost(this), keyPath);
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
