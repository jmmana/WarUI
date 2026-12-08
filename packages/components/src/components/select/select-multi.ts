type Equal = (a: unknown, b: unknown) => boolean;

/** The value of a multiple select is always a list. */
export const toList = (value: unknown): unknown[] =>
  Array.isArray(value)
    ? (value as unknown[])
    : value === null || value === undefined || value === ''
      ? []
      : [value];

export const has = (list: readonly unknown[], value: unknown, equal: Equal) =>
  list.some((entry) => equal(entry, value));

export const without = (
  list: readonly unknown[],
  values: readonly unknown[],
  equal: Equal,
) => list.filter((entry) => !has(values, entry, equal));

/** Appends what is missing, in order, until `max` entries (0 means no limit). */
export function add(
  list: readonly unknown[],
  values: readonly unknown[],
  max: number,
  equal: Equal,
): unknown[] {
  const next = [...list];
  for (const value of values) {
    if (max > 0 && next.length >= max) break;
    if (!has(next, value, equal)) next.push(value);
  }
  return next;
}

/** State of a select-all checkbox over `scope`. */
export function triState(
  list: readonly unknown[],
  scope: readonly unknown[],
  equal: Equal,
): 'true' | 'false' | 'mixed' {
  const count = scope.filter((value) => has(list, value, equal)).length;
  if (!count) return 'false';
  return count === scope.length ? 'true' : 'mixed';
}
