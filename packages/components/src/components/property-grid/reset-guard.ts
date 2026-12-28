/** `war-before-reset`, the reset policies of a property, and the result. */
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { getResetValues, isKept } from './kept.js';
import { isReadOnlyPath } from './read-only.js';
import { applyUndoable } from './unrecorded-reset.js';
import type { Outcome } from './property-commit.js';
import type {
  WarPropertyBeforeReset,
  WarPropertyResetResult,
  WarPropertyResetScope,
} from './reset-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

/** What a reset wrote, and whether every write went through. */
export interface Written {
  readonly paths: readonly string[];
  readonly isDone: boolean;
}

type Write = (
  allowed: string[][],
  skipped: readonly string[],
) => Written | Promise<Written>;

/** How a guarded reset differs from a plain one. */
export interface Guard {
  /** What the caller already left out, as the result names it. */
  readonly left?: readonly string[];
  /** True when the reset goes to the original values. */
  readonly isToOriginal?: boolean;
  readonly undoable?: boolean;
}

interface Request {
  readonly scope: WarPropertyResetScope;
  readonly open: string[][];
  readonly kept: readonly string[];
}

/** A path as the reset events name it. */
const getName = (keys: readonly string[]) => keys.join('.');

const results = new WeakMap<WarPropertyGrid, WarPropertyResetResult>();

/** What the last reset wrote, left out and could not write. */
export const getResetResult = (
  host: WarPropertyGrid,
): WarPropertyResetResult | undefined => results.get(host);

/** Tells the result, and says how many were kept. */
function emitResult(
  context: GridContext,
  result: WarPropertyResetResult,
): void {
  results.set(context.host, result);
  context.emit('reset-result', result);
  const count = result.skipped.length;
  if (count)
    getRegion(context.host).announce(
      context.text('propertyGridKept', { count }),
    );
}

/** Writes what the handlers left in the list, and reports. */
function applyAllowed(
  context: GridContext,
  { scope, open, kept }: Request,
  listed: readonly string[],
  write: Write,
): Outcome {
  const names = new Set(listed);
  const allowed = open.filter((keys) => names.has(getName(keys)));
  const removed = open.map(getName).filter((name) => !names.has(name));
  const skipped = [...kept, ...removed];
  const report = ({ paths, isDone }: Written) => {
    const done = new Set(paths);
    const failed = allowed.map(getName).filter((name) => !done.has(name));
    emitResult(context, { scope, reset: paths, skipped, failed });
    // One property that was kept was not reset.
    return isDone && !(scope === 'property' && !allowed.length);
  };
  const written = write(allowed, skipped);
  return 'then' in written ? written.then(report) : report(written);
}

/** The paths that may be written, and the names of the ones left. */
function getRequest(
  context: GridContext,
  scope: WarPropertyResetScope,
  paths: readonly (readonly string[])[],
  { left = [], isToOriginal }: Guard,
): Request {
  const open: string[][] = [];
  const kept = new Set(left);
  for (const keys of paths) {
    if (isKept(context, keys, scope, isToOriginal)) {
      kept.add(getName(keys));
      continue;
    }
    open.push([...keys]);
    const inside = getResetValues(context, keys, scope, isToOriginal).left;
    for (const name of inside) kept.add(name);
  }
  return { scope, open, kept: [...kept] };
}

/** `write` after a later answer: on the data it was asked about, or not. */
function applyLater(
  context: GridContext,
  { open, kept, scope }: Request,
  listed: readonly string[],
  write: Write,
): Outcome {
  // Something may have become read-only during the wait.
  const still = open.filter((keys) => !isReadOnlyPath(context, keys));
  const late = open.filter((keys) => !still.includes(keys)).map(getName);
  const request = { scope, open: still, kept: [...kept, ...late] };
  return applyAllowed(context, request, listed, write);
}

/**
 * Asks before a reset writes. Listeners may take paths out of the list,
 * cancel, or call `waitUntil` with a promise of `false` to cancel later.
 * Other data, or a grid made read-only, also cancels a later answer.
 */
export function applyGuardedReset(
  context: GridContext,
  scope: WarPropertyResetScope,
  paths: readonly (readonly string[])[],
  write: Write,
  guard: Guard = {},
): Outcome {
  const request = getRequest(context, scope, paths, guard);
  const listed = request.open.map(getName);
  const waits: PromiseLike<unknown>[] = [];
  const detail: WarPropertyBeforeReset = {
    scope,
    paths: [...listed],
    waitUntil: (answer) => void waits.push(answer),
  };
  const cancel = () => {
    const skipped = [...request.kept, ...listed];
    emitResult(context, { scope, reset: [], skipped, failed: [] });
    return false;
  };
  // The transaction of an unrecorded reset opens at the write, not before.
  const recorded: Write = (allowed, skipped) => {
    let written!: Written | Promise<Written>;
    const done = applyUndoable(context, guard.undoable, () => {
      written = write(allowed, skipped);
      return 'then' in written ? written.then((one) => one.isDone) : true;
    });
    if (typeof done === 'boolean') return written;
    return done.then(() => written);
  };
  const isCanceled =
    listed.length > 0 &&
    !context.emit('before-reset', detail, { cancelable: true });
  if (isCanceled) return cancel();
  if (!waits.length)
    return applyAllowed(context, request, detail.paths, recorded);
  const { host } = context;
  const before = getState(host).baselines;
  return Promise.all(waits).then((answers) => {
    const isSame = getState(host).baselines === before;
    const canWrite = isSame && !host.readOnly && host.isConnected;
    if (answers.includes(false) || !canWrite) return cancel();
    return applyLater(context, request, detail.paths, recorded);
  }, cancel);
}
