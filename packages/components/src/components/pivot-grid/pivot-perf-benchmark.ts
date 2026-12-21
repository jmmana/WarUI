import { mulberry32 } from '../../base/reliability-kit.js';

// ------------------------------------------------------------- time slicing

/** Runs `step` over `total` items in slices of at most `sliceMs`. */
export async function sliced(
  total: number,
  step: (i: number) => void,
  options: {
    sliceMs: number;
    now?: () => number;
    onProgress?: (p: number) => void;
    isCancelled?: () => boolean;
    yieldFn?: () => Promise<void>;
  },
): Promise<{ done: boolean; slices: number; maxSliceMs: number }> {
  const now = options.now ?? (() => performance.now());
  const yieldFn =
    options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));
  let i = 0;
  let slices = 0;
  let maxSliceMs = 0;
  options.onProgress?.(0);
  while (i < total) {
    if (options.isCancelled?.()) return { done: false, slices, maxSliceMs };
    const start = now();
    slices++;
    while (i < total && now() - start < options.sliceMs) {
      const end = Math.min(total, i + 64);
      for (; i < end; i++) step(i);
    }
    maxSliceMs = Math.max(maxSliceMs, now() - start);
    options.onProgress?.(i / total);
    if (i < total) await yieldFn();
  }
  return { done: true, slices, maxSliceMs };
}


// ---------------------------------------------------------------- benchmarks

/** Seeded random numbers: the same seed gives the same sequence. */
export function seeded(seed: number): () => number {
  return mulberry32(seed);
}


export function benchmarkDataset(
  seed: number,
  rows: number,
): Record<string, unknown>[] {
  const rnd = seeded(seed);
  const regions = ['North', 'South', 'East', 'West'];
  return Array.from({ length: rows }, (_, i) => ({
    id: i,
    region: regions[Math.floor(rnd() * regions.length)],
    product: `p${Math.floor(rnd() * 25)}`,
    year: 2020 + Math.floor(rnd() * 5),
    revenue: Math.round(rnd() * 10000) / 100,
  }));
}


export interface WarPivotGridBenchmarkResult {
  schema: 'warpivot-benchmark/1';
  scenario: string;
  seed: number;
  iterations: number;
  warmup: number;
  samplesMs: number[];
  medianMs: number;
  cv: number;
  flagged: boolean;
  environment: Record<string, unknown>;
}
