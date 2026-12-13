export interface WarGridBenchResultRow {
  readonly iteration: number;
  readonly durationMs: number;
}
export interface WarGridBenchRun {
  readonly scenarioId: string;
  readonly rows: readonly WarGridBenchResultRow[];
  readonly status: 'complete' | 'incomplete';
}

/** Runs N iterations of a scenario, each in a fresh container that is always destroyed. */
export async function runBenchScenario(
  scenarioId: string,
  iterations: number,
  iteration: (container: { id: number }) => Promise<void> | void,
  hooks: {
    aborted?: () => boolean;
    onDestroy?: (c: { id: number }) => void;
    now?: () => number;
  } = {},
): Promise<WarGridBenchRun> {
  const now = hooks.now ?? (() => performance.now());
  const rows: WarGridBenchResultRow[] = [];
  for (let i = 0; i < iterations; i++) {
    if (hooks.aborted?.()) return { scenarioId, rows, status: 'incomplete' };
    const container = { id: i };
    const start = now();
    try {
      await iteration(container);
      rows.push({ iteration: i, durationMs: now() - start });
    } finally {
      hooks.onDestroy?.(container);
    }
  }
  return { scenarioId, rows, status: 'complete' };
}

/** Summary rows exclude incomplete runs. */
export function benchRunsForSummary(
  runs: readonly WarGridBenchRun[],
): WarGridBenchRun[] {
  return runs.filter((r) => r.status === 'complete');
}
