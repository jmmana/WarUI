export interface GridBenchScenario {
  readonly name: string;
  readonly rawMs: number;
  readonly adapterMs: number;
}

export interface GridBenchBudget {
  readonly adapter: string;
  readonly maxOverheadPercent: number;
}

export interface GridBenchResult {
  readonly schemaVersion: 1;
  readonly adapter: string;
  readonly methodology: {
    readonly device: string;
    readonly browser: string;
    readonly runs: number;
    readonly percentile: number;
  };
  readonly scenarios: readonly {
    name: string;
    overheadPercent: number;
    withinBudget: boolean;
  }[];
}

export const gridBenchMethodology = {
  device: 'reference laptop, 8 cores',
  browser: 'Chromium stable',
  runs: 20,
  percentile: 95,
} as const;

export function gridOverheadPercent(rawMs: number, adapterMs: number): number {
  return rawMs === 0
    ? 0
    : Math.round(((adapterMs - rawMs) / rawMs) * 1000) / 10;
}

/** Results JSON with per-scenario budget verdicts; CI fails on any regression. */
export function gridBuildBenchResult(
  adapter: string,
  scenarios: readonly GridBenchScenario[],
  budget: GridBenchBudget,
): GridBenchResult {
  return {
    schemaVersion: 1,
    adapter,
    methodology: gridBenchMethodology,
    scenarios: scenarios.map((s) => {
      const overheadPercent = gridOverheadPercent(s.rawMs, s.adapterMs);
      return {
        name: s.name,
        overheadPercent,
        withinBudget: overheadPercent <= budget.maxOverheadPercent,
      };
    }),
  };
}

export function gridBenchExitCode(result: GridBenchResult): number {
  return result.scenarios.every((s) => s.withinBudget) ? 0 : 1;
}
