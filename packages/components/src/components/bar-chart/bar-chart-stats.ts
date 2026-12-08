/** Pure statistics used by the computed lines and bands. */
export function mean(values: readonly number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / (values.length || 1);
}

export function percentile(
  values: readonly number[],
  p: number,
  interpolation: 'linear' | 'nearest' | 'lower' | 'higher' = 'linear',
): number {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const at = (Math.min(100, Math.max(0, p)) / 100) * (sorted.length - 1);
  const low = sorted[Math.floor(at)]!;
  const high = sorted[Math.ceil(at)]!;
  if (interpolation === 'lower') return low;
  if (interpolation === 'higher') return high;
  if (interpolation === 'nearest') return sorted[Math.round(at)]!;
  return low + (high - low) * (at - Math.floor(at));
}

export function deviation(
  values: readonly number[],
  population = true,
): number {
  const center = mean(values);
  const squares = values.reduce((sum, v) => sum + (v - center) ** 2, 0);
  return Math.sqrt(squares / Math.max(1, values.length - (population ? 0 : 1)));
}
