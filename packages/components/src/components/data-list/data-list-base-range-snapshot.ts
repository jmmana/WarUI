import { DataListBaseQuerySort } from './data-list-base-query-sort.js';
import { getDataListHost } from './data-list-host.js';
import { applySnapshot,captureState,checksum,initRange,jumpTo,listElement,refreshItem,scheduleRange,syncRange } from './data-list-range-snapshot.js';
import type { WarDataListKey,WarDataListPreserveState } from './types.js';

export class DataListBaseRangeSnapshot extends DataListBaseQuerySort {
  private initRange(): void { initRange(getDataListHost(this)); }

  /** Moves the window so `index` is its first row; unloaded rows show placeholders at once. */
  jumpTo(index: number): void { jumpTo(getDataListHost(this), index); }

  private scheduleRange(): void { scheduleRange(getDataListHost(this)); }

  /** Rebuilds the window rows and optionally requests the pages that cover it. */
  private syncRange(fetch: boolean): void { syncRange(getDataListHost(this), fetch); }

  private listElement(): HTMLElement | null { return listElement(getDataListHost(this)); }

  private captureState(override?: WarDataListPreserveState): void { captureState(getDataListHost(this), override); }

  private applySnapshot(): void { applySnapshot(getDataListHost(this)); }

  refreshItem(key: WarDataListKey): void { refreshItem(getDataListHost(this), key); }

  private checksum(item: unknown): string | undefined { return checksum(getDataListHost(this), item); }
}
