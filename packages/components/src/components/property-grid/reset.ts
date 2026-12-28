/** Putting properties back to their default, one or all. */
import { applyDefault } from './apply-default.js';
import { type Outcome } from './property-commit.js';
import { hasDeclaredDefault, isNonDefaultValue } from './defaults.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getPath } from './object-path.js';
import { isKept } from './kept.js';
import { applyGuardedReset, type Written } from './reset-guard.js';
import { applyStamped } from './reset-stamp.js';
import type { WarPropertyResetScope } from './reset-types.js';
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
  undoable?: boolean,
): Outcome {
  if (isReadOnlyPath(context, keys)) return false;
  return applyGuardedReset(
    context,
    'property',
    [keys],
    ([allowed]) => {
      const name = keys.join('.');
      const report = (written: boolean) => {
        if (written) emitReset(context, [keys.join('.')]);
        return { paths: written ? [name] : [], isDone: written };
      };
      if (!allowed) return { paths: [], isDone: true };
      const done = applyDefault(context, keys);
      return typeof done === 'boolean' ? report(done) : done.then(report);
    },
    { undoable },
  );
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
  outcomes: Map<string, Outcome>,
  [candidates, kind]: readonly [
    readonly (readonly string[])[],
    WarPropertyResetScope,
  ],
): void {
  for (let round = 0; round < 3; round++) {
    const moved = candidates.filter((keys) => isAway(context, keys));
    if (!moved.length) return;
    for (const keys of moved) {
      const done = applyDefault(context, keys, kind);
      if (done !== false) outcomes.set(keys.join('.'), done);
    }
  }
}

/** Puts one property back, to its default or its original. */
type Restore = (
  context: GridContext,
  keys: readonly string[],
  scope?: WarPropertyResetScope,
) => Outcome;

/** What one step may write again, and what it is called. */
export interface ResetStep {
  readonly scope?: readonly GridRow[];
  readonly label?: string;
  /** Which protections count; `property` unset. */
  readonly kind?: WarPropertyResetScope;
}

/** What was written; after the last answer when one comes later. */
function createWritten(
  outcomes: ReadonlyMap<string, Outcome>,
): Written | Promise<Written> {
  const names = [...outcomes.keys()];
  const build = (answers: readonly unknown[]) => {
    const paths = names.filter((_, i) => answers[i] === true);
    return { paths, isDone: paths.length === names.length };
  };
  const answers = [...outcomes.values()];
  return answers.every((one) => typeof one === 'boolean')
    ? build(answers)
    : Promise.all(answers.map((one) => Promise.resolve(one))).then(build);
}

/** Tells what a reset wrote, once that is known. */
export function applyWritten(
  written: Written | Promise<Written>,
  tell: (done: Written) => void,
): Written | Promise<Written> {
  const report = (done: Written) => (tell(done), done);
  return 'then' in written ? written.then(report) : report(written);
}

/** `applyRows` for the rows a guard let through. */
export function applyAllowedRows(
  context: GridContext,
  rows: readonly PropertyRow[],
  allowed: readonly (readonly string[])[],
  restore: Restore,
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
  restore: Restore,
  { scope, label, kind = 'property' }: ResetStep = {},
) {
  const state = getState(context.host);
  state.drafts.clear();
  state.nodes.clear();
  const outcomes = new Map<string, Outcome>();
  const isToDefault = restore === applyDefault;
  const candidates = isToDefault
    ? getSettled(scope ?? getAllRows(context))
        .map((row) => row.path)
        .filter((path) => !isKept(context, path, kind))
    : [];
  // One step for all the writes, also for those answered later.
  const join = { label };
  openTransaction(context, label);
  // A page callback may throw: the transaction must not stay open.
  try {
    applyStamped(context, { join }, () => {
      for (const row of rows) {
        const done = restore(context, row.path, kind);
        outcomes.set(row.path.join('.'), done);
        // A write still waiting for an answer is not asked again.
        if (isToDefault && done === true) candidates.push(row.path);
      }
      applyMoved(context, outcomes, [candidates, kind]);
    });
  } finally {
    closeTransaction(context);
  }
  context.host.requestUpdate();
  return createWritten(outcomes);
}

/** The changed rows, one under another going with it, and the read-only. */
function getChangedRows(context: GridContext) {
  const rows: PropertyRow[] = [];
  const left: string[] = [];
  const picked: string[] = [];
  for (const row of getAllRows(context)) {
    const covered = picked.some((id) => row.id.startsWith(id));
    const canGoBack = row.changed || row.removable;
    if (!canGoBack || covered || row.type === 'object') continue;
    if (row.readOnly) left.push(row.path.join('.'));
    else {
      picked.push(`${row.id.slice(0, -1)},`);
      rows.push(row);
    }
  }
  return { rows, left };
}

/** Every changed property, as one history step and one event. */
function applyAllReset(context: GridContext): Outcome {
  const { rows, left } = getChangedRows(context);
  const paths = rows.map((row) => row.path);
  const write = (allowed: string[][]) => {
    const step = { kind: 'all' } as const;
    const done = applyAllowedRows(context, rows, allowed, applyDefault, step);
    return applyWritten(done, ({ paths }) => emitReset(context, paths));
  };
  return applyGuardedReset(context, 'all', paths, write, { left });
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
