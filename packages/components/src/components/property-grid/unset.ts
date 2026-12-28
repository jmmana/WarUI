/** `resetMode`, `nullMeansDefault` and keys that are not there. */
import { getDefault } from './constraints.js';
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { getPath, isObjectLike, parsePath } from './object-path.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when a plain object or list lacks the key, so it can be written. */
export function isUnset(object: unknown, path: readonly string[]): boolean {
  const parent = getPath(object, path.slice(0, -1));
  return (
    isObjectLike(parent) &&
    !(parent instanceof Map || parent instanceof Set) &&
    !Object.hasOwn(parent, path.at(-1)!)
  );
}

/** True when the key is there in an edited object, even at its default. */
export function isExplicitlySet(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): boolean {
  const keys = parsePath(path, host.pathSyntax);
  if (!keys) return false;
  return getState(host).targets.some((target) => {
    const parent = getPath(target, keys.slice(0, -1));
    return isObjectLike(parent) && Object.hasOwn(parent, keys.at(-1)!);
  });
}

/**
 * The value as compared with the default: a missing key, or `null` with
 * `nullMeansDefault`, stands for the default.
 */
export function getEffectiveValue(
  host: WarPropertyGrid,
  descriptor: WarPropertyDescriptor,
  [target, path]: readonly [unknown, readonly string[]],
  value: unknown,
): unknown {
  if (!hasDeclaredDefault(descriptor)) return value;
  const isInherited =
    (value === null && host.nullMeansDefault) ||
    (value === undefined && !!host.resetMode && isUnset(target, path));
  return isInherited ? getDefault(descriptor) : value;
}

/** The keys of a level: the declared ones keep their place when unset. */
export function getResettableKeys(
  host: WarPropertyGrid,
  keys: readonly string[],
  descriptors: object | undefined,
): readonly string[] {
  if (host.resetMode !== 'unset' || !descriptors) return keys;
  const declared = Object.entries(
    descriptors as Record<string, WarPropertyDescriptor>,
  )
    .filter(([key, one]) => keys.includes(key) || hasDeclaredDefault(one))
    .map(([key]) => key);
  return [...new Set([...declared, ...keys])];
}
