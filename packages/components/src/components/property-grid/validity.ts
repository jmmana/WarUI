/** `war-validation-change`: after a commit, and when a rule changes. */
import { getRowId, getState } from './grid-state.js';
import type { GridRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

function emitValidity(
  context: GridContext,
  path: readonly string[],
  message: string,
): void {
  const detail = {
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
    emitValidity(context, row.path, row.message);
  }
}
