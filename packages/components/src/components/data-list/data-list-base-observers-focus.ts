import { DataListBaseNodesDetails } from './data-list-base-nodes-details.js';
import { getDataListHost } from './data-list-host.js';
import { focusItem, remeasure } from './data-list-observers-focus.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseObserversFocus extends DataListBaseNodesDetails {

  /** Re-reads every rendered item size and reports the ones that changed. */
  remeasure(): void { remeasure(getDataListHost(this)); }

  /** Moves keyboard focus to the item with the given key. */
  focusItem(key: WarDataListKey): boolean { return focusItem(getDataListHost(this), key); }
}
