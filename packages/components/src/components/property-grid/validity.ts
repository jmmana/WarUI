/** `war-validation-change`: after a commit, and when a rule changes. */
import { getRegion } from './binding.js';
import { isRecomputed } from './derive.js';
import { getFailures } from './multi-validation.js';
import { getRowId, getState } from './grid-state.js';
import type { GridRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

function emitValidity(
  context: GridContext,
  path: readonly string[],
  message: string,
): void {
  const failed = message ? getFailures(context.host, path) : [];
  const detail = {
    ...(failed.length && { objectIndexes: failed.map((one) => one.index) }),
    key: path.join('.'),
    valid: !message,
    messages: message ? [message] : [],
  };
  queueMicrotask(() => context.emit('validation-change', detail));
}

/** Reports the check of a committed value. */
export function applyValidity(
  context: GridContext,
  path: readonly string[],
  message: string,
): void {
  getState(context.host).validity.set(getRowId(path), message);
  emitValidity(context, path, message);
}

/** Reports the rows whose message changed without a commit. */
export function emitValidityChanges(
  context: GridContext,
  rows: readonly GridRow[],
): void {
  const { validity } = getState(context.host);
  for (const row of rows) {
    if (row.kind !== 'property') continue;
    const before = validity.get(row.id) ?? '';
    if (before === row.message) continue;
    validity.set(row.id, row.message);
    // A limit that moved under the value is not something the user typed.
    if (isRecomputed(context.host, row.path.join('.')) && row.message)
      getRegion(context.host).announce(`${row.label}: ${row.message}`);
    emitValidity(context, row.path, row.message);
  }
}
