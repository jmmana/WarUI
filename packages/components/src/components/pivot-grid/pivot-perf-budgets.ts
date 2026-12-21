import type { WarPivotGridBenchmarkResult } from './pivot-perf-benchmark.js';

export interface WarPivotGridBudget {
  id: string;
  metric: string;
  limit: number;
  unit: string;
  tolerance: number;
}


export const PERFORMANCE_BUDGETS: readonly WarPivotGridBudget[] = [
  {
    id: 'ttfr',
    metric: 'time to first render, 1M rows, worker mode',
    limit: 1500,
    unit: 'ms',
    tolerance: 0.1,
  },
  {
    id: 'scroll-p95',
    metric: 'scroll frame time p95',
    limit: 16.7,
    unit: 'ms',
    tolerance: 0.1,
  },
  {
    id: 'expand',
    metric: 'expand or collapse one member',
    limit: 100,
    unit: 'ms',
    tolerance: 0.15,
  },
  {
    id: 'sort',
    metric: 'sort by a computed measure',
    limit: 150,
    unit: 'ms',
    tolerance: 0.15,
  },
  {
    id: 'filter',
    metric: 'apply a member filter',
    limit: 300,
    unit: 'ms',
    tolerance: 0.15,
  },
];


export const REFERENCE_PROFILE = {
  cpu: '8 core, 3.0 GHz class laptop',
  ram: '16 GB',
  browser: 'current stable Chromium',
  viewport: '1280 x 800',
  throttling:
    'none for the interaction budgets, 4x CPU slowdown for the mobile profile',
};


export const BUDGET_PROFILES: Record<string, Record<string, number>> = {
  desktop: Object.fromEntries(PERFORMANCE_BUDGETS.map((b) => [b.id, b.limit])),
  mobile: Object.fromEntries(
    PERFORMANCE_BUDGETS.map((b) => [b.id, b.limit * 3]),
  ),
};


export function violates(
  b: WarPivotGridBudget,
  value: number,
  limit = b.limit,
): boolean {
  return value > limit * (1 + b.tolerance);
}


export function summarizeRuns(
  scenario: string,
  seed: number,
  warmup: number,
  samples: number[],
  cvLimit = 0.25,
  environment: Record<string, unknown> = {},
): WarPivotGridBenchmarkResult {
  const sorted = [...samples].sort((a, b) => a - b);
  const mean = samples.reduce((a, b) => a + b, 0) / Math.max(1, samples.length);
  const sd = Math.sqrt(
    samples.reduce((a, b) => a + (b - mean) ** 2, 0) /
      Math.max(1, samples.length),
  );
  const cv = mean === 0 ? 0 : sd / mean;
  return {
    schema: 'warpivot-benchmark/1',
    scenario,
    seed,
    iterations: samples.length,
    warmup,
    samplesMs: samples,
    medianMs: sorted[Math.floor(sorted.length / 2)] ?? 0,
    cv,
    flagged: cv > cvLimit,
    environment,
  };
}


/** Validates a results file; the problems are listed with their paths. */
export function validateBenchmarkResults(input: unknown): {
  ok: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const o = input as Record<string, unknown> | null;
  if (!o || typeof o !== 'object')
    return { ok: false, errors: ['the file must be a JSON object'] };
  if (o['schema'] !== 'warpivot-benchmark/1')
    errors.push('schema: expected "warpivot-benchmark/1"');
  for (const k of ['scenario'])
    if (typeof o[k] !== 'string') errors.push(`${k}: must be a string`);
  for (const k of ['seed', 'iterations', 'medianMs', 'cv'])
    if (typeof o[k] !== 'number') errors.push(`${k}: must be a number`);
  if (!Array.isArray(o['samplesMs']))
    errors.push('samplesMs: must be an array');
  return { ok: errors.length === 0, errors };
}


/** Compares two runs of one scenario; a regression above the threshold is flagged. */
export function compareResults(
  base: WarPivotGridBenchmarkResult,
  next: WarPivotGridBenchmarkResult,
  threshold = 0.1,
): { scenario: string; change: number; regression: boolean } {
  const change =
    base.medianMs === 0 ? 0 : (next.medianMs - base.medianMs) / base.medianMs;
  return { scenario: next.scenario, change, regression: change > threshold };
}
