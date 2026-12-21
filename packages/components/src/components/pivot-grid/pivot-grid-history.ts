import type { PivotGridHost } from './pivot-grid-host.js';
import { STATE_SLICES, envelope } from './pivot-state.js';
import type { WarPivotGridHistoryEntry, WarPivotGridStatePayload } from './pivot-state.js';

/** Executes afterChange for WarPivotGrid. */
export function handleAfterChange(host: PivotGridHost, reasons: string[]): void {
  const external = reasons.includes('external');
  const p = host.stateOptions?.persistence;
  if (p?.adapter && p.autoSave && !reasons.includes('restore'))
    host.queueSave(
      envelope(host.getStatePayload(), host.stateOptions?.stateAppTag),
    );
  if (host.stateOptions?.urlSync?.enabled && !host.urlApplying)
    host.writeUrl();
  const d = host.isDirty();
  if (d !== host.dirtyNow) {
    host.dirtyNow = d;
    host.emit('dirty-changed', { dirty: d, slices: host.getDirtySlices() });
  }
  if (!external && p?.crossTab === 'views+state')
    host.tabPost({
      kind: 'state',
      env: envelope(host.getStatePayload(), host.stateOptions?.stateAppTag),
    });
}

/** Executes emitHistory for WarPivotGrid. */
export function emitHistory(host: PivotGridHost): void {
  host.emit('history-changed', {
    canUndo: host.stateHistory.canUndo,
    canRedo: host.stateHistory.canRedo,
    sizes: host.stateHistory.sizes,
  });
  host.requestUpdate();
}

/** Executes canUndo for WarPivotGrid. */
export function canUndo(host: PivotGridHost): boolean {
  host.flushState();
  return host.stateHistory.canUndo;
}

/** Executes canRedo for WarPivotGrid. */
export function canRedo(host: PivotGridHost): boolean {
  return host.stateHistory.canRedo;
}

/** Executes undo for WarPivotGrid. */
export function handleUndo(host: PivotGridHost): boolean {
  host.flushState();
  const to = host.stateHistory.undo(host.getStatePayload());
  return host.applyHistory(to, 'undo');
}

/** Executes redo for WarPivotGrid. */
export function handleRedo(host: PivotGridHost): boolean {
  const to = host.stateHistory.redo(host.getStatePayload());
  return host.applyHistory(to, 'redo');
}

/** Executes goToHistoryIndex for WarPivotGrid. */
export function handleGoToHistoryIndex(host: PivotGridHost, index: number): boolean {
  host.flushState();
  const to = host.stateHistory.goTo(index, host.getStatePayload());
  return host.applyHistory(to, 'history');
}

/** Executes applyHistory for WarPivotGrid. */
export function applyHistory(host: PivotGridHost, to: WarPivotGridStatePayload | undefined, reason: string,): boolean {
  if (!to) return false;
  host.setState(to, { source: reason, include: [...STATE_SLICES] });
  host.emitHistory();
  return true;
}

/** Executes getHistory for WarPivotGrid. */
export function getHistory(host: PivotGridHost, withState = false): WarPivotGridHistoryEntry[] {
  host.flushState();
  return host.stateHistory.list(withState);
}

/** Executes beginTransaction for WarPivotGrid. */
export function handleBeginTransaction(host: PivotGridHost, label = 'Transaction'): void {
  host.flushState();
  host.stateHistory.begin(label, host.getStatePayload());
}

/** Executes commitTransaction for WarPivotGrid. */
export function handleCommitTransaction(host: PivotGridHost): void {
  host.flushState();
  host.stateHistory.commit(host.getStatePayload());
  host.emitHistory();
}

/** Executes rollbackTransaction for WarPivotGrid. */
export function handleRollbackTransaction(host: PivotGridHost): void {
  const to = host.stateHistory.rollback();
  if (to) host.setState(to, { source: 'rollback' });
}

/** Executes clearHistory for WarPivotGrid. */
export function handleClearHistory(host: PivotGridHost): void {
  host.stateHistory.clear();
  host.emitHistory();
}
