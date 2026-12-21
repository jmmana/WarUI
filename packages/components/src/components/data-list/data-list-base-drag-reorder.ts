import { DataListBaseDirtyHistory } from './data-list-base-dirty-history.js';
import { getMoveAll, getMoveItem, getMoveSelected } from './data-list-drag-reorder.js';
import { getDataListHost } from './data-list-host.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseDragReorder extends DataListBaseDirtyHistory {
  /** Moves an item to an index; the order change fires itemReorder. */
  moveItem(key: WarDataListKey, toIndex: number): boolean { return getMoveItem(getDataListHost(this), key, toIndex); }

  /** Moves the selected keys (or all) to the paired list. */
  moveSelected(): number { return getMoveSelected(getDataListHost(this)); }

  moveAll(): number { return getMoveAll(getDataListHost(this)); }
}
