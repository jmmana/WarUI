/** `equals`, `typeComparers`, `defaultComparer` and `floatTolerance`. */
import { devWarn } from '../../base/dev-warn.js';
import { getHostDescriptors, getPathDescriptor } from './host-descriptors.js';
import { getPath, isEqual } from './object-path.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const getKind = (value: unknown): string =>
  Array.isArray(value) ? 'array' : typeof value;

/** `strict` is `===`, with `NaN` equal to itself. */
function isSameByDefault(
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

/**
 * True when the two count as the same value: by `equals` of the property,
 * else the comparer of its type, else the default one.
 */
export function isSameValue(
  host: WarPropertyGrid,
  descriptor: WarPropertyDescriptor,
  a: unknown,
  b: unknown,
): boolean {
  const own =
    descriptor.equals ??
    host.typeComparers?.[descriptor.type ?? getKind(a ?? b)];
  if (!own) return isSameByDefault(host, a, b);
  try {
    return own(a, b) === true;
  } catch (error) {
    devWarn(host.localName, `A comparer failed: ${String(error)}`);
    return false;
  }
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

/** True when something other than the built-in comparison is asked. */
export function hasComparers(host: WarPropertyGrid): boolean {
  if (host.typeComparers || host.floatTolerance) return true;
  if (host.defaultComparer === 'strict') return true;
  const { map } = getHostDescriptors(host);
  return Object.values(map ?? {}).some(hasOwnComparer);
}

/**
 * True when a difference between the two objects counts: no comparer on the
 * way to it calls both sides the same.
 */
export function isCountedDifference(
  host: WarPropertyGrid,
  [before, after]: readonly object[],
  path: readonly (string | symbol)[],
): boolean {
  const keys = path.map(String);
  return keys.every((_, end) => {
    const to = keys.slice(0, end + 1);
    const descriptor = getPathDescriptor(host, to);
    const was = getPath(before!, to);
    return !isSameValue(host, descriptor, getPath(after!, to), was);
  });
}
