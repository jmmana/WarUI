export interface WarGridBenchResult {
  readonly name: string;
  readonly medianMs: number;
  readonly runs: number;
}

/** Runs a benchmark scenario several times and reports the median. */
export function runGridBenchmark(
  name: string,
  fn: () => void,
  runs = 5,
  now: () => number = () => performance.now(),
): WarGridBenchResult {
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t = now();
    fn();
    times.push(now() - t);
  }
  times.sort((a, b) => a - b);
  return { name, medianMs: times[Math.floor(times.length / 2)] ?? 0, runs };
}

/** Compares a result against a baseline with a relative regression threshold. */
export function isGridBenchRegression(
  current: WarGridBenchResult,
  baseline: WarGridBenchResult,
  threshold = 0.2,
): boolean {
  return current.medianMs > baseline.medianMs * (1 + threshold);
}
