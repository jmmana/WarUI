/** What a reset has to keep: `resettable` and `excludeFromResetAll`. */
import { getDefault } from './constraints.js';
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { getPathDescriptor } from './host-descriptors.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isCopyable,
  isEqual,
} from './object-path.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyResetScope } from './reset-types.js';
import type { GridContext } from './features/grid.js';

const createCopyOf = (value: unknown) =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** True when the property itself refuses a reset of this scope. */
const isRefusing = (
  descriptor: WarPropertyDescriptor,
  scope: WarPropertyResetScope,
): boolean =>
  descriptor.resettable === false ||
  (scope !== 'property' && !!descriptor.excludeFromResetAll);

/** True when something inside refuses. */
function hasRefusingBelow(
  descriptor: WarPropertyDescriptor,
  scope: WarPropertyResetScope,
): boolean {
  const { properties, items } = descriptor;
  const inside = [
    ...Object.values(properties ?? {}),
    ...(items ? [items] : []),
  ];
  return inside.some(
    (one) => isRefusing(one, scope) || hasRefusingBelow(one, scope),
  );
}

/** What each object would be given: the declared default or the original. */
export function getGivenValues(
  context: GridContext,
  path: readonly string[],
  isToOriginal = false,
): unknown[] {
  const descriptor = getPathDescriptor(context.host, path);
  const isDeclared = !isToOriginal && hasDeclaredDefault(descriptor);
  return getState(context.host).baselines.map((baseline) =>
    createCopyOf(isDeclared ? getDefault(descriptor) : getPath(baseline, path)),
  );
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

interface Merge {
  readonly scope: WarPropertyResetScope;
  /** The protected paths the given value would have changed. */
  readonly left: Set<string>;
}

/** Puts the protected parts of `held` into the fresh copy `given`. */
function applyProtected(
  merge: Merge,
  descriptor: WarPropertyDescriptor,
  [given, held]: readonly [unknown, unknown],
  path: readonly string[],
): unknown {
  let result = given;
  for (const [key, one] of Object.entries(descriptor.properties ?? {})) {
    const own = isRecord(held) && Object.hasOwn(held, key);
    const kept = own ? held[key] : undefined;
    const next = isRecord(result) ? result[key] : undefined;
    const to = [...path, key];
    const isOwn = isRefusing(one, merge.scope);
    if (!isOwn && !hasRefusingBelow(one, merge.scope)) continue;
    const value = isOwn
      ? createCopyOf(kept)
      : applyProtected(merge, one, [next, kept], to);
    if (isOwn && !isEqual(next, kept)) merge.left.add(to.join('.'));
    if (!isRecord(result)) {
      if (!own) continue;
      result = {};
    }
    const target = result as Record<string, unknown>;
    if (own) target[key] = value;
    else delete target[key];
  }
  return result;
}

/** True when a reset of the path has to leave a part of it as it is. */
export const isPartial = (
  context: GridContext,
  path: readonly string[],
  scope: WarPropertyResetScope,
): boolean => hasRefusingBelow(getPathDescriptor(context.host, path), scope);

/** The value each object gets, and the protected paths left out of it. */
export function getResetValues(
  context: GridContext,
  path: readonly string[],
  scope: WarPropertyResetScope,
  isToOriginal = false,
): { values: unknown[]; left: string[] } {
  const given = getGivenValues(context, path, isToOriginal);
  if (!isPartial(context, path, scope)) return { values: given, left: [] };
  const descriptor = getPathDescriptor(context.host, path);
  const { targets } = getState(context.host);
  const merge: Merge = { scope, left: new Set() };
  const values = given.map((value, i) => {
    const held = getPath(targets[i], path);
    return applyProtected(merge, descriptor, [value, held], path);
  });
  return { values, left: [...merge.left] };
}

/**
 * True when the policies keep the whole property: it or an object around it
 * refuses, or nothing that is free inside it would move. A list with
 * protected items is kept whole: its places cannot be matched.
 */
export function isKept(
  context: GridContext,
  path: readonly string[],
  scope: WarPropertyResetScope,
  isToOriginal = false,
): boolean {
  const isAbove = path.some((_, end) => {
    const to = path.slice(0, end + 1);
    return isRefusing(getPathDescriptor(context.host, to), scope);
  });
  if (isAbove) return true;
  const { items } = getPathDescriptor(context.host, path);
  if (items && (isRefusing(items, scope) || hasRefusingBelow(items, scope)))
    return true;
  if (!isPartial(context, path, scope)) return false;
  const { values } = getResetValues(context, path, scope, isToOriginal);
  const { targets } = getState(context.host);
  return values.every((value, i) => isEqual(value, getPath(targets[i], path)));
}
