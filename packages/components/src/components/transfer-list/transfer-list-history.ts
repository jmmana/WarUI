import type { TransferApi } from './transfer-list-api-types.js';
import type { Buckets, TransferSelection } from './transfer-list-data-types.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleBuckets, handleEnsure, handleOut, handleSnap } from './transfer-list-model.js';
import type { TransferSnapshot } from './transfer-state.js';

/** Computes canUndo for WarTransferList. */
export function canUndo(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  return internals.hist.canUndo;
}

/** Computes canRedo for WarTransferList. */
export function canRedo(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  return internals.hist.canRedo;
}

/** Executes syncHistory for WarTransferList. */
export function syncHistory(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.hist.max = host.maxHistory ?? 100;
  internals.hist.coalesceMs = host.coalesceMs ?? 0;
}

/** Executes apply for WarTransferList. */
export function apply(host: TransferListHost, snap: TransferSnapshot, trigger: string): void {
  const internals = getTransferListInternals(host);
  const previous = handleBuckets(host);
  internals.replaying = true;
  internals.rev++;
  if (!host.controlled && host.value === undefined)
    internals.uncontrolled = { ...snap };
  internals.replaying = false;
  const detail = {
    value: handleOut(host, snap),
    previousValue: handleOut(host, previous),
    trigger,
  };
  host.requestUpdate();
  handleFire(host, 'input', 'onInput', detail);
  handleFire(host, 'change', 'onValueChange', detail, [detail.value, detail]);
  handleFire(host, 'historychange', 'onHistoryChange', handleHistoryDetail(host));
}

/** Executes historyDetail for WarTransferList. */
export function handleHistoryDetail(host: TransferListHost): Record<string, unknown> {
  const internals = getTransferListInternals(host);
  return {
    canUndo: internals.hist.canUndo,
    canRedo: internals.hist.canRedo,
    undoCount: internals.hist.past.length,
    redoCount: internals.hist.future.length,
  };
}

/** Executes undo for WarTransferList. */
export function handleUndo(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  if (!host.history || host.readOnly || host.disabled) return false;
  syncHistory(host);
  const e = internals.hist.undo();
  if (!e) return false;
  apply(host, e.before, 'undo');
  return true;
}

/** Executes redo for WarTransferList. */
export function handleRedo(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  if (!host.history || host.readOnly || host.disabled) return false;
  syncHistory(host);
  const e = internals.hist.redo();
  if (!e) return false;
  apply(host, e.after, 'redo');
  return true;
}

/** Executes beginTransaction for WarTransferList. */
export function handleBeginTransaction(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  syncHistory(host);
  internals.hist.begin(handleSnap(host));
}

/** Executes commitTransaction for WarTransferList. */
export function handleCommitTransaction(host: TransferListHost, label = 'transaction'): void {
  const internals = getTransferListInternals(host);
  if (internals.hist.commit(handleSnap(host), label, Date.now()))
    handleFire(host, 'historychange', 'onHistoryChange', handleHistoryDetail(host));
  host.requestUpdate();
}

/** Executes transaction for WarTransferList. */
export function handleTransaction(host: TransferListHost, fn: () => void, label = 'transaction'): void {
  host.beginTransaction();
  try {
    fn();
  } finally {
    host.commitTransaction(label);
  }
}

/** Executes getHistory for WarTransferList. */
export function getHistory(host: TransferListHost): { past: Array<{ label: string; time: number }>; future: Array<{ label: string; time: number }>; } & Record<string, unknown> {
  const internals = getTransferListInternals(host);
  const pick = (e: {
    label: string;
    time: number;
  }): { label: string; time: number } => ({ label: e.label, time: e.time });
  return {
    past: internals.hist.past.map(pick),
    future: internals.hist.future.map(pick),
    ...handleHistoryDetail(host),
  };
}

/** Executes clearHistory for WarTransferList. */
export function handleClearHistory(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.hist.clear();
  handleFire(host, 'historychange', 'onHistoryChange', handleHistoryDetail(host));
  host.requestUpdate();
}

/** Executes transaction for WarTransferList. */
export async function handleTransactionValue<T>(host: TransferListHost, fn: (api: TransferApi) => T | Promise<T>): Promise<T> {
  const internals = getTransferListInternals(host);
  const outer = internals.tx === 0;
  let snap: { value: Buckets; sel: TransferSelection } | undefined;
  if (outer) {
    handleEnsure(host);
    snap = {
      value: handleSnap(host),
      sel: host.getSelection() as TransferSelection,
    };
    internals.txId++;
    internals.txDirty = false;
    internals.txGate = new Promise<void>((r) => (internals.txRelease = r));
    handleFire(host, 'transactionstart', '__none', { id: internals.txId });
  }
  internals.tx++;
  let failed = false;
  try {
    return await fn(host.getApi());
  } catch (error) {
    if (outer && snap) {
      failed = true;
      internals.rev++;
      if (host.value === undefined && !host.controlled)
        internals.uncontrolled = { ...snap.value };
      if (host.selectedKeys === undefined) internals.selection = { ...snap.sel };
    }
    throw error;
  } finally {
    internals.tx--;
    if (outer) {
      const changed = internals.txDirty && !failed;
      internals.txRelease?.();
      internals.txGate = undefined;
      host.requestUpdate();
      handleFire(host, 'transactionend', '__none', {
        id: internals.txId,
        rolledBack: failed,
        changed,
      });
      if (changed)
        handleFire(host, 'stateupdate', '__none', {
          cause: 'transaction',
          id: internals.txId,
        });
    }
  }
}
