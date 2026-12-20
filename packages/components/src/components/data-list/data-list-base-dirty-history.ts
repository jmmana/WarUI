import { DataListBaseDiagnostics } from './data-list-base-diagnostics.js';
import { beginTransaction,clearHistory,discardChanges,endTransaction,findByKey,getChanges,markDirtyState,redo,replaceByKey,retrySync,runSync,saveChanges,undo } from './data-list-dirty-history.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListChangeSet } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';

export class DataListBaseDirtyHistory extends DataListBaseDiagnostics {
  private markDirtyState(): void { markDirtyState(getDataListHost(this)); }

  private runSync(change: { type: string; key?: WarDataListKey; item?: WarDataListItem; keys?: WarDataListKey[]; }, rollback: WarDataListItem[],): Promise<void> { return runSync(getDataListHost(this), change, rollback); }

  private findByKey(key: WarDataListKey): WarDataListItem { return findByKey(getDataListHost(this), key); }

  private replaceByKey(key: WarDataListKey, next: WarDataListItem): void { replaceByKey(getDataListHost(this), key, next); }

  /** Retries the sync that ended in a conflict, optionally with a resolution. */
  retrySync(resolution?: 'keep-local' | 'keep-server' | 'merge',): Promise<void> { return retrySync(getDataListHost(this), resolution); }

  getChanges(): WarDataListChangeSet<WarDataListItem> { return getChanges(getDataListHost(this)); }

  saveChanges(): Promise<boolean> { return saveChanges(getDataListHost(this)); }

  discardChanges(): void { discardChanges(getDataListHost(this)); }

  undo(): boolean { return undo(getDataListHost(this)); }

  redo(): boolean { return redo(getDataListHost(this)); }

  beginTransaction(label?: string): void { beginTransaction(getDataListHost(this), label); }

  endTransaction(): void { endTransaction(getDataListHost(this)); }

  clearHistory(): void { clearHistory(getDataListHost(this)); }
}
