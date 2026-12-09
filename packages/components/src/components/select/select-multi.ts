/** `exact` tells that plain identity is the comparison, so a Set can stand in for a scan. */
type Equal = ((a: unknown, b: unknown) => boolean) & { exact?: () => boolean };

const lookup = (list: readonly unknown[], equal: Equal) =>
  list.length >= 32 && equal.exact?.() ? new Set(list) : undefined;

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
) => {
  const set = lookup(values, equal);
  return list.filter(
    (entry) => !(set ? set.has(entry) : has(values, entry, equal)),
  );
};

/** Appends what is missing, in order, until `max` entries (0 means no limit). */
export function add(
  list: readonly unknown[],
  values: readonly unknown[],
  max: number,
  equal: Equal,
): unknown[] {
  const next = [...list];
  const set =
    equal.exact?.() && values.length >= 32 ? new Set(next) : undefined;
  for (const value of values) {
    if (max > 0 && next.length >= max) break;
    if (set ? set.has(value) : has(next, value, equal)) continue;
    next.push(value);
    set?.add(value);
  }
  return next;
}

/** State of a select-all checkbox over `scope`. */
export function triState(
  list: readonly unknown[],
  scope: readonly unknown[],
  equal: Equal,
): 'true' | 'false' | 'mixed' {
  const set = lookup(list, equal);
  const count = scope.filter((value) =>
    set ? set.has(value) : has(list, value, equal),
  ).length;
  if (!count) return 'false';
  return count === scope.length ? 'true' : 'mixed';
}
