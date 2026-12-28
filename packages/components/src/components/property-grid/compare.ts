/** `equals`, `typeComparers`, `defaultComparer` and `floatTolerance`. */
import { devWarn } from '../../base/dev-warn.js';
import { getHostDescriptors, getPathDescriptor } from './host-descriptors.js';
import { createMapToken } from './builtins.js';
import { getPath, isEqual, isObjectLike } from './object-path.js';
import { isEditableObject } from '../../base/object-path.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Path = readonly string[];

/** The comparer that decides alone for a value: its own, or its type's. */
function getComparer(
  host: WarPropertyGrid,
  descriptor: WarPropertyDescriptor,
  value: unknown,
) {
  const kind = Array.isArray(value) ? 'array' : typeof value;
  return descriptor.equals ?? host.typeComparers?.[descriptor.type ?? kind];
}

/** True when the comparer says so; one that throws says no. */
function isAccepted(
  host: WarPropertyGrid,
  own: (a: unknown, b: unknown) => boolean,
  a: unknown,
  b: unknown,
): boolean {
  try {
    return own(a, b) === true;
  } catch (error) {
    devWarn(host.localName, `A comparer failed: ${String(error)}`);
    return false;
  }
}

/** Numbers within the tolerance; `strict` is `===`, with `NaN` as itself. */
function isSamePrimitive(
  host: WarPropertyGrid,
  a: unknown,
  b: unknown,
): boolean {
  const tolerance = host.floatTolerance;
  if (tolerance && typeof a === 'number' && typeof b === 'number')
    if (Math.abs(a - b) <= tolerance) return true;
  if (host.defaultComparer !== 'strict') return isEqual(a, b);
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}

/** The children of a list, a map or a plain object, by path key. */
function getChildren(value: unknown): Map<string, unknown> | undefined {
  if (value instanceof Map)
    return new Map(
      [...(value as Map<unknown, unknown>)].map(([key, item]) => [
        createMapToken(key),
        item,
      ]),
    );
  const isOpen = Array.isArray(value) || isEditableObject(value);
  return isOpen ? new Map(Object.entries(value as object)) : undefined;
}

/** True when both hold the same keys, and each child counts as the same. */
function isSameInside(
  host: WarPropertyGrid,
  path: Path,
  [a, b]: readonly [unknown, unknown],
  isDefault: boolean,
  seen: Set<unknown>,
): boolean {
  // A cycle was already compared on the way down.
  if (seen.has(a)) return true;
  const first = getChildren(a);
  const second = getChildren(b);
  if (!first || !second || first.size !== second.size) return false;
  seen.add(a);
  const isSame = [...first].every(([key, item]) => {
    if (!second.has(key)) return false;
    const to = [...path, key];
    const descriptor = getPathDescriptor(host, to);
    const other = second.get(key);
    return isSameValue(host, to, descriptor, item, other, isDefault, seen);
  });
  seen.delete(a);
  return isSame;
}

/** True when the descriptor, or one below it, has `equals`. */
function hasOwnComparer(descriptor: WarPropertyDescriptor): boolean {
  if (descriptor.equals) return true;
  const { properties, items, itemDescriptor } = descriptor;
  return (
    (!!properties && Object.values(properties).some(hasOwnComparer)) ||
    (!!items && hasOwnComparer(items)) ||
    (!!itemDescriptor && hasOwnComparer(itemDescriptor))
  );
}

const withEquals = new WeakMap<object, boolean>();

/** True when something other than the built-in comparison is asked. */
export function hasComparers(host: WarPropertyGrid): boolean {
  if (host.typeComparers || host.floatTolerance) return true;
  if (host.defaultComparer === 'strict') return true;
  const { map } = getHostDescriptors(host);
  if (!map) return false;
  let found = withEquals.get(map);
  if (found === undefined)
    withEquals.set(map, (found = Object.values(map).some(hasOwnComparer)));
  return found;
}

/**
 * True when `a` counts as the same as `b`: by `equals` of the property or
 * the comparer of its type, else child by child, so that a child's comparer
 * also decides for its parents. Against the original `strict` compares the
 * content of objects, which are copies.
 */
export function isSameValue(
  host: WarPropertyGrid,
  path: Path,
  descriptor: WarPropertyDescriptor,
  a: unknown,
  b: unknown,
  isDefault = false,
  seen = new Set<unknown>(),
): boolean {
  const own = path.length ? getComparer(host, descriptor, a ?? b) : undefined;
  if (own) return isAccepted(host, own, a, b);
  if (!hasComparers(host)) return isEqual(a, b);
  if (!isObjectLike(a) || !isObjectLike(b)) return isSamePrimitive(host, a, b);
  if (isDefault && host.defaultComparer === 'strict') return a === b;
  return isEqual(a, b) || isSameInside(host, path, [a, b], isDefault, seen);
}

/** True when a comparer above the path calls its old and new value the same. */
export function isCovered(
  host: WarPropertyGrid,
  [before, after]: readonly [object, object],
  path: Path,
): boolean {
  if (!hasComparers(host)) return false;
  return path.slice(0, -1).some((_, end) => {
    const to = path.slice(0, end + 1);
    const was = getPath(before, to);
    const now = getPath(after, to);
    const own = getComparer(host, getPathDescriptor(host, to), now ?? was);
    return !!own && isAccepted(host, own, now, was);
  });
}

/** True when the path of the edited object counts as changed. */
export function isDifferent(
  host: WarPropertyGrid,
  pair: readonly [object, object],
  path: Path,
): boolean {
  const [before, after] = pair;
  const descriptor = getPathDescriptor(host, path);
  const now = getPath(after, path);
  return (
    !isSameValue(host, path, descriptor, now, getPath(before, path)) &&
    !isCovered(host, pair, path)
  );
}
