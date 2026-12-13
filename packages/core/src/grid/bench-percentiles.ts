export type WarGridPercentileMethod = 'nearest-rank' | 'linear';
export interface WarGridSampleSummary {
  readonly count: number;
  readonly p50: number;
  readonly p95: number;
  readonly lowConfidenceP95: boolean;
}

/** Percentile of samples using nearest-rank or linear interpolation. */
export function gridBenchPercentile(
  samples: readonly number[],
  p: number,
  method: WarGridPercentileMethod = 'nearest-rank',
): number {
  if (samples.length === 0) return NaN;
  const s = [...samples].sort((a, b) => a - b);
  if (method === 'nearest-rank')
    return s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)] ?? NaN;
  const pos = (p / 100) * (s.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return (s[lo] ?? 0) + ((s[hi] ?? 0) - (s[lo] ?? 0)) * (pos - lo);
}

/** Summarises measured samples only; warm-up samples are dropped. */
export function summarizeGridBenchSamples(
  samples: readonly number[],
  warmupIterations = 0,
  method: WarGridPercentileMethod = 'nearest-rank',
): WarGridSampleSummary {
  const measured = samples.slice(warmupIterations);
  return {
    count: measured.length,
    p50: gridBenchPercentile(measured, 50, method),
    p95: gridBenchPercentile(measured, 95, method),
    lowConfidenceP95: measured.length < 20,
  };
}
