/** Option-list helpers for WarMultiSelect: duplicate detection and policy. */

export type MultiSelectDuplicatePolicy =
  'first-wins' | 'last-wins' | 'keep-all-warn' | 'error';

export interface MultiSelectDuplicateResult<T> {
  options: readonly T[];
  /** Keys that occurred more than once, in first-seen order. */
  duplicates: readonly unknown[];
}

/** Applies a duplicate policy; throws a RangeError for `error` when duplicates exist. Same array when no duplicates. */
export function multiSelectApplyDuplicatePolicy<T>(
  options: readonly T[],
  keyOf: (option: T) => unknown,
  policy: MultiSelectDuplicatePolicy = 'first-wins',
): MultiSelectDuplicateResult<T> {
  const counts = new Map<unknown, number>();
  for (const o of options) {
    const k = keyOf(o);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const duplicates = [...counts].filter(([, n]) => n > 1).map(([k]) => k);
  if (duplicates.length === 0) return { options, duplicates };
  if (policy === 'error')
    throw new RangeError(
      `Duplicate option keys: ${duplicates.map(String).join(', ')}`,
    );
  if (policy === 'keep-all-warn') return { options, duplicates };
  const seen = new Set<unknown>();
  const list = policy === 'last-wins' ? [...options].reverse() : options;
  const kept = list.filter((o) => {
    const k = keyOf(o);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return {
    options: policy === 'last-wins' ? kept.reverse() : kept,
    duplicates,
  };
}
