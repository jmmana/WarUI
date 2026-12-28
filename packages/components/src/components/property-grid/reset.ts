/** Putting properties back to their default, one or all. */
import { applyDefault, type Outcome } from './property-commit.js';
import { getState } from './grid-state.js';
import { closeTransaction, openTransaction } from './history-transaction.js';
import { isReadOnlyPath } from './read-only.js';
import { getAllRows, resolvePath, type GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';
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

/** Puts several rows back as one history step. */
export function applyRows(
  context: GridContext,
  rows: readonly PropertyRow[],
  restore: (context: GridContext, keys: readonly string[]) => Outcome,
) {
  const state = getState(context.host);
  state.drafts.clear();
  state.nodes.clear();
  const paths: string[] = [];
  let isDone = true;
  // One step for all the writes.
  openTransaction(context);
  // A page callback may throw: the transaction must not stay open.
  try {
    for (const row of rows) {
      const done = restore(context, row.path) !== false;
      if (done) paths.push(row.path.join('.'));
      isDone = done && isDone;
    }
  } finally {
    closeTransaction(context);
  }
  context.host.requestUpdate();
  return { paths, isDone };
}

/** The changed rows; one under another goes back with it. */
function getChangedRows(context: GridContext): PropertyRow[] {
  const picked: string[] = [];
  return getAllRows(context).filter((row) => {
    const covered = picked.some((id) => row.id.startsWith(id));
    if (!row.changed || row.readOnly || covered) return false;
    if (row.type === 'object') return false;
    picked.push(`${row.id.slice(0, -1)},`);
    return true;
  });
}

/** Every changed property, as one history step and one event. */
function applyAllReset(context: GridContext): boolean {
  const rows = getChangedRows(context);
  const { paths, isDone } = applyRows(context, rows, applyDefault);
  emitReset(context, paths);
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
