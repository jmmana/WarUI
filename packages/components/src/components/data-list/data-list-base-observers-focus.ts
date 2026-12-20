import { DataListBaseNodesDetails } from './data-list-base-nodes-details.js';
import { getDataListHost } from './data-list-host.js';
import { focusIndex,focusItem,followFocus,observeItems,remeasure } from './data-list-observers-focus.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseObserversFocus extends DataListBaseNodesDetails {
  private observeItems(): void { observeItems(getDataListHost(this)); }

  /** Re-reads every rendered item size and reports the ones that changed. */
  remeasure(): void { remeasure(getDataListHost(this)); }

  private followFocus(index: number): void { followFocus(getDataListHost(this), index); }

  private focusIndex(index: number): void { focusIndex(getDataListHost(this), index); }

  /** Moves keyboard focus to the item with the given key. */
  focusItem(key: WarDataListKey): boolean { return focusItem(getDataListHost(this), key); }
}
