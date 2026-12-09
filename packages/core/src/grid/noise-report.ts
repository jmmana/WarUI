import { percentile } from './sample-stats.js';

/** Runs whose coefficient of variation is above this are flagged `noisy`. */
export const defaultNoiseThreshold = 0.1;
/** Fewer samples than this on either side never give a verdict. */
export const minimumSignificanceSamples = 5;

export interface NoiseOptions {
  /** Confidence of the intervals and of the test. Defaults to 0.95. */
  readonly confidenceLevel?: number;
  readonly noiseThreshold?: number;
  /** Bootstrap resamples. Defaults to 2000. */
  readonly resamples?: number;
  /** Seed of the bootstrap, so a report can be reproduced. Defaults to 1. */
  readonly seed?: number;
}

export interface NoiseReport {
  readonly count: number;
  readonly median: number | undefined;
  readonly coefficientOfVariation: number | undefined;
  readonly noisy: boolean;
  /** Percentile bootstrap interval of the median. */
  readonly confidenceInterval: readonly [number, number] | undefined;
}

export interface SignificanceResult {
  readonly baseline: NoiseReport;
  readonly candidate: NoiseReport;
  /** Two-sided Mann-Whitney U test, normal approximation with tie correction. */
  readonly pValue: number | undefined;
  readonly verdict: 'slower' | 'faster' | 'inconclusive';
}

function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ascending = (values: readonly number[]) =>
  [...values].sort((a, b) => a - b);

export function coefficientOfVariation(
  samples: readonly number[],
): number | undefined {
  if (samples.length < 2) return undefined;
  const mean = samples.reduce((sum, v) => sum + v, 0) / samples.length;
  if (mean === 0) return undefined;
  const variance =
    samples.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (samples.length - 1);
  return Math.sqrt(variance) / Math.abs(mean);
}

export function noiseReport(
  samples: readonly number[],
  options: NoiseOptions = {},
): NoiseReport {
  const {
    confidenceLevel = 0.95,
    noiseThreshold = defaultNoiseThreshold,
    resamples = 2000,
    seed = 1,
  } = options;
  const count = samples.length;
  const cv = coefficientOfVariation(samples);
  const median = count
    ? percentile(ascending(samples), 50, 'linear')
    : undefined;
  let confidenceInterval: [number, number] | undefined;
  if (count > 1) {
    const next = random(seed);
    const medians = ascending(
      Array.from({ length: resamples }, () =>
        percentile(
          ascending(
            Array.from(
              { length: count },
              () => samples[Math.floor(next() * count)]!,
            ),
          ),
          50,
          'linear',
        )!,
      ),
    );
    const tail = ((1 - confidenceLevel) / 2) * 100;
    confidenceInterval = [
      percentile(medians, tail, 'linear')!,
      percentile(medians, 100 - tail, 'linear')!,
    ];
  }
  return {
    count,
    median,
    coefficientOfVariation: cv,
    noisy: cv !== undefined && cv > noiseThreshold,
    confidenceInterval,
  };
}

/** Complementary error function (Numerical Recipes, error below 1.2e-7). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t *
                                  (1.48851587 +
                                    t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return x >= 0 ? r : 2 - r;
}

export function mannWhitneyPValue(
  a: readonly number[],
  b: readonly number[],
): number | undefined {
  const n1 = a.length;
  const n2 = b.length;
  if (!n1 || !n2) return undefined;
  const all = [
    ...a.map((value) => ({ value, first: true })),
    ...b.map((value) => ({ value, first: false })),
  ].sort((x, y) => x.value - y.value);
  const n = all.length;
  let rankSum = 0;
  let ties = 0;
  for (let i = 0; i < n;) {
    let j = i;
    while (j < n && all[j]!.value === all[i]!.value) j++;
    const rank = (i + j + 1) / 2;
    for (let k = i; k < j; k++) if (all[k]!.first) rankSum += rank;
    ties += (j - i) ** 3 - (j - i);
    i = j;
  }
  const u = rankSum - (n1 * (n1 + 1)) / 2;
  const variance = ((n1 * n2) / 12) * (n + 1 - ties / (n * (n - 1)));
  if (variance <= 0) return 1;
  const z =
    Math.max(0, Math.abs(u - (n1 * n2) / 2) - 0.5) / Math.sqrt(variance);
  return Math.min(1, erfc(z / Math.SQRT2));
}

/**
 * Compares two runs of durations. A verdict needs enough samples on both sides,
 * intervals that do not overlap and a p value under `1 - confidenceLevel`.
 */
export function significanceTest(
  baseline: readonly number[],
  candidate: readonly number[],
  options: NoiseOptions = {},
): SignificanceResult {
  const before = noiseReport(baseline, options);
  const after = noiseReport(candidate, options);
  const pValue = mannWhitneyPValue(baseline, candidate);
  const a = before.confidenceInterval;
  const b = after.confidenceInterval;
  const apart =
    !!a &&
    !!b &&
    Math.min(before.count, after.count) >= minimumSignificanceSamples &&
    (a[1] < b[0] || b[1] < a[0]) &&
    pValue !== undefined &&
    pValue < 1 - (options.confidenceLevel ?? 0.95);
  return {
    baseline: before,
    candidate: after,
    pValue,
    verdict: !apart ? 'inconclusive' : b[0] > a[1] ? 'slower' : 'faster',
  };
}
