/** `undoable: false`: writes that leave no step behind. */
import { getState } from './grid-state.js';
import { closeTransaction, openTransaction } from './history-transaction.js';
import type { Outcome } from './property-commit.js';
import type { GridContext } from './features/grid.js';

/** Runs `write`; with `undoable` false, its edits are not remembered. */
export function applyUndoable(
  context: GridContext,
  undoable: boolean | undefined,
  write: () => Outcome,
): Outcome {
  if (undoable !== false) return write();
  openTransaction(context);
  const open = getState(context.host).transaction;
  const start = open?.edits.length ?? 0;
  const close = () => {
    open?.edits.splice(start);
    closeTransaction(context);
  };
  let done: Outcome;
  try {
    done = write();
  } catch (error) {
    close();
    throw error;
  }
  if (typeof done !== 'boolean') return done.finally(close);
  close();
  return done;
}
