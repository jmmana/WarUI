import { nothing } from 'lit';
import { type TransferSnapshot } from './transfer-state.js';
import { getBuckets, formatBuckets } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getTranslation } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getValidationSnapshot } from './transfer-validation.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Syncs history. */
export function syncHistory(host: WarTransferListHost): void {
    host.hist.max = host.maxHistory ?? 100;
    host.hist.coalesceMs = host.coalesceMs ?? 0;
  }

/** Applies history. */
export function applyHistory(host: WarTransferListHost, snap: TransferSnapshot, trigger: string): void {
    const previous = getBuckets(host);
    host.isReplaying = true;
    host.rev++;
    if (!host.controlled && host.value === undefined)
      host.uncontrolled = { ...snap };
    host.isReplaying = false;
    const detail = {
      value: formatBuckets(host, snap),
      previousValue: formatBuckets(host, previous),
      trigger,
    };
    host.requestUpdate();
    emitTransferEvent(host, 'input', 'onInput', detail);
    emitTransferEvent(host, 'change', 'onValueChange', detail, [detail.value, detail]);
    emitTransferEvent(host, 'historychange', 'onHistoryChange', getHistoryDetail(host));
  }

/** Gets history detail. */
export function getHistoryDetail(host: WarTransferListHost): Record<string, unknown> {
    return {
      canUndo: host.hist.canUndo,
      canRedo: host.hist.canRedo,
      undoCount: host.hist.past.length,
      redoCount: host.hist.future.length,
    };
  }

/** Handles undo. */
export function applyUndo(host: WarTransferListHost): boolean {
    if (!host.history || host.readOnly || host.disabled) return false;
    syncHistory(host);
    const e = host.hist.undo();
    if (!e) return false;
    applyHistory(host, e.before, 'undo');
    return true;
  }

/** Handles redo. */
export function applyRedo(host: WarTransferListHost): boolean {
    if (!host.history || host.readOnly || host.disabled) return false;
    syncHistory(host);
    const e = host.hist.redo();
    if (!e) return false;
    applyHistory(host, e.after, 'redo');
    return true;
  }

/** Handles begin transaction. */
export function applyBeginTransaction(host: WarTransferListHost): void {
    syncEntries(host);
    syncHistory(host);
    host.hist.begin(getValidationSnapshot(host));
  }

/** Handles commit transaction. */
export function applyCommitTransaction(host: WarTransferListHost, label = 'transaction'): void {
    if (host.hist.commit(getValidationSnapshot(host), label, Date.now()))
      emitTransferEvent(host, 'historychange', 'onHistoryChange', getHistoryDetail(host));
    host.requestUpdate();
  }

/** Runs `fn` as one undo step. */
export function applyBatchTransaction(host: WarTransferListHost, fn: () => void, label = 'transaction'): void {
    applyBeginTransaction(host);
    try {
      fn();
    } finally {
      applyCommitTransaction(host, label);
    }
  }

/** Gets history. */
export function getHistory(host: WarTransferListHost): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    const pick = (e: {
      label: string;
      time: number;
    }): { label: string; time: number } => ({ label: e.label, time: e.time });
    return {
      past: host.hist.past.map(pick),
      future: host.hist.future.map(pick),
      ...getHistoryDetail(host),
    };
  }

/** Handles clear history. */
export function applyClearHistory(host: WarTransferListHost): void {
    host.hist.clear();
    emitTransferEvent(host, 'historychange', 'onHistoryChange', getHistoryDetail(host));
    host.requestUpdate();
  }

/** Renders history. */
export function renderHistory(host: WarTransferListHost): unknown {
    if (!host.history || !host.showHistoryControls) return nothing;
    return host.renderFeature('history', {
      canUndo: host.hist.canUndo,
      canRedo: host.hist.canRedo,
      disabled: host.readOnly || host.disabled,
      undoLabel: getTranslation(host, 'undo'),
      redoLabel: getTranslation(host, 'redo'),
      undo: () => applyUndo(host),
      redo: () => applyRedo(host),
    });
  }
