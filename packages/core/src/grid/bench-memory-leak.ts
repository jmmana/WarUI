export type WarGridMemorySource = 'precise' | 'approximate' | 'unavailable';

/** Least-squares slope of values over cycle index. */
export function memoryTrendSlope(values: readonly number[]): number {
  const n = values.length;
  if (n < 2) return 0;
  const mx = (n - 1) / 2;
  const my = values.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  values.forEach((y, x) => {
    num += (x - mx) * (y - my);
    den += (x - mx) ** 2;
  });
  return num / den;
}

/** Leak verdict from retained bytes per cycle; no verdict when memory APIs are unavailable. */
export function leakVerdict(
  retainedPerCycle: readonly number[],
  source: WarGridMemorySource,
  thresholdBytesPerCycle = 1024,
): 'leak' | 'no-leak' | 'no-verdict' {
  if (source === 'unavailable' || retainedPerCycle.length < 3)
    return 'no-verdict';
  return memoryTrendSlope(retainedPerCycle) > thresholdBytesPerCycle
    ? 'leak'
    : 'no-leak';
}
