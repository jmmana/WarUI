/** `beginTransaction`, `commitTransaction` and `rollbackTransaction`. */
import { devWarn } from '../../base/dev-warn.js';
import { getState, type OpenTransaction } from './grid-state.js';
import { createReverseStep, updateHistory } from './history.js';
import { applyChanges, createBatchId } from './property-write.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True while a transaction is open or `transaction` is running. */
export function isInTransaction(host: WarPropertyGrid): boolean {
  const { batch, transaction } = getState(host);
  return Boolean(batch || transaction);
}

/** Writes go on showing; they make one step at the commit. */
export function openTransaction(
  { host }: Pick<GridContext, 'host'>,
  label?: string,
): boolean {
  const state = getState(host);
  // Inside `transaction(run)` they are one already.
  if (state.batch) return true;
  if (state.transaction) state.transaction.depth += 1;
  else
    state.transaction = {
      depth: 1,
      edits: [],
      label,
      isFailed: false,
      batchId: createBatchId(),
    };
  host.requestUpdate();
  return true;
}

/** Ends one level; false when nothing was open. */
export function closeTransaction({ host }: Pick<GridContext, 'host'>): boolean {
  const state = getState(host);
  if (state.batch) return true;
  const open = state.transaction;
  if (!open) {
    devWarn(host.localName, 'commitTransaction: no transaction is open.');
    return false;
  }
  if (--open.depth) return true;
  state.transaction = undefined;
  if (open.edits.length) updateHistory(host, open.edits, open.label, false);
  host.requestUpdate();
  return true;
}

/**
 * Writes the old values back and ends every level. A `war-change` listener is
 * told and cannot stop it.
 */
export function applyRollback(context: GridContext): boolean {
  const state = getState(context.host);
  if (state.batch) {
    state.batch.failed = true;
    return true;
  }
  const open = state.transaction;
  if (!open) return false;
  state.transaction = undefined;
  state.drafts.clear();
  const back = createReverseStep(open.edits);
  if (back.length) applyChanges(context, back, 'undo', open.batchId, 'tell');
  context.host.requestUpdate();
  return true;
}

/**
 * Waits for a `transaction(run)` that answered a promise: a rejection or a
 * refused write rolls it back. False when something else ended it first.
 */
export async function applyWhenDone(
  context: GridContext,
  open: OpenTransaction,
  result: PromiseLike<unknown>,
): Promise<boolean> {
  const isMine = () => getState(context.host).transaction === open;
  try {
    await result;
  } catch (error) {
    if (isMine()) applyRollback(context);
    throw error;
  }
  if (!isMine()) return false;
  if (!open.isFailed) return closeTransaction(context);
  applyRollback(context);
  return false;
}
