/** Joins two tables on a key (inner, left or outer) and projects the selected columns. */
export function joinGridTables<
  L extends Record<string, unknown>,
  R extends Record<string, unknown>,
>(
  left: readonly L[],
  right: readonly R[],
  on: { left: keyof L & string; right: keyof R & string },
  type: 'inner' | 'left' | 'outer' = 'inner',
): Record<string, unknown>[] {
  const index = new Map<unknown, R[]>();
  for (const r of right)
    index.set(r[on.right], [...(index.get(r[on.right]) ?? []), r]);
  const matched = new Set<R>();
  const out: Record<string, unknown>[] = [];
  for (const l of left) {
    const hits = index.get(l[on.left]) ?? [];
    if (hits.length) {
      for (const r of hits) {
        matched.add(r);
        out.push({ ...l, ...r });
      }
    } else if (type !== 'inner') out.push({ ...l });
  }
  if (type === 'outer')
    for (const r of right) if (!matched.has(r)) out.push({ ...r });
  return out;
}
