import { DataListBaseDirtyHistory } from './data-list-base-dirty-history.js';
import { conflictView,dropIndicatorFor,editorKeys,localBatching,moveAll,moveItem,moveSelected,rowRects,scrollWhileDragging } from './data-list-drag-reorder.js';
import { getDataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseDragReorder extends DataListBaseDirtyHistory {
  /** Moves an item to an index; the order change fires itemReorder. */
  moveItem(key: WarDataListKey, toIndex: number): boolean { return moveItem(getDataListHost(this), key, toIndex); }

  private editorKeys(event: KeyboardEvent, row: Row): boolean { return editorKeys(getDataListHost(this), event, row); }

  private rowRects(): { top: number; bottom: number }[] { return rowRects(getDataListHost(this)); }

  private scrollWhileDragging(pointerY: number): void { scrollWhileDragging(getDataListHost(this), pointerY); }

  private dropIndicatorFor(row: Row) { return dropIndicatorFor(getDataListHost(this), row); }

  /** Moves the selected keys (or all) to the paired list. */
  moveSelected(): number { return moveSelected(getDataListHost(this)); }

  moveAll(): number { return moveAll(getDataListHost(this)); }

  private conflictView() { return conflictView(getDataListHost(this)); }

  private localBatching(): boolean { return localBatching(getDataListHost(this)); }
}
