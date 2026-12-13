export type WarGridInferredType = 'number' | 'boolean' | 'date' | 'string';

/** Infers a column type from a sample of values; mixed values fall back to string. */
export function inferGridColumnType(
  values: readonly unknown[],
  sampleSize = 100,
): WarGridInferredType {
  const sample = values
    .slice(0, sampleSize)
    .filter((v) => v !== null && v !== undefined && v !== '');
  if (!sample.length) return 'string';
  const all = (p: (v: unknown) => boolean) => sample.every(p);
  if (
    all(
      (v) =>
        typeof v === 'number' ||
        (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))),
    )
  )
    return 'number';
  if (all((v) => typeof v === 'boolean' || v === 'true' || v === 'false'))
    return 'boolean';
  if (
    all(
      (v) =>
        v instanceof Date ||
        (typeof v === 'string' &&
          /^\d{4}-\d{2}-\d{2}/.test(v) &&
          !Number.isNaN(Date.parse(v))),
    )
  )
    return 'date';
  return 'string';
}

/** Infers all column types of a row set. */
export function inferGridColumnTypes(
  rows: readonly Record<string, unknown>[],
  onTypeInferred?: (field: string, type: WarGridInferredType) => void,
): Record<string, WarGridInferredType> {
  const out: Record<string, WarGridInferredType> = {};
  for (const f of new Set(rows.flatMap((r) => Object.keys(r)))) {
    out[f] = inferGridColumnType(rows.map((r) => r[f]));
    onTypeInferred?.(f, out[f]);
  }
  return out;
}
