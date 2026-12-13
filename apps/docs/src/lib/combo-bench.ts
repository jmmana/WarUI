import { FilterCache, foldText, filterLabels } from '@warlockcode/warui';

/** Mulberry32: the same seed always gives the same numbers. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function labels(count: number, seed: number): string[] {
  const rand = seeded(seed);
  const syll = ['ba', 'ko', 'li', 'mer', 'ton', 'vi', 'sa', 'ur'];
  return Array.from({ length: count }, () =>
    Array.from(
      { length: 2 + Math.floor(rand() * 3) },
      () => syll[Math.floor(rand() * syll.length)],
    ).join(''),
  );
}

export interface ScenarioDef {
  id: string;
  size: number;
  run(data: string[], rand: () => number): number;
}

const time = (fn: () => void): number => {
  const t = performance.now();
  fn();
  return performance.now() - t;
};

export const BENCH_SCENARIOS: readonly ScenarioDef[] = [
  {
    id: 'open-100k',
    size: 100_000,
    run: (d) => time(() => d.map((l) => foldText(l))),
  },
  {
    id: 'scroll-1M',
    size: 1_000_000,
    run: (d) =>
      time(() => {
        let n = 0;
        for (let i = 0; i < d.length; i += 40) n += d[i]!.length;
        if (n < 0) throw new Error();
      }),
  },
  {
    id: 'type-300k',
    size: 300_000,
    run: (d) => {
      const folded = d.map((l) => foldText(l));
      const cache = new FilterCache();
      return time(() => {
        for (const q of ['b', 'ba', 'bal', 'balo'])
          cache.search(folded, q, 'contains');
      });
    },
  },
  { id: 'bulk-select-300k', size: 300_000, run: (d) => time(() => new Set(d)) },
  {
    id: 'filter-fuzzy-300k',
    size: 300_000,
    run: (d) => time(() => filterLabels(d, 'bko', 'fuzzy')),
  },
  {
    id: 'memory-churn',
    size: 50_000,
    run: (d) =>
      time(() => {
        for (let i = 0; i < 20; i += 1) d.map((l) => l + i);
      }),
  },
];

export interface BenchRow {
  scenario: string;
  size: number;
  seed: number;
  run: number;
  ms: number;
}

export function runBenchmark(
  ids: readonly string[],
  runs: number,
  seed: number,
  sizeScale = 1,
): BenchRow[] {
  const out: BenchRow[] = [];
  for (const def of BENCH_SCENARIOS) {
    if (!ids.includes(def.id)) continue;
    const size = Math.max(1000, Math.round(def.size * sizeScale));
    const data = labels(size, seed);
    for (let run = 1; run <= runs; run += 1)
      out.push({
        scenario: def.id,
        size,
        seed,
        run,
        ms: Math.round(def.run(data, seeded(seed + run)) * 100) / 100,
      });
  }
  return out;
}

export const toJson = (rows: readonly BenchRow[]): string =>
  JSON.stringify(rows, null, 2);
export const toCsv = (rows: readonly BenchRow[]): string =>
  [
    'scenario,size,seed,run,ms',
    ...rows.map((r) => `${r.scenario},${r.size},${r.seed},${r.run},${r.ms}`),
  ].join('\n');

/** Median per scenario. */
export function summarize(rows: readonly BenchRow[]): Record<string, number> {
  const by = new Map<string, number[]>();
  for (const r of rows)
    by.set(r.scenario, [...(by.get(r.scenario) ?? []), r.ms]);
  return Object.fromEntries(
    [...by].map(([k, v]) => [
      k,
      [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]!,
    ]),
  );
}
