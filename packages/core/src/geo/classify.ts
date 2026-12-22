export type WarGeoScale = 'continuous' | 'stepped' | 'categorical';
export type WarGeoClassMethod = 'equal' | 'quantile';

/** The class limits of a stepped scale: `steps + 1` values, without repeats. */
export function getBreaks(
  values: readonly number[],
  steps: number,
  method: WarGeoClassMethod = 'equal',
): number[] {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return [];
  const count = Math.max(1, Math.floor(steps));
  const min = sorted[0]!;
  const max = sorted.at(-1)!;
  const breaks = Array.from({ length: count + 1 }, (_, i) => {
    if (method !== 'quantile') return min + ((max - min) * i) / count;
    const at = ((sorted.length - 1) * i) / count;
    const low = sorted[Math.floor(at)]!;
    return low + (sorted[Math.ceil(at)]! - low) * (at - Math.floor(at));
  });
  const unique = [...new Set(breaks)];
  return unique.length > 1 ? unique : [min, max];
}

/** The class of a value among limits: 0 to `breaks.length - 2`. */
export function getClass(value: number, breaks: readonly number[]): number {
  let i = 0;
  while (i < breaks.length - 2 && value >= breaks[i + 1]!) i++;
  return i;
}
