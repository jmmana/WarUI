import type { Summary } from './types.js';

const round = (value: number): number => Math.round(value * 100) / 100;

/** Median, p95 and a 95 % interval of the median taken from the ordered samples. */
export function getSummary(
  scenario: string,
  samples: readonly number[],
): Summary {
  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;
  const at = (index: number): number =>
    round(sorted[Math.max(0, Math.min(n - 1, index))] ?? 0);
  const half = (1.96 * Math.sqrt(n)) / 2;
  const middle = (at(Math.floor((n - 1) / 2)) + at(Math.ceil((n - 1) / 2))) / 2;
  return {
    scenario,
    samples: n,
    raw: samples.map(round),
    median: round(middle),
    p95: at(Math.ceil(n * 0.95) - 1),
    low: at(Math.floor(n / 2 - half)),
    high: at(Math.ceil(n / 2 + half)),
  };
}

/** Whether the samples spread too much to compare them. */
export function isNoisy(summary: Summary): boolean {
  return summary.median > 0 && summary.p95 > summary.median * 1.5;
}
