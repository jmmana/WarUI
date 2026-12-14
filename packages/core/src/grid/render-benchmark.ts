/** Seeded PRNG (mulberry32) for deterministic scenario data. */
export function gridSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const GRID_BENCH_HARNESS_VERSION = '1.0.0';

export interface GridRenderScenario {
  readonly id: string;
  readonly seed: number;
  readonly rows: number;
  readonly columns: number;
}

export interface GridRenderBenchResult {
  readonly scenarioId: string;
  readonly harnessVersion: string;
  readonly environment: { readonly userAgent: string; readonly cores: number };
  readonly checksum: number;
  readonly rowsGenerated: number;
}

/** Runs a scenario deterministically: the same seed always yields the same checksum. */
export function gridRunRenderBenchmark(
  s: GridRenderScenario,
  env: { userAgent: string; cores: number },
): GridRenderBenchResult {
  const rnd = gridSeededRandom(s.seed);
  let checksum = 0;
  for (let r = 0; r < s.rows; r++)
    for (let c = 0; c < s.columns; c++)
      checksum = (checksum + Math.floor(rnd() * 1000)) % 1_000_000_007;
  return {
    scenarioId: s.id,
    harnessVersion: GRID_BENCH_HARNESS_VERSION,
    environment: env,
    checksum,
    rowsGenerated: s.rows,
  };
}

/** Regression check against a baseline (relative), never absolute promises. */
export function gridBenchRegression(
  baselineMs: number,
  currentMs: number,
  tolerancePct: number,
): { regressed: boolean; deltaPct: number } {
  const deltaPct =
    baselineMs === 0 ? 0 : ((currentMs - baselineMs) / baselineMs) * 100;
  return { regressed: deltaPct > tolerancePct, deltaPct };
}
