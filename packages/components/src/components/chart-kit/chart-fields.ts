/** Reading values out of records. Light: no element, no styles. */
import { parseFiniteNumber as finite } from '../sparkline/number-parsing.js';

/** A finite number from a number or numeric string in any digits, else `null`. */
export const getNumber = (value: unknown): number | null => {
  // A pair gives its second item and a record its `y` or `value`.
  const record = value as Record<string, unknown> | null;
  const inner = Array.isArray(value)
    ? (value[1] as unknown)
    : record && typeof record === 'object'
      ? (record['y'] ?? record['value'])
      : value;
  return finite(inner);
};

export { getNumber as toNumber };

export const field = (record: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown> | undefined)?.[key],
      record,
    );
