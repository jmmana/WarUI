import { GridConfigError } from './create-grid.js';

export type PercentileMethod = 'nearest-rank' | 'linear';

/** A sample is a duration in milliseconds or an iteration record. */
export type BenchSample =
  | number
  | {
      readonly durationMs: number;
      readonly status?: 'ok' | 'error';
      readonly warmup?: boolean;
    };

export interface SummarizeOptions {
  readonly percentileMethod?: PercentileMethod;
  /** p95 is low confidence below this many samples. Defaults to 20. */
  readonly lowConfidenceBelow?: number;
}

export interface SampleSummary {
  /** Samples used for every statistic. */
  readonly count: number;
  /** Error iterations excluded from the statistics. */
  readonly errorCount: number;
  /** Warm-up samples excluded from the statistics. */
  readonly warmupExcluded: number;
  readonly method: PercentileMethod;
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly mean: number | undefined;
  /** Sample standard deviation (n - 1). Zero for one sample. */
  readonly stdDev: number | undefined;
  readonly p50: number | undefined;
  readonly p95: number | undefined;
  readonly p95LowConfidence: boolean;
}

export const defaultLowConfidenceBelow = 20;

/** Percentile of an ascending sorted array. p is 0 to 100. */
export function percentile(
  sorted: readonly number[],
  p: number,
  method: PercentileMethod = 'nearest-rank',
): number | undefined {
  const n = sorted.length;
  if (!n) return undefined;
  if (method === 'nearest-rank') {
    const rank = Math.max(1, Math.ceil((p / 100) * n));
    return sorted[Math.min(n, rank) - 1];
  }
  const rank = (p / 100) * (n - 1);
  const lo = Math.floor(rank);
  const hi = Math.min(n - 1, lo + 1);
  const a = sorted[lo] as number;
  const b = sorted[hi] as number;
  return a + (rank - lo) * (b - a);
}

/** Summarises samples. Warm-up and error samples never contribute. */
export function summarize(
  samples: readonly BenchSample[],
  options: SummarizeOptions = {},
): SampleSummary {
  const method = options.percentileMethod ?? 'nearest-rank';
  if (method !== 'nearest-rank' && method !== 'linear')
    throw new GridConfigError(
      'percentileMethod',
      'expected "nearest-rank" or "linear"',
    );
  const threshold = options.lowConfidenceBelow ?? defaultLowConfidenceBelow;
  const values: number[] = [];
  let errorCount = 0;
  let warmupExcluded = 0;
  for (const s of samples) {
    if (typeof s === 'number') {
      values.push(s);
      continue;
    }
    if (s.warmup) {
      warmupExcluded++;
      continue;
    }
    if (s.status === 'error') {
      errorCount++;
      continue;
    }
    values.push(s.durationMs);
  }
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const n = sorted.length;
  const mean = n ? sorted.reduce((a, b) => a + b, 0) / n : undefined;
  const stdDev =
    mean === undefined
      ? undefined
      : n < 2
        ? 0
        : Math.sqrt(sorted.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1));
  return {
    count: n,
    errorCount,
    warmupExcluded,
    method,
    min: sorted[0],
    max: sorted[n - 1],
    mean,
    stdDev,
    p50: percentile(sorted, 50, method),
    p95: percentile(sorted, 95, method),
    p95LowConfidence: n < threshold,
  };
}

export interface CollectedSample {
  readonly index: number;
  readonly durationMs: number;
  readonly status: 'ok' | 'error';
  readonly warmup: boolean;
}

export interface CollectSamplesOptions {
  /** Discarded iterations, 0 to 20. Defaults to 0. */
  readonly warmupIterations?: number;
  /** Measured iterations, at least 1. Defaults to 20. */
  readonly measuredIterations?: number;
  readonly now?: () => number;
}

/** Runs an operation: warm-up samples are flagged, measured ones are not. */
export function collectSamples(
  operation: () => void,
  options: CollectSamplesOptions = {},
): readonly CollectedSample[] {
  const warmup = options.warmupIterations ?? 0;
  const measured = options.measuredIterations ?? 20;
  if (!Number.isSafeInteger(warmup) || warmup < 0 || warmup > 20)
    throw new GridConfigError('warmupIterations', 'expected an integer 0-20');
  if (!Number.isSafeInteger(measured) || measured < 1)
    throw new GridConfigError(
      'measuredIterations',
      'expected a positive integer',
    );
  const now = options.now ?? (() => performance.now());
  const out: CollectedSample[] = [];
  for (let i = 0; i < warmup + measured; i++) {
    const start = now();
    let status: 'ok' | 'error' = 'ok';
    try {
      operation();
    } catch {
      status = 'error';
    }
    out.push({
      index: i,
      durationMs: now() - start,
      status,
      warmup: i < warmup,
    });
  }
  return out;
}
