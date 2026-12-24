/** Many writes told as one: transactions and the `manual` commit mode. */
import { getRegion } from './binding.js';
import { applyChanges, createBatchId } from './property-write.js';
import { createEdit, emitPartial } from './property-commit.js';
import { updateHistory } from './history.js';
import {
  applyRollback,
  applyWhenDone,
  openTransaction,
} from './history-transaction.js';
import { getState, type Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';

/** Writes the edits as one change and one history step. */
function applyBatch(
  context: GridContext,
  edits: Parameters<typeof applyChanges>[1],
  source: 'api' | 'user',
  label?: string,
): boolean {
  if (!edits.length) return true;
  if (!applyChanges(context, edits, source, createBatchId())) return false;
  updateHistory(context.host, [...edits], label, false);
  for (const edit of edits) emitPartial(context, edit);
  return true;
}

/** Opens a transaction with what `run` wrote before it first waited. */
function applyAsync(
  context: GridContext,
  batch: { readonly edits: Edit[]; readonly failed: boolean },
  result: PromiseLike<unknown>,
  label?: string,
): Promise<boolean> {
  openTransaction(context, label);
  const open = getState(context.host).transaction!;
  try {
    const written = applyBatch(context, batch.edits, 'api');
    open.isFailed ||= batch.failed || !written;
  } catch (error) {
    applyRollback(context);
    throw error;
  }
  return applyWhenDone(context, open, result);
}

/**
 * Runs `run`; its writes become one change, or none when one of them fails.
 * A transaction inside another one joins it. A `run` that answers a promise
 * shows its writes at once and is ended by that promise.
 */
export function applyTransaction(
  context: GridContext,
  first: string | (() => unknown),
  second?: () => unknown,
): boolean | Promise<boolean> {
  const label = typeof first === 'string' ? first : undefined;
  const run = typeof first === 'string' ? second! : first;
  const { host, text } = context;
  const state = getState(host);
  if (state.batch) {
    run();
    return !state.batch.failed;
  }
  const start = state.targets;
  const batch = (state.batch = {
    edits: [] as Edit[],
    failed: false,
    error: '',
  });
  let result: unknown;
  try {
    result = run();
  } finally {
    state.targets = start;
    state.batch = undefined;
    host.requestUpdate();
  }
  if (batch.error) throw new Error(`war-property-grid: ${batch.error}`);
  const later = typeof (result as PromiseLike<unknown>)?.then === 'function';
  if (later)
    return applyAsync(context, batch, result as PromiseLike<unknown>, label);
  if (batch.failed) return false;
  if (!applyBatch(context, batch.edits, 'api', label)) return false;
  // Objects left out say more than a count of writes.
  if (
    batch.edits.length &&
    !(batch.edits as readonly Edit[]).some((edit) => edit.skipped)
  )
    getRegion(host).announce(
      text('propertyGridUpdated', { count: batch.edits.length }),
    );
  return true;
}

/** Writes everything that waited for `apply()`. */
export function applyPending(context: GridContext): boolean {
  const state = getState(context.host);
  const edits = [...state.pending.values()].map(({ path, value }) =>
    createEdit(context, path, value),
  );
  state.pending.clear();
  context.host.requestUpdate();
  return applyBatch(context, edits, 'user');
}

/** Forgets everything that waited for `apply()`. */
export function applyDiscard(context: GridContext): void {
  const state = getState(context.host);
  state.pending.clear();
  state.drafts.clear();
  context.host.requestUpdate();
}
