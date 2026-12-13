/** Resolves [@field], [field] and [#Totals] references against a row and the column totals. */
export function resolveStructuredFieldReference(
  ref: string,
  row: Record<string, unknown>,
  rows: readonly Record<string, unknown>[],
  totals: Record<string, number> = {},
): unknown {
  const m = /^\[(@|#)?([^\]]+)\]$/.exec(ref.trim());
  if (!m) return '#REF!';
  const [, kind, name = ''] = m;
  if (kind === '@') return name in row ? row[name] : '#REF!';
  if (kind === '#') {
    const [label, field] = name.split('.');
    if (label !== 'Totals' || !field) return '#REF!';
    return field in totals
      ? totals[field]
      : rows.reduce((a, r) => a + (Number(r[field]) || 0), 0);
  }
  return rows.map((r) => r[name]);
}

/** Expands structured references inside a formula to numeric literals for the row. */
export function expandStructuredFormula(
  formula: string,
  row: Record<string, unknown>,
  rows: readonly Record<string, unknown>[],
): string {
  return formula.replace(/\[[^\]]+\]/g, (ref) => {
    const v = resolveStructuredFieldReference(ref, row, rows);
    return Array.isArray(v) ? `[${v.join(',')}]` : String(v);
  });
}
