/** Putting properties back to their default, one or all. */
import { applyDefault } from './apply-default.js';
import { type Outcome } from './property-commit.js';
import { hasDeclaredDefault, isNonDefaultValue } from './defaults.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getPath } from './object-path.js';
import { applyGuardedReset, isKept } from './reset-guard.js';
import { getEffectiveValue } from './unset.js';
import { getRowId, getState } from './grid-state.js';
import { closeTransaction, openTransaction } from './history-transaction.js';
import { isReadOnlyPath } from './read-only.js';
import { getAllRows, resolvePath, type GridContext } from './features/grid.js';
import type { GridRow, PropertyRow } from './property-rows.js';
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
  return applyGuardedReset(context, 'property', [keys], ([allowed]) => {
    const name = keys.join('.');
    const report = (written: boolean) => {
      if (written) emitReset(context, [keys.join('.')]);
      return { paths: written ? [name] : [], isDone: written };
    };
    if (!allowed) return { paths: [], isDone: true };
    const done = applyDefault(context, keys);
    return typeof done === 'boolean' ? report(done) : done.then(report);
  });
}

/** True when the default of the path, as it is now, is not its value. */
function isAway(context: GridContext, keys: readonly string[]): boolean {
  const descriptor = getPathDescriptor(context.host, keys);
  const [target] = getState(context.host).targets;
  const value = getPath(target, keys);
  const at = [target, keys] as const;
  return isNonDefaultValue(
    descriptor,
    getEffectiveValue(context.host, descriptor, at, value),
  );
}

/** The rows at their default now, which a computed default can move. */
const getSettled = (rows: readonly GridRow[]) =>
  rows.filter(
    (row): row is PropertyRow =>
      row.kind === 'property' &&
      !row.readOnly &&
      !row.nonDefault &&
      hasDeclaredDefault(row.descriptor),
  );

/**
 * A computed default may read a property of the same batch: whatever it left
 * away from its default goes back again, a few rounds at most.
 */
function applyMoved(
  context: GridContext,
  paths: Set<string>,
  candidates: readonly (readonly string[])[],
): void {
  for (let round = 0; round < 3; round++) {
    const moved = candidates.filter((keys) => isAway(context, keys));
    if (!moved.length) return;
    for (const keys of moved)
      if (applyDefault(context, keys) !== false) paths.add(keys.join('.'));
  }
}

/** What one step may write again, and what it is called. */
export interface ResetStep {
  readonly scope?: readonly GridRow[];
  readonly label?: string;
}

/** `applyRows` for the rows a guard let through. */
export function applyAllowedRows(
  context: GridContext,
  rows: readonly PropertyRow[],
  allowed: readonly (readonly string[])[],
  restore: (context: GridContext, keys: readonly string[]) => Outcome,
  step?: ResetStep,
) {
  const ids = new Set(allowed.map(getRowId));
  const wanted = rows.filter((row) => ids.has(row.id));
  return applyRows(context, wanted, restore, step);
}

/**
 * Puts several rows back as one history step. Only what is in `scope` can be
 * written again for a default that moved.
 */
export function applyRows(
  context: GridContext,
  rows: readonly PropertyRow[],
  restore: (context: GridContext, keys: readonly string[]) => Outcome,
  { scope, label }: ResetStep = {},
) {
  const state = getState(context.host);
  state.drafts.clear();
  state.nodes.clear();
  const paths = new Set<string>();
  let isDone = true;
  const isToDefault = restore === applyDefault;
  const candidates = isToDefault
    ? getSettled(scope ?? getAllRows(context))
        .map((row) => row.path)
        .filter((path) => !isKept(context, path, 'all'))
    : [];
  // One step for all the writes.
  openTransaction(context, label);
  // A page callback may throw: the transaction must not stay open.
  try {
    for (const row of rows) {
      const done = restore(context, row.path);
      if (done !== false) paths.add(row.path.join('.'));
      // A write still waiting for an answer is not asked again.
      if (isToDefault && done === true) candidates.push(row.path);
      isDone = done !== false && isDone;
    }
    applyMoved(context, paths, candidates);
  } finally {
    closeTransaction(context);
  }
  context.host.requestUpdate();
  return { paths: [...paths], isDone };
}

/** The changed rows; one under another goes back with it. */
function getChangedRows(context: GridContext): PropertyRow[] {
  const picked: string[] = [];
  return getAllRows(context).filter((row) => {
    const covered = picked.some((id) => row.id.startsWith(id));
    const canGoBack = row.changed || row.removable;
    if (!canGoBack || row.readOnly || covered) return false;
    if (row.type === 'object') return false;
    picked.push(`${row.id.slice(0, -1)},`);
    return true;
  });
}

/** Every changed property, as one history step and one event. */
function applyAllReset(context: GridContext): Outcome {
  const rows = getChangedRows(context);
  const paths = rows.map((row) => row.path);
  return applyGuardedReset(context, 'all', paths, (allowed) => {
    const written = applyAllowedRows(context, rows, allowed, applyDefault);
    emitReset(context, written.paths);
    return written;
  });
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
