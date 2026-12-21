import { DataListBaseQuerySort } from './data-list-base-query-sort.js';
import { getDataListHost } from './data-list-host.js';
import { jumpTo, refreshItem } from './data-list-range-snapshot.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseRangeSnapshot extends DataListBaseQuerySort {

  /** Moves the window so `index` is its first row; unloaded rows show placeholders at once. */
  jumpTo(index: number): void { jumpTo(getDataListHost(this), index); }

  refreshItem(key: WarDataListKey): void { refreshItem(getDataListHost(this), key); }
}
