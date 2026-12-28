/** `war-before-reset`, the reset policies of a property, and the result. */
import { getRegion } from './binding.js';
import { getPathDescriptor } from './host-descriptors.js';
import type { Outcome } from './property-commit.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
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

type Write = (allowed: string[][]) => Written | Promise<Written>;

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

/** True when something below refuses to be reset. */
function hasFixedBelow(descriptor: WarPropertyDescriptor): boolean {
  return Object.values(descriptor.properties ?? {}).some(
    (one) => one.resettable === false || hasFixedBelow(one),
  );
}

/**
 * True when the policies keep the property: `resettable: false` always,
 * `excludeFromResetAll` in a bulk reset. Both also cover what is inside.
 */
export function isKept(
  context: GridContext,
  keys: readonly string[],
  scope: WarPropertyResetScope,
): boolean {
  const isAbove = keys.some((_, end) => {
    const to = keys.slice(0, end + 1);
    const descriptor = getPathDescriptor(context.host, to);
    const isLeftOut = scope !== 'property' && descriptor.excludeFromResetAll;
    return descriptor.resettable === false || !!isLeftOut;
  });
  return isAbove || hasFixedBelow(getPathDescriptor(context.host, keys));
}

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
  const written = write(allowed);
  return 'then' in written ? written.then(report) : report(written);
}

/**
 * Asks before a reset writes. Listeners may take paths out of the list,
 * cancel, or call `waitUntil` with a promise of `false` to cancel later.
 */
export function applyGuardedReset(
  context: GridContext,
  scope: WarPropertyResetScope,
  paths: readonly (readonly string[])[],
  write: Write,
): Outcome {
  const open: string[][] = [];
  const kept: string[] = [];
  for (const keys of paths)
    if (isKept(context, keys, scope)) kept.push(getName(keys));
    else open.push([...keys]);
  const listed = open.map((keys) => getName(keys));
  const waits: PromiseLike<unknown>[] = [];
  const detail: WarPropertyBeforeReset = {
    scope,
    paths: [...listed],
    waitUntil: (answer) => void waits.push(answer),
  };
  const cancel = () => {
    const skipped = [...kept, ...listed];
    emitResult(context, { scope, reset: [], skipped, failed: [] });
    return false;
  };
  const request = { scope, open, kept };
  const run = () => applyAllowed(context, request, detail.paths, write);
  const isCanceled =
    open.length > 0 &&
    !context.emit('before-reset', detail, { cancelable: true });
  if (isCanceled) return cancel();
  if (!waits.length) return run();
  return Promise.all(waits).then(
    (answers) => (answers.includes(false) ? cancel() : run()),
    cancel,
  );
}
