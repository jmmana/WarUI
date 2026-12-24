/** Putting properties back to their default, one or all. */
import { applyDefault, type Outcome } from './property-commit.js';
import { getState } from './grid-state.js';
import { closeTransaction, openTransaction } from './history-transaction.js';
import { isReadOnlyPath } from './read-only.js';
import { getAllRows, resolvePath, type GridContext } from './features/grid.js';
import type { WarPropertyPath } from './property-grid-types.js';

/** Says which properties went back. */
function emitReset(context: GridContext, keys: readonly string[]): void {
  if (keys.length) context.emit('property-reset', { keys });
}

/** One property; a read-only one is left as it is. */
export function applyPathReset(
  context: GridContext,
  keys: readonly string[],
): Outcome {
  if (isReadOnlyPath(context, keys)) return false;
  const done = applyDefault(context, keys);
  const report = (written: boolean) => {
    if (written) emitReset(context, [keys.join('.')]);
    return written;
  };
  return typeof done === 'boolean' ? report(done) : done.then(report);
}

/** Every changed property, as one history step and one event. */
function applyAllReset(context: GridContext): boolean {
  const state = getState(context.host);
  state.drafts.clear();
  state.nodes.clear();
  const picked: string[] = [];
  const keys: string[] = [];
  // One step for all the writes.
  let isDone = true;
  openTransaction(context);
  // A page callback may throw: the transaction must not stay open.
  try {
    for (const row of getAllRows(context)) {
      const covered = picked.some((id) => row.id.startsWith(id));
      if (!row.changed || row.readOnly || covered) continue;
      if (row.type === 'object') continue;
      picked.push(`${row.id.slice(0, -1)},`);
      const done = applyDefault(context, row.path) !== false;
      if (done) keys.push(row.path.join('.'));
      isDone = done && isDone;
    }
  } finally {
    closeTransaction(context);
  }
  context.host.requestUpdate();
  emitReset(context, keys);
  return isDone;
}

/** Resets one property, or every changed one. */
export function applyReset(
  context: GridContext,
  path?: string | WarPropertyPath,
): Outcome {
  if (path === undefined)
    return context.host.readOnly ? false : applyAllReset(context);
  const keys = resolvePath(context, path);
  return keys ? applyPathReset(context, keys) : false;
}
