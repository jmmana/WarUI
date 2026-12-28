/** Putting one property back: the default written, or the key taken away. */
import { createRemovalEdit } from './key-removal.js';
import { applyHook } from './change-hook.js';
import { getDefault } from './constraints.js';
import { hasDeclaredDefault } from './defaults.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import { getPathDescriptor } from './host-descriptors.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isCopyable,
  isEqual,
} from './object-path.js';
import { isUnset } from './unset.js';
import type { Outcome } from './property-commit.js';
import type { GridContext } from './features/grid.js';

/** The default of a property, or the value each object was given. */
function getOriginals(
  context: GridContext,
  path: readonly string[],
): readonly unknown[] {
  const state = getState(context.host);
  const descriptor = getPathDescriptor(context.host, path);
  return state.baselines.map((baseline) =>
    createSnapshot(
      hasDeclaredDefault(descriptor)
        ? getDefault(descriptor)
        : getPath(baseline, path),
      isCopyable,
      createNodeCopy,
    ),
  );
}

/** False for a place of a list, a map or a set: those are written. */
function isKeyed(target: unknown, path: readonly string[]): boolean {
  const parent = getPath(target, path.slice(0, -1));
  return !(
    Array.isArray(parent) ||
    parent instanceof Map ||
    parent instanceof Set
  );
}

/** True when a reset takes the key away instead of writing the default. */
const isRemoval = (context: GridContext, path: readonly string[]) =>
  context.host.resetMode === 'unset' &&
  isKeyed(getState(context.host).targets[0], path) &&
  hasDeclaredDefault(getPathDescriptor(context.host, path));

/** The edit that takes the key away; nothing when no object has it. */
export function createRemoval(
  context: GridContext,
  path: readonly string[],
): Edit | undefined {
  const { targets } = getState(context.host);
  if (targets.every((target) => isUnset(target, path))) return undefined;
  return createRemovalEdit(targets, path);
}

/** Restores one property (and what is below it) in every object. */
export function applyDefault(
  context: GridContext,
  path: readonly string[],
): Outcome {
  const state = getState(context.host);
  const id = getRowId(path);
  // A refused reset keeps the mark and the edit waiting for `apply()`.
  const report = (isWritten: boolean) => {
    if (isWritten) {
      state.pending.delete(id);
      state.marked.delete(id);
      context.host.requestUpdate();
    }
    return isWritten;
  };
  const before = state.targets.map((target) => getPath(target, path));
  const after = getOriginals(context, path);
  if (isRemoval(context, path)) {
    const removal = createRemoval(context, path);
    if (!removal) return report(true);
    const gone = applyHook(context, removal, 'reset');
    return typeof gone === 'boolean' ? report(gone) : gone.then(report);
  }
  if (before.every((value, i) => isEqual(value, after[i]))) {
    state.drafts.delete(id);
    return report(true);
  }
  const done = applyHook(context, { path, before, after }, 'reset');
  return typeof done === 'boolean' ? report(done) : done.then(report);
}
