import { callHook } from './data-view-flip-media-hooks.js';
import { runHooks, sizeOf, computeWindow, measureItem, scrollToItem, localGroups, groupTree, getGroups } from './data-view-virtual-groups-detail.js';
import type {
  WarDataViewItemHook,
  WarDataViewHookContext,
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewGroupContext,
} from './types.js';
import { getDataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import { dataViewFeatures as F } from './features.js';
import type { WarDataViewGroupInfo } from './grouping.js';
import { DataViewPointerFlipBase } from './data-view-base-pointer-flip.js';

/** Holds the hooks, virtual window, measuring and local group handling of the data view. */
export class DataViewHooksVirtualBase extends DataViewPointerFlipBase {
  protected callHook(
    hook: WarDataViewItemHook | undefined,
    context: WarDataViewHookContext,
  ): void {
    callHook(getDataViewHost(this), hook, context);
  }

  /** Diffs rendered rows against the last pass and fires the render hooks. */
  protected runHooks(all: boolean): void {
    runHooks(getDataViewHost(this), all);
  }

  protected sizeOf(key: WarDataViewKey): number {
    return sizeOf(getDataViewHost(this), key);
  }

  /** Computes the rendered window, with the focused row always kept mounted. */
  protected computeWindow(
    flat: [WarDataViewKey, WarDataViewItem][],
  ): [WarDataViewKey, WarDataViewItem][] {
    return computeWindow(getDataViewHost(this), flat);
  }

  /** Re-measures one rendered item and reports a size change. */
  measureItem(key: WarDataViewKey): number | undefined {
    return measureItem(getDataViewHost(this), key);
  }

  /** Scrolls so the item at a flat index is within the rendered window. */
  scrollToItem(index: number): void {
    scrollToItem(getDataViewHost(this), index);
  }

  /** Local groups of the visible items, by groupBy; null keys are Ungrouped. */
  get localGroups(): WarDataViewGroupContext[] {
    return localGroups(getDataViewHost(this));
  }

  protected groupTree(): ReturnType<NonNullable<typeof F.groupTreeFor>> | null {
    return groupTree(getDataViewHost(this));
  }

  /** Every group key and count in rendered order, expanded or not. */
  getGroups(): WarDataViewGroupInfo[] {
    return getGroups(getDataViewHost(this));
  }
}
