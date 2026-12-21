import type { DataListHost } from './data-list-host.js';
import type { WarDataListChangeSet } from './editing.js';
import { detectConflict,diffItems,isDirtySet,resolveConflict } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';
import { ensureHistory, itemKeyOf } from './data-list-keyboard-focus.js';

/** Executes endTransaction for WarDataList. */
export function endTransaction(host: DataListHost): void {
  host.history?.end();
  host.event('historyChange', {
    canUndo: host.canUndo,
    canRedo: host.canRedo,
  });
}

/** Executes clearHistory for WarDataList. */
export function clearHistory(host: DataListHost): void {
  host.history?.clear();
  host.event('historyChange', { canUndo: false, canRedo: false });
}

/** Executes markDirtyState for WarDataList. */
export function markDirtyState(host: DataListHost): void {
  if (host.commitMode !== 'batch') return;
  const dirty = host.isDirty;
  if (dirty !== host.lastDirty) {
    host.lastDirty = dirty;
    host.event('dirtyChange', { dirty, changes: host.getChanges() });
  }
  host.requestUpdate();
}

type SyncChange = { type: string; key?: WarDataListKey; item?: WarDataListItem; keys?: WarDataListKey[]; };

/** Sends one item to the sync handler and resolves server conflicts. */
async function getAttemptSync(host: DataListHost, handler: NonNullable<DataListHost['syncHandler']>, change: SyncChange, item: WarDataListItem): Promise<void> {
  const result = await handler({ ...change, item });
  const server = (result as { conflict?: WarDataListItem } | undefined)
    ?.conflict;
  if (server !== undefined && host.versionField && item !== undefined) {
    const key = change.key as string | number;
    const conflict = detectConflict(
      key,
      item,
      server,
      host.versionField,
    ) ?? {
      key,
      local: item,
      server,
      localVersion: undefined,
      serverVersion: undefined,
    };
    host.event('syncConflict', conflict);
    if (host.conflictResolver) {
      const resolved = resolveConflict(
        conflict,
        await host.conflictResolver(conflict),
        host.versionField,
      );
      getReplaceByKey(host, key, resolved);
      await getAttemptSync(host, handler, change, resolved);
      return;
    }
    host.conflict = conflict;
    host.conflictRetry = async () =>
      getAttemptSync(host, handler, change, getByKey(host, key));
    host.requestUpdate();
    throw new Error('conflict');
  }
  const saved = (result as { item?: WarDataListItem } | undefined)?.item;
  if (saved !== undefined && change.key !== undefined)
    getReplaceByKey(host, change.key, saved);
}

/** Executes runSync for WarDataList. */
export async function handleRunSync(host: DataListHost, change: SyncChange, rollback: WarDataListItem[],): Promise<void> {
  const handler = host.syncHandler;
  if (!handler) return;
  const keys = change.keys ?? (change.key !== undefined ? [change.key] : []);
  keys.forEach((key) => host.pendingKeys.add(key));
  host.event('itemSyncing', change);
  if (!host.optimistic) host.requestUpdate();
  try {
    await getAttemptSync(host, handler, change, change.item);
    keys.forEach((key) => host.pendingKeys.delete(key));
    host.event('syncSuccess', change);
  } catch (error) {
    keys.forEach((key) => host.pendingKeys.delete(key));
    if ((error as Error).message !== 'conflict') {
      host.items = rollback;
      host.event('rollback', { change, error });
    }
    host.event('syncError', { change, error });
  }
  host.requestUpdate();
}

/** Executes findByKey for WarDataList. */
export function getByKey(host: DataListHost, key: WarDataListKey): WarDataListItem {
  return host.current().find((item, i) => itemKeyOf(host, item, i) === key);
}

/** Executes replaceByKey for WarDataList. */
export function getReplaceByKey(host: DataListHost, key: WarDataListKey, next: WarDataListItem): void {
  host.items = host.current().map((item, i) =>
    itemKeyOf(host, item, i) === key ? next : item,
  );
}

/** Executes retrySync for WarDataList. */
export async function handleRetrySync(host: DataListHost, resolution?: 'keep-local' | 'keep-server' | 'merge',): Promise<void> {
  const conflict = host.conflict;
  if (conflict && resolution && host.versionField) {
    getReplaceByKey(host, 
      conflict.key,
      resolveConflict(conflict, resolution, host.versionField),
    );
    host.conflict = undefined;
  }
  const retry = host.conflictRetry;
  host.conflictRetry = undefined;
  if (retry) {
    try {
      await retry();
      host.conflict = undefined;
      host.event('syncSuccess', { key: conflict?.key });
    } catch (error) {
      host.event('syncError', { error });
    }
  }
  host.requestUpdate();
}

/** Executes getChanges for WarDataList. */
export function getChanges(host: DataListHost): WarDataListChangeSet<WarDataListItem> {
  return diffItems(
    host.baseline ?? host.current(),
    host.current(),
    (item, i) => itemKeyOf(host, item, i),
  );
}

/** Executes saveChanges for WarDataList. */
export async function saveChanges(host: DataListHost): Promise<boolean> {
  if (!host.batchSyncHandler) return false;
  const changes = host.getChanges();
  if (!isDirtySet(changes)) return true;
  try {
    await host.batchSyncHandler(changes);
    host.baseline = host.current();
    host.lastDirty = false;
    host.event('dirtyChange', { dirty: false, changes: host.getChanges() });
    host.event('syncSuccess', { changes });
    host.requestUpdate();
    return true;
  } catch (error) {
    host.event('syncError', { error });
    return false;
  }
}

/** Executes discardChanges for WarDataList. */
export function getDiscardChanges(host: DataListHost): void {
  if (host.baseline) host.items = host.baseline;
  host.history?.clear();
  markDirtyState(host);
}

/** Executes undo for WarDataList. */
export function undo(host: DataListHost): boolean {
  const entry = host.history?.undo();
  if (entry)
    host.event('historyChange', {
      canUndo: host.canUndo,
      canRedo: host.canRedo,
      label: entry.label,
      action: 'undo',
    });
  return !!entry;
}

/** Executes redo for WarDataList. */
export function redo(host: DataListHost): boolean {
  const entry = host.history?.redo();
  if (entry)
    host.event('historyChange', {
      canUndo: host.canUndo,
      canRedo: host.canRedo,
      label: entry.label,
      action: 'redo',
    });
  return !!entry;
}

/** Executes beginTransaction for WarDataList. */
export function getBeginTransaction(host: DataListHost, label?: string): void {
  ensureHistory(host).begin(label);
}
