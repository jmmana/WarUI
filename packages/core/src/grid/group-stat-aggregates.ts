export type GridStatAggFunc =
  'median' | 'q1' | 'q3' | 'stdev' | 'stdevp' | 'var' | 'varp';

function gridQuantile(sorted: readonly number[], p: number): number {
  const pos = (sorted.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return (
    (sorted[lo] ?? 0) + ((sorted[hi] ?? 0) - (sorted[lo] ?? 0)) * (pos - lo)
  );
}

/** Statistical aggregates; nulls are ignored; quartiles use linear interpolation (inclusive method). */
export function gridStatAggregate(
  values: readonly (number | null | undefined)[],
  fn: GridStatAggFunc,
): number | null {
  const nums = values.filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v),
  );
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  if (fn === 'median') return gridQuantile(sorted, 0.5);
  if (fn === 'q1') return gridQuantile(sorted, 0.25);
  if (fn === 'q3') return gridQuantile(sorted, 0.75);
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  const ss = nums.reduce((a, b) => a + (b - mean) ** 2, 0);
  const sample = fn === 'var' || fn === 'stdev';
  if (sample && nums.length < 2) return null;
  const variance = ss / (sample ? nums.length - 1 : nums.length);
  return fn === 'var' || fn === 'varp' ? variance : Math.sqrt(variance);
}
