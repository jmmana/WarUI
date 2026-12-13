export interface WarGridAutoColumn {
  readonly id: string;
  readonly field: string;
  readonly header: string;
}

const flatten = (
  obj: Record<string, unknown>,
  prefix = '',
  out: string[] = [],
): string[] => {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date))
      flatten(v as Record<string, unknown>, p, out);
    else out.push(p);
  }
  return out;
};

/** Derives column definitions from sample rows, including nested fields, with overrides. */
export function deriveGridColumns(
  rows: readonly Record<string, unknown>[],
  overrides: Record<string, Partial<WarGridAutoColumn>> = {},
): WarGridAutoColumn[] {
  const fields = [...new Set(rows.flatMap((r) => flatten(r)))];
  return fields.map((f) => ({
    id: f,
    field: f,
    header: f
      .split('.')
      .pop()!
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^./, (c) => c.toUpperCase()),
    ...overrides[f],
  }));
}
