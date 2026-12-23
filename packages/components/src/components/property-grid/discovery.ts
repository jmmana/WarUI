/** Which keys of an object become rows, and in what order. */
import { createToken, isBlockedKey, resolveKey } from './object-path.js';
import type {
  WarPropertyDescriptors,
  WarPropertyDiscovery,
} from './property-grid-types.js';

/** The object and, when asked for, its prototypes below `Object`. */
function getOwners(target: object, deep: boolean): object[] {
  const owners = [target];
  if (!deep) return owners;
  for (
    let node = Object.getPrototypeOf(target) as object | null;
    node && node !== Object.prototype && node !== Array.prototype;
    node = Object.getPrototypeOf(node) as object | null
  )
    owners.push(node);
  return owners;
}

/** True when the options show this own or inherited property. */
function isDiscovered(
  field: PropertyDescriptor,
  own: boolean,
  options: WarPropertyDiscovery,
): boolean {
  // Methods of a prototype are behaviour; an own function is a property.
  if (!own && typeof field.value === 'function') return false;
  if (!own && options.includeAccessors && field.get) return true;
  if (!own && !options.includeInherited) return false;
  return Boolean(
    field.enumerable ||
    options.includeNonEnumerable ||
    (field.get && options.includeAccessors),
  );
}

/** The discovered keys, in `Reflect.ownKeys` order, own ones first. */
function getFoundKeys(target: object, options: WarPropertyDiscovery): string[] {
  const found = new Map<PropertyKey, string>();
  const deep = options.includeInherited || options.includeAccessors;
  for (const owner of getOwners(target, Boolean(deep)))
    for (const key of Reflect.ownKeys(owner)) {
      if (found.has(key)) continue;
      if (typeof key === 'symbol' && !options.includeSymbols) continue;
      const field = Object.getOwnPropertyDescriptor(owner, key);
      if (!field || !isDiscovered(field, owner === target, options)) continue;
      // Prototype names are shown only as own data, in a locked row.
      const blocked = isBlockedKey(key as string);
      if (blocked && !(owner === target && field.enumerable)) continue;
      if (options.filter && !options.filter(key, field, owner)) continue;
      found.set(key, typeof key === 'symbol' ? createToken(key) : key);
    }
  return [...found.values()];
}

/** Puts listed keys first, or sorts with the given comparator. */
function getSortedKeys(
  keys: string[],
  order: WarPropertyDiscovery['order'],
): string[] {
  if (typeof order === 'function')
    return keys.sort((a, b) => order(resolveKey(a), resolveKey(b)));
  if (!Array.isArray(order)) return keys;
  const rank = (key: string) => {
    const index = (order as readonly PropertyKey[]).indexOf(resolveKey(key));
    return index < 0 ? order.length : index;
  };
  return keys.sort((a, b) => rank(a) - rank(b));
}

/**
 * The keys to show for one object: those discovered, then those that only the
 * descriptors name.
 */
export function getKeys(
  target: object,
  descriptors: WarPropertyDescriptors | undefined,
  options: WarPropertyDiscovery = {},
): string[] {
  const own = getFoundKeys(target, options);
  const declared = Object.keys(descriptors ?? {}).filter(
    (key) => !own.includes(key) && !isBlockedKey(key),
  );
  return getSortedKeys([...own, ...declared], options.order);
}
