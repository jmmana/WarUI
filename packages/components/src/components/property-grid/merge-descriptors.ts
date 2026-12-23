/**
 * Merges two descriptors field by field. `undefined` never overrides; `null`
 * clears a field, whatever a lower source said.
 */
import type { WarPropertyDescriptor } from './property-grid-types.js';

export type MergeStrategy = 'override' | 'intersect';

type Fields = Record<string, unknown>;

/** Constraints that may also be written on the descriptor itself. */
const FLAT = 'min max minLength maxLength pattern required'.split(' ');
const LOWER = 'min minLength minItems exclusiveMin';
const UPPER = 'max maxLength maxItems exclusiveMax';

const getMap = (given: unknown): Fields | undefined =>
  Array.isArray(given)
    ? Object.fromEntries(
        (given as (Fields & { key: string })[]).map(({ key, ...rest }) => [
          key,
          rest,
        ]),
      )
    : (given as Fields | undefined);

/** Limits under `constraints`, nested descriptors under one name. */
export function formatFields(descriptor: WarPropertyDescriptor): Fields {
  const { constraints, children, properties, itemDescriptor, items, ...rest } =
    descriptor;
  const fields: Fields = rest;
  const rules: Fields = {};
  for (const name of FLAT)
    if (name in fields) {
      rules[name] = fields[name];
      delete fields[name];
    }
  // A function of the object is kept whole.
  if (typeof constraints === 'function') fields['constraints'] = constraints;
  else {
    Object.assign(rules, constraints);
    if (Object.keys(rules).length) fields['constraints'] = rules;
  }
  const nested = getMap(children ?? properties);
  if (nested) fields['properties'] = nested;
  if (itemDescriptor ?? items) fields['items'] = itemDescriptor ?? items;
  return fields;
}

/** The strictest of two limits; `required` of either. */
function getStricter(name: string, below: unknown, above: unknown): unknown {
  if (LOWER.split(' ').includes(name))
    return Math.max(below as number, above as number);
  if (UPPER.split(' ').includes(name))
    return Math.min(below as number, above as number);
  return name === 'required' ? Boolean(below || above) : above;
}

function getMergedFields(
  below: Fields,
  above: Fields,
  join: (name: string, low: unknown, high: unknown) => unknown,
): Fields {
  const merged = { ...below };
  for (const [name, value] of Object.entries(above)) {
    if (value === undefined) continue;
    if (value === null) delete merged[name];
    else
      merged[name] =
        merged[name] === undefined ? value : join(name, merged[name], value);
  }
  return merged;
}

const isPlain = (value: unknown): value is Fields =>
  typeof value === 'object' &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

/** Plain objects merge key by key; anything else is replaced. */
export function getDeepMerged(below: unknown, above: unknown): unknown {
  if (!isPlain(below) || !isPlain(above)) return above;
  const merged = { ...below };
  for (const [key, value] of Object.entries(above))
    merged[key] = getDeepMerged(merged[key], value);
  return merged;
}

/** `above` over `below`; both as `formatFields` gives them. */
export function getMerged(
  below: Fields,
  above: Fields,
  strategy: MergeStrategy = 'override',
  meta: 'deep' | 'override' = 'deep',
): Fields {
  return getMergedFields(below, above, (name, low, high) => {
    if (name === 'meta' && meta === 'deep') return getDeepMerged(low, high);
    if (name === 'constraints' && typeof low === 'function') return high;
    if (name === 'constraints' && typeof high === 'function') return high;
    if (name === 'constraints')
      return getMergedFields(
        low as Fields,
        high as Fields,
        strategy === 'intersect' ? getStricter : (_, __, value) => value,
      );
    if (name === 'items')
      return getMerged(
        formatFields(low as WarPropertyDescriptor),
        formatFields(high as WarPropertyDescriptor),
        strategy,
        meta,
      );
    if (name !== 'properties') return high;
    const members = { ...(low as Fields) };
    for (const [key, child] of Object.entries(high as Fields))
      members[key] = getMerged(
        formatFields(members[key] ?? {}),
        formatFields(child as WarPropertyDescriptor),
        strategy,
        meta,
      );
    return members;
  });
}

/** True when merged limits leave no value that passes. */
export function hasEmptyRange(fields: Fields): boolean {
  const rules = (fields['constraints'] ?? {}) as Record<string, number>;
  return LOWER.split(' ').some(
    (low, i) => rules[low]! > rules[UPPER.split(' ')[i]!]!,
  );
}
