/** `acceptChanges`, `markDirty` and what the copy taken on bind holds. */
import { getKeyOrder, formatDotPaths, isMarked } from './defaults.js';
import { isSameValue } from './compare.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getRowId, getState } from './grid-state.js';
import { getChangedKeys, updateBaseline } from './grid-reports.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isCopyable,
  isObjectLike,
  parsePath,
  setPath,
} from './object-path.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const createCopyOf = (value: unknown) =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** A copy of the value the property had when the data was bound. */
export function getOriginalValue(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): unknown {
  const keys = parsePath(path, host.pathSyntax);
  const [baseline] = getState(host).baselines;
  return keys && baseline ? createCopyOf(getPath(baseline, keys)) : undefined;
}

/** True when the value differs from the original, or was marked. */
export function isPathDirty(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): boolean {
  const keys = parsePath(path, host.pathSyntax);
  if (!keys) return false;
  const { targets, baselines } = getState(host);
  return (
    isMarked(host, getRowId(keys)) ||
    targets.some((target, i) => {
      const value = getPath(target, keys);
      const original = getPath(baselines[i]!, keys);
      const descriptor = getPathDescriptor(host, keys);
      return !isSameValue(host, descriptor, value, original);
    })
  );
}

/** True when the object has the key at the end of `keys`. */
function hasPath(target: object, keys: readonly string[]): boolean {
  const parent = getPath(target, keys.slice(0, -1));
  return isObjectLike(parent) && Object.hasOwn(parent, keys.at(-1)!);
}

/** The copy with the value of one path taken from the object. */
function createAccepted(
  baseline: object,
  target: object,
  keys: readonly string[],
): object {
  if (hasPath(target, keys)) {
    const value = createCopyOf(getPath(target, keys));
    return setPath(baseline, keys, value, false, true);
  }
  const copy = createCopyOf(baseline) as object;
  const parent = getPath(copy, keys.slice(0, -1));
  if (isObjectLike(parent)) Reflect.deleteProperty(parent, keys.at(-1)!);
  return copy;
}

/** Takes one path as saved in every object; false when no object has it. */
function applyAccepted(
  host: WarPropertyGrid,
  keys: readonly string[],
): boolean {
  const state = getState(host);
  const isKnown = [...state.targets, ...state.baselines].some((object) =>
    hasPath(object, keys),
  );
  if (!isKnown) return false;
  state.baselines = state.baselines.map((baseline, i) =>
    createAccepted(baseline, state.targets[i]!, keys),
  );
  const id = getRowId(keys);
  const below = `${id.slice(0, -1)},`;
  for (const mark of state.marked)
    if (mark === id || mark.startsWith(below)) state.marked.delete(mark);
  return true;
}

/** The values as they are now are the saved ones: all, or the paths given. */
export function handleAccept(
  host: WarPropertyGrid,
  paths?: readonly (string | WarPropertyPath)[],
): void {
  const state = getState(host);
  if (!state.context) return;
  let accepted: (string | symbol)[][];
  if (!paths) {
    accepted = getChangedKeys(host);
    updateBaseline(host);
  } else {
    accepted = paths.flatMap((path) => {
      const keys = parsePath(path, host.pathSyntax);
      return keys && applyAccepted(host, keys) ? [keys] : [];
    });
    state.saved = undefined;
    host.requestUpdate();
  }
  state.context.emit('changes-accepted', {
    paths: formatDotPaths(accepted.sort(getKeyOrder)),
  });
}

/** Makes the property count as dirty, even when it equals the original. */
export function setDirtyMark(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): void {
  const keys = parsePath(path, host.pathSyntax);
  if (!keys) return;
  getState(host).marked.add(getRowId(keys));
  host.requestUpdate();
}
