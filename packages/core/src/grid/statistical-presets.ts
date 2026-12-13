export type WarGridStatPreset =
  | 'aboveAverage'
  | 'belowAverage'
  | 'topQuartile'
  | 'bottomQuartile'
  | 'outliers';

/** Statistical thresholds over a numeric column; the scope decides which rows feed the statistics. */
export function getGridStatThreshold(
  values: readonly number[],
  preset: WarGridStatPreset,
): { min?: number; max?: number } {
  if (!values.length) return {};
  const sorted = [...values].sort((a, b) => a - b);
  const q = (p: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))] ??
    0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.sqrt(
    values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length,
  );
  switch (preset) {
    case 'aboveAverage':
      return { min: mean };
    case 'belowAverage':
      return { max: mean };
    case 'topQuartile':
      return { min: q(0.75) };
    case 'bottomQuartile':
      return { max: q(0.25) };
    case 'outliers':
      return { min: mean + 2 * sd, max: mean - 2 * sd };
  }
}

export function matchGridStatPreset(
  value: number,
  t: { min?: number; max?: number },
  preset: WarGridStatPreset,
): boolean {
  if (preset === 'outliers')
    return value > (t.min ?? Infinity) || value < (t.max ?? -Infinity);
  return (
    (t.min === undefined || value >= t.min) &&
    (t.max === undefined || value <= t.max)
  );
}
