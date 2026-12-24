/** Many writes told as one: transactions and the `manual` commit mode. */
import { getRegion } from './binding.js';
import { applyChanges, createBatchId } from './property-write.js';
import { createEdit, emitPartial } from './property-commit.js';
import { updateHistory } from './history.js';
import { getState, type Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';

/** Writes the edits as one change and one history step. */
function applyBatch(
  context: GridContext,
  edits: Parameters<typeof applyChanges>[1],
  source: 'api' | 'user',
): boolean {
  if (!edits.length) return true;
  if (!applyChanges(context, edits, source, createBatchId())) return false;
  updateHistory(context.host, [...edits]);
  for (const edit of edits) emitPartial(context, edit);
  return true;
}

/**
 * Runs `run`; its writes become one change, or none when one of them fails.
 * A transaction inside another one joins it.
 */
export function applyTransaction(
  context: GridContext,
  run: () => unknown,
): boolean {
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
  if (typeof (result as PromiseLike<unknown>)?.then === 'function')
    throw new Error(
      'war-property-grid: transaction() takes a synchronous function.',
    );
  if (batch.error) throw new Error(`war-property-grid: ${batch.error}`);
  if (batch.failed) return false;
  if (!applyBatch(context, batch.edits, 'api')) return false;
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
