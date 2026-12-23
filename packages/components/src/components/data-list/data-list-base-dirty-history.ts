import { DataListBaseDiagnostics } from './data-list-base-diagnostics.js';
import { createTransaction, clearHistory, applyDiscardChanges, endTransaction, getChanges, redo, handleRetrySync, saveChanges, undo } from './data-list-dirty-history.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListChangeSet } from './editing.js';
import type { WarDataListItem } from './types.js';

export class DataListBaseDirtyHistory extends DataListBaseDiagnostics {

  /** Retries the sync that ended in a conflict, optionally with a resolution. */
  retrySync(resolution?: 'keep-local' | 'keep-server' | 'merge',): Promise<void> { return handleRetrySync(getDataListHost(this), resolution); }

  getChanges(): WarDataListChangeSet<WarDataListItem> { return getChanges(getDataListHost(this)); }

  saveChanges(): Promise<boolean> { return saveChanges(getDataListHost(this)); }

  discardChanges(): void { applyDiscardChanges(getDataListHost(this)); }

  undo(): boolean { return undo(getDataListHost(this)); }

  redo(): boolean { return redo(getDataListHost(this)); }

  beginTransaction(label?: string): void { createTransaction(getDataListHost(this), label); }

  endTransaction(): void { endTransaction(getDataListHost(this)); }

  clearHistory(): void { clearHistory(getDataListHost(this)); }
}
