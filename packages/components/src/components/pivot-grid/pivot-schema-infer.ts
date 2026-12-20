import type { WarPivotGridRecord, WarPivotGridField, WarPivotGridInferOptions, PivotDiagnostic, PivotInferredField, PivotDataType } from './pivot-schema-types.js';
import { classify } from './pivot-schema-parse.js';

/** Counts the classes of the non-empty values of one field. */
function countClasses(
  sample: readonly WarPivotGridRecord[],
  name: string,
  options: WarPivotGridInferOptions,
) {
  const counts = new Map<string, number>();
  let seen = 0;
  for (const r of sample) {
    const v = r[name];
    if (v === null || v === undefined || v === '') continue;
    seen += 1;
    const c = classify(v, options) ?? 'string';
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return { counts, seen };
}

/** Picks the dominant type of a field and reports mixed or unsafe values. */
function inferFromCounts(
  name: string,
  counts: Map<string, number>,
  seen: number,
  threshold: number,
  diagnostics: PivotDiagnostic[],
): PivotInferredField {
  const unsafe = counts.get('unsafe') ?? 0;
  if (unsafe)
    diagnostics.push({
      code: 'unsafe-integer',
      field: name,
      message: `Field "${name}" holds integers beyond the safe range; treated as string`,
      count: unsafe,
    });
  let best: PivotDataType = 'string';
  let bestN = -1;
  for (const t of ['number', 'date', 'boolean', 'string'] as const) {
    const n = counts.get(t) ?? 0;
    if (n > bestN) {
      best = t;
      bestN = n;
    }
  }
  const ratio = bestN / seen;
  if (!(unsafe || (counts.size > 1 && ratio < threshold)))
    return { type: best, source: 'inferred', ratio, sampled: seen };
  if (!unsafe)
    diagnostics.push({
      code: 'mixed-types',
      field: name,
      message: `Field "${name}" has mixed values (${Math.round(ratio * 100)}% ${best}); classified as string`,
      count: seen - bestN,
    });
  return {
    type: 'string',
    source: 'inferred',
    ratio: (counts.get('string') ?? 0) / seen,
    sampled: seen,
  };
}

/** Infers one field from its explicit definition or the sample. */
function inferField(
  name: string,
  def: WarPivotGridField | undefined,
  sample: readonly WarPivotGridRecord[],
  options: WarPivotGridInferOptions,
  diagnostics: PivotDiagnostic[],
): PivotInferredField {
  const { counts, seen } = countClasses(sample, name, options);
  if (def?.dataType) {
    const ok = counts.get(def.dataType) ?? 0;
    return {
      type: def.dataType,
      source: 'explicit',
      ratio: seen ? ok / seen : 0,
      sampled: seen,
    };
  }
  if (def?.calculate)
    return { type: 'number', source: 'inferred', ratio: 1, sampled: 0 };
  if (!seen) return { type: 'string', source: 'inferred', ratio: 0, sampled: 0 };
  return inferFromCounts(name, counts, seen, options.threshold ?? 0.9, diagnostics);
}

/** Infers every field of `records` from a sample. Deterministic. */
export function inferSchema(
  records: readonly WarPivotGridRecord[],
  explicit: readonly WarPivotGridField[],
  options: WarPivotGridInferOptions = {},
  diagnostics: PivotDiagnostic[] = [],
): Map<string, PivotInferredField> {
  const out = new Map<string, PivotInferredField>();
  const sample = records.slice(0, options.sampleSize ?? 200);
  const names = new Set<string>();
  for (const r of sample) for (const k of Object.keys(r)) names.add(k);
  for (const f of explicit) names.add(f.name);
  for (const name of [...names].sort()) {
    const def = explicit.find((f) => f.name === name);
    out.set(name, inferField(name, def, sample, options, diagnostics));
  }
  return out;
}
