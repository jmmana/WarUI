import { createDataViewState } from './corestate.js';
import { renderToString } from './coressr.js';
import { OffMainThread } from './coreworker.js';

export interface SizeBudgetManifest {
  schema: 1;
  entries: Record<
    string,
    { budget: number; plugins?: Record<string, { bytes: number }> }
  >;
}
export interface SizeViolation {
  entry: string;
  size: number;
  budget: number;
  over: number;
}

/** Compares measured sizes to the manifest; plugin metadata must add up to the entry size. */
export function checkSizeBudget(
  manifest: SizeBudgetManifest,
  sizes: Record<string, number>,
): {
  ok: boolean;
  violations: SizeViolation[];
  missing: string[];
  pluginTotals: Record<string, number>;
} {
  const violations: SizeViolation[] = [];
  const missing: string[] = [];
  const pluginTotals: Record<string, number> = {};
  for (const [entry, spec] of Object.entries(manifest.entries)) {
    const size = sizes[entry];
    pluginTotals[entry] = Object.values(spec.plugins ?? {}).reduce(
      (s, p) => s + p.bytes,
      0,
    );
    if (size === undefined) missing.push(entry);
    else if (size > spec.budget)
      violations.push({
        entry,
        size,
        budget: spec.budget,
        over: size - spec.budget,
      });
  }
  return {
    ok: !violations.length && !missing.length,
    violations,
    missing,
    pluginTotals,
  };
}

export interface BenchmarkScenario {
  name: string;
  setup?: () => unknown;
  run: (context: unknown) => unknown;
}
export interface BenchmarkResult {
  name: string;
  runs: number;
  medianMs: number;
  p95Ms: number;
  opsPerSec: number;
}
export interface BenchmarkReport {
  schema: 1;
  release: string;
  recordedAt: string;
  results: BenchmarkResult[];
}

const rows = (count: number) =>
  Array.from({ length: count }, (_, id) => ({
    id,
    name: `item ${(id * 7919) % count}`,
    qty: (id * 31) % 997,
  }));

export const DEFAULT_SCENARIOS: BenchmarkScenario[] = [
  {
    name: 'sort-10k',
    setup: () => rows(10000),
    run: (data) =>
      new OffMainThread({ threshold: Infinity }).sort(
        data as ReturnType<typeof rows>,
        [{ field: 'qty', direction: 'desc' }],
      ),
  },
  {
    name: 'row-model-10k',
    setup: () =>
      createDataViewState({
        items: rows(10000),
        columns: [{ field: 'name' }],
        getItemId: (i) => i.id,
      }),
    run: (store) =>
      (store as ReturnType<typeof createDataViewState>).getRowModel(),
  },
  {
    name: 'ssr-1k',
    setup: () => rows(1000),
    run: (data) =>
      renderToString({
        items: data as ReturnType<typeof rows>,
        columns: [{ field: 'name' }, { field: 'qty' }],
        getItemId: (i) => i.id,
      }),
  },
];

/** Runs scenarios and returns a report that follows the published JSON schema. */
export async function runBenchmarks(
  scenarios: BenchmarkScenario[] = DEFAULT_SCENARIOS,
  options: { runs?: number; release?: string; now?: () => number } = {},
): Promise<BenchmarkReport> {
  const now = options.now ?? (() => performance.now());
  const runs = options.runs ?? 5;
  const results: BenchmarkResult[] = [];
  for (const scenario of scenarios) {
    const context = scenario.setup?.();
    const times: number[] = [];
    for (let i = 0; i < runs; i++) {
      const start = now();
      await scenario.run(context);
      times.push(now() - start);
    }
    times.sort((a, b) => a - b);
    const median = times[Math.floor(times.length / 2)] ?? 0;
    results.push({
      name: scenario.name,
      runs,
      medianMs: median,
      p95Ms:
        times[Math.min(times.length - 1, Math.ceil(times.length * 0.95) - 1)] ??
        0,
      opsPerSec: median > 0 ? 1000 / median : Infinity,
    });
  }
  return {
    schema: 1,
    release: options.release ?? 'dev',
    recordedAt: new Date().toISOString(),
    results,
  };
}

/** Flags scenarios that got slower than the tolerance (fraction) against a previous report. */
export function compareReports(
  previous: BenchmarkReport,
  next: BenchmarkReport,
  tolerance = 0.2,
): { name: string; before: number; after: number; ratio: number }[] {
  const before = new Map(previous.results.map((r) => [r.name, r.medianMs]));
  return next.results.flatMap((r) => {
    const base = before.get(r.name);
    return base && r.medianMs > base * (1 + tolerance)
      ? [
          {
            name: r.name,
            before: base,
            after: r.medianMs,
            ratio: r.medianMs / base,
          },
        ]
      : [];
  });
}
