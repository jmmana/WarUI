import { DataListBaseDirtyHistory } from './data-list-base-dirty-history.js';
import { updateMoveAll, updateMoveItem, updateMoveSelected } from './data-list-drag-reorder.js';
import { getDataListHost } from './data-list-host.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseDragReorder extends DataListBaseDirtyHistory {
  /** Moves an item to an index; the order change fires itemReorder. */
  moveItem(key: WarDataListKey, toIndex: number): boolean { return updateMoveItem(getDataListHost(this), key, toIndex); }

  /** Moves the selected keys (or all) to the paired list. */
  moveSelected(): number { return updateMoveSelected(getDataListHost(this)); }

  moveAll(): number { return updateMoveAll(getDataListHost(this)); }
}
