export interface GridMultiGroupOptions {
  readonly field: string;
  readonly countMultiMemberOnce?: boolean;
}

/** Builds groups where a record appears in every group listed in its array field. */
export function gridGroupByArray(
  rows: readonly Record<string, unknown>[],
  field: string,
): Map<string, Record<string, unknown>[]> {
  const out = new Map<string, Record<string, unknown>[]>();
  for (const r of rows) {
    const v = r[field];
    const keys = Array.isArray(v) ? v.map(String) : [String(v)];
    for (const k of keys) {
      const list = out.get(k) ?? [];
      list.push(r);
      out.set(k, list);
    }
  }
  return out;
}

/** Grand total counts each record once when countMultiMemberOnce is on. */
export function gridMultiGroupTotal(
  rows: readonly Record<string, unknown>[],
  valueField: string,
  opts: GridMultiGroupOptions,
): number {
  const groups = gridGroupByArray(rows, opts.field);
  const seen = new Set<Record<string, unknown>>();
  let total = 0;
  for (const list of groups.values()) {
    for (const r of list) {
      if (opts.countMultiMemberOnce) {
        if (seen.has(r)) continue;
        seen.add(r);
      }
      total += Number(r[valueField] ?? 0);
    }
  }
  return total;
}
