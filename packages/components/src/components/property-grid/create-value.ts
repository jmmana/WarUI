/** The value a descriptor starts a new object, array or item with. */
import { getDefault, getEffective } from './constraints.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';

const EMPTY: Readonly<Record<string, () => unknown>> = {
  number: () => 0,
  boolean: () => false,
  array: () => [],
  object: () => ({}),
};

/** Its default; else its type, or its children, without a value. */
export function createValue(given: WarPropertyDescriptor): unknown {
  const descriptor = getEffective(given);
  const value = getDefault(descriptor);
  if (value !== undefined) return structuredClone(value);
  const { properties, items, type } = descriptor;
  if (properties)
    return Object.fromEntries(
      Object.entries(properties).map(([key, child]) => [
        key,
        createValue(child),
      ]),
    );
  if (items) return [];
  return EMPTY[type ?? '']?.() ?? '';
}
