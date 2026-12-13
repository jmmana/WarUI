export type GridMissingGroupMode = 'group' | 'after' | 'hide';

export function gridIsMissingGroupValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

export interface GridMissingGroupResult {
  readonly groups: {
    readonly key: string;
    readonly rows: readonly Record<string, unknown>[];
  }[];
  readonly hidden: number;
  readonly total: number;
}

/** Groups rows by field; rows with missing values go to a bucket, are placed after, or are hidden from totals. */
export function gridGroupWithMissing(
  rows: readonly Record<string, unknown>[],
  field: string,
  mode: GridMissingGroupMode,
  valueField: string,
  label = '(none)',
): GridMissingGroupResult {
  const map = new Map<string, Record<string, unknown>[]>();
  const missing: Record<string, unknown>[] = [];
  for (const r of rows) {
    if (gridIsMissingGroupValue(r[field])) missing.push(r);
    else map.set(String(r[field]), [...(map.get(String(r[field])) ?? []), r]);
  }
  const groups = [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, list]) => ({ key, rows: list }));
  if (mode !== 'hide' && missing.length)
    groups.push({ key: label, rows: missing });
  const total = groups.reduce(
    (s, g) => s + g.rows.reduce((t, r) => t + Number(r[valueField] ?? 0), 0),
    0,
  );
  return { groups, hidden: mode === 'hide' ? missing.length : 0, total };
}
