import { measureItem, updateScrollToItem, getLocalGroups, getGroups } from './data-view-virtual-groups-detail.js';
import type { WarDataViewKey, WarDataViewGroupContext } from './types.js';
import { getDataViewHost } from './data-view-host.js';
import type { WarDataViewGroupInfo } from './grouping.js';
import { DataViewPointerFlipBase } from './data-view-base-pointer-flip.js';

/** Holds the hooks, virtual window, measuring and local group handling of the data view. */
export class DataViewHooksVirtualBase extends DataViewPointerFlipBase {

  /** Re-measures one rendered item and reports a size change. */
  measureItem(key: WarDataViewKey): number | undefined {
    return measureItem(getDataViewHost(this), key);
  }

  /** Scrolls so the item at a flat index is within the rendered window. */
  scrollToItem(index: number): void {
    updateScrollToItem(getDataViewHost(this), index);
  }

  /** Local groups of the visible items, by groupBy; null keys are Ungrouped. */
  get localGroups(): WarDataViewGroupContext[] {
    return getLocalGroups(getDataViewHost(this));
  }

  /** Every group key and count in rendered order, expanded or not. */
  getGroups(): WarDataViewGroupInfo[] {
    return getGroups(getDataViewHost(this));
  }
}
