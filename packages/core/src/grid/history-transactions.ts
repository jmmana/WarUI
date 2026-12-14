import type { RangeCellChange, RangeHistory } from './range-history.js';

export interface HistoryTransactions {
  beginTransaction(label: string): void;
  /** Records everything applied since the matching begin as one entry. Nested begins merge. */
  commitTransaction(): void;
  /** Reverts everything applied since the outermost begin. */
  rollbackTransaction(): void;
  /** Applies edits inside the open transaction, or as their own entry. `undoable: false` skips history. */
  applyEdits(
    label: string,
    changes: readonly RangeCellChange[],
    options?: { undoable?: boolean },
  ): void;
  inTransaction(): boolean;
}

export function createHistoryTransactions(
  history: RangeHistory,
): HistoryTransactions {
  let depth = 0;
  let label = '';
  let pending: RangeCellChange[] = [];
  return {
    beginTransaction(name) {
      if (depth === 0) {
        label = name;
        pending = [];
      }
      depth++;
    },
    commitTransaction() {
      if (depth === 0) throw new Error('No open transaction');
      depth--;
      if (depth > 0) return;
      history.record(label, pending);
      pending = [];
    },
    rollbackTransaction() {
      if (depth === 0) throw new Error('No open transaction');
      history.applyRaw(pending, 'reverse');
      pending = [];
      depth = 0;
    },
    applyEdits(name, changes, options = {}) {
      if (changes.length === 0) return;
      if (depth > 0) {
        history.applyRaw(changes, 'forward');
        // Non-undoable edits inside a transaction stay applied but out of the entry.
        if (options.undoable !== false) pending.push(...changes);
        return;
      }
      if (options.undoable === false) history.applyRaw(changes, 'forward');
      else history.execute(name, changes);
    },
    inTransaction: () => depth > 0,
  };
}
