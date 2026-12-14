export type GridAbsProductFunc = 'sumAbs' | 'absSum' | 'gross' | 'product';

/** sumAbs/gross = sum of absolute values; absSum = absolute value of the sum; product = multiplication (overflow gives Infinity -> null). */
export function gridAbsProductAggregate(
  values: readonly (number | null | undefined)[],
  fn: GridAbsProductFunc,
): number | null {
  const nums = values.filter((v): v is number => typeof v === 'number');
  if (nums.length === 0) return null;
  if (fn === 'sumAbs' || fn === 'gross')
    return nums.reduce((a, b) => a + Math.abs(b), 0);
  if (fn === 'absSum') return Math.abs(nums.reduce((a, b) => a + b, 0));
  const p = nums.reduce((a, b) => a * b, 1);
  return Number.isFinite(p) ? p : null;
}
