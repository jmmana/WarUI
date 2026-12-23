/**
 * Reads what the decorators of a class wrote. Apart from the decorators, so
 * that a grid without them does not download them.
 */
import type { WarPropertyDescriptorEntry } from './property-grid-types.js';

/** `Symbol.for`, so that two copies of the package share what they wrote. */
export const DECORATED = Symbol.for('war.property-grid.decorators');
export const METADATA = Symbol.for('Symbol.metadata');

export type Decorated = Map<string, Partial<WarPropertyDescriptorEntry>>;

/** What one class itself wrote, with either kind of decorator. */
function getOwnFields(type: object): Decorated[] {
  const known = (Symbol as { readonly metadata?: symbol }).metadata ?? METADATA;
  const holders: (object | undefined)[] = [type];
  if (Object.hasOwn(type, known))
    holders.push((type as Record<symbol, object>)[known]);
  return holders.flatMap((holder) =>
    holder && Object.hasOwn(holder, DECORATED)
      ? [(holder as Record<symbol, Decorated>)[DECORATED]!]
      : [],
  );
}

/** The class and the ones it extends, the base first. */
function getChain(type: unknown): object[] {
  const chain: object[] = [];
  for (
    let node = type;
    typeof node === 'function' && node !== Function.prototype;
    node = Object.getPrototypeOf(node) as unknown
  )
    chain.unshift(node);
  return chain;
}

const lists = new WeakMap<object, readonly WarPropertyDescriptorEntry[]>();
const ownLists = new WeakMap<object, readonly WarPropertyDescriptorEntry[]>();

/** A subclass over its base: field by field, also inside the limits. */
function getChanged(
  base: WarPropertyDescriptorEntry | undefined,
  own: WarPropertyDescriptorEntry,
): WarPropertyDescriptorEntry {
  const merged = { ...base, ...own };
  const [low, high] = [base?.constraints, own.constraints];
  if (typeof low !== 'object' || typeof high !== 'object') return merged;
  return { ...merged, constraints: { ...low, ...high } };
}

/**
 * The descriptors of the decorated fields of a class or of an instance, the
 * ones of a base class first; a subclass changes them field by field.
 */
export function getDecoratedDescriptors(
  target: object,
  { inheritMetadata }: { readonly inheritMetadata?: boolean } = {},
): readonly WarPropertyDescriptorEntry[] {
  // From the prototype: asking the instance itself would read a bound proxy.
  const type =
    typeof target === 'function'
      ? target
      : (Object.getPrototypeOf(target) as object | null)?.constructor;
  if (typeof type !== 'function' || type === Object) return [];
  const cache = inheritMetadata === false ? ownLists : lists;
  let list = cache.get(type);
  if (list) return list;
  const merged = new Map<string, WarPropertyDescriptorEntry>();
  const chain = inheritMetadata === false ? [type] : getChain(type);
  for (const fields of chain.flatMap(getOwnFields))
    for (const [key, field] of fields)
      merged.set(key, getChanged(merged.get(key), { ...field, key }));
  list = [...merged.values()];
  if (list.length) cache.set(type, list);
  return list;
}
