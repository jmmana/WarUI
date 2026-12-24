import { toggleLocalGroup, updateExpandGroup, updateCollapseGroup } from './data-view-virtual-groups-detail.js';
import { getDataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import { applyFeatureCall, loadFeatureAnswer } from './data-view-feature-calls.js';
import { openDetail, closeDetail, expandItem, collapseItem, reloadChildren, expandToItem, visibleKeys, applyGroupSelection, applyGroupDeselection, getSelection } from './data-view-virtual-groups-detail.js';
import { getPageInfo, getScrollState, remeasure, measureVirtualItem, getItemOffset, resetItemSizes, getVisibleRange, hasMoreBefore, hasMoreAfter } from './data-view-scroll-state-export.js';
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

  /** The group selection; with `{ flat: true }`, the selected keys alone. */
  getSelection(): WarDataViewGroupSelection | undefined;
  getSelection(options: { flat: true }): WarDataViewKey[];
  getSelection(options?: { flat?: boolean }): WarDataViewGroupSelection | WarDataViewKey[] | undefined {
    const host = getDataViewHost(this);
    return options?.flat ? [...host.selectedKeys] : getSelection(host);
  }

  getPageInfo(): WarDataViewPageInfo | undefined {
    return getPageInfo(getDataViewHost(this));
  }

  /** Scrolls to an item by key: `scrollToItem(key)` in the specification (`scrollToItem` here takes an index). */
  scrollToItemKey(
    key: WarDataViewKey,
    options?: WarDataViewScrollToItemOptions,
  ): Promise<void> {
    const host = getDataViewHost(this);
    return loadFeatureAnswer(host, 'paging', () => F.scrollToItemKey?.(host as never, key, options), undefined);
  }

  /** Turns to the page that holds the item and scrolls to it; false when it is not there. */
  scrollToKey(key: WarDataViewKey): Promise<boolean> {
    const host = getDataViewHost(this);
    return loadFeatureAnswer(host, 'paging', () => F.scrollToKey?.(host as never, key), false);
  }

  getScrollState(): WarDataViewScrollState | undefined {
    return getScrollState(getDataViewHost(this));
  }

  restoreScrollState(state: WarDataViewScrollState): boolean {
    const host = getDataViewHost(this);
    return applyFeatureCall(host, 'paging', () => F.restoreScrollState?.(host, state), false);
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
