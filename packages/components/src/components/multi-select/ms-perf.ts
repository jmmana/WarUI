/** Performance and footprint helpers for WarMultiSelect (pure, no invented numbers). */

/** Runtime dependencies declared by the package (kept in step with package.json). */
export const MULTI_SELECT_RUNTIME_DEPS: readonly string[] = [
  '@floating-ui/dom',
  '@warlockcode/warui-core',
  '@warlockcode/warui-themes',
  'lit',
  '@lit-labs/ssr-client',
  '@lit-labs/ssr',
];

export interface MultiSelectModuleInfo {
  name: string;
  features: readonly string[];
}

/** Optional feature groups, as documented module boundaries. */
export const MULTI_SELECT_MODULES: readonly MultiSelectModuleInfo[] = [
  { name: 'core', features: ['options', 'value', 'chips', 'keyboard'] },
  { name: 'virtual', features: ['virtualScroll', 'itemHeight', 'overscan'] },
  { name: 'async', features: ['dataSource', 'debounce', 'requestLog'] },
  { name: 'group', features: ['groupBy', 'collapsibleGroups'] },
  { name: 'creatable', features: ['allowCreate', 'createOption'] },
];

export type MultiSelectBudgetStatus = 'pass' | 'fail' | 'pending';

/** Compares declared budgets with sizes measured by CI; a missing measurement stays pending. */
export function multiSelectBudgetCheck(
  budgets: Readonly<Record<string, number>>,
  measured: Readonly<Record<string, number>> | undefined,
): {
  module: string;
  budget: number;
  measured?: number;
  status: MultiSelectBudgetStatus;
}[] {
  return Object.entries(budgets).map(([module, budget]) => {
    const size = measured?.[module];
    if (size === undefined)
      return { module, budget, status: 'pending' as const };
    return {
      module,
      budget,
      measured: size,
      status: size <= budget ? ('pass' as const) : ('fail' as const),
    };
  });
}

/** Lazily loads named modules once, with start, done and error callbacks. */
export class MultiSelectModuleLoader {
  private readonly loaded = new Map<string, Promise<unknown>>();
  constructor(
    private readonly loaders: Readonly<Record<string, () => Promise<unknown>>>,
    private readonly on: (
      phase: 'start' | 'loaded' | 'error',
      name: string,
      error?: unknown,
    ) => void = () => {},
  ) {}
  load(name: string): Promise<unknown> {
    const hit = this.loaded.get(name);
    if (hit) return hit;
    const loader = this.loaders[name];
    if (!loader) return Promise.reject(new Error(`unknown module ${name}`));
    this.on('start', name);
    const p = loader().then(
      (m) => {
        this.on('loaded', name);
        return m;
      },
      (e: unknown) => {
        this.loaded.delete(name);
        this.on('error', name, e);
        throw e;
      },
    );
    this.loaded.set(name, p);
    return p;
  }
  isLoaded(name: string): boolean {
    return this.loaded.has(name);
  }
}

export interface MultiSelectAdvisoryInput {
  optionCount: number;
  virtual: boolean;
  hasOptionKey: boolean;
  objectOptions: boolean;
  debounce: number;
  remote: boolean;
  inlineTemplate?: boolean;
}

export interface MultiSelectAdvisory {
  code: string;
  message: string;
}

/** Development advisories for a configuration. */
export function multiSelectAdvisories(
  c: MultiSelectAdvisoryInput,
): MultiSelectAdvisory[] {
  const out: MultiSelectAdvisory[] = [];
  if (c.optionCount > 1000 && !c.virtual)
    out.push({
      code: 'PERF_NO_VIRTUAL',
      message: `${c.optionCount} options render without virtualScroll`,
    });
  if (c.objectOptions && !c.hasOptionKey && c.optionCount > 100)
    out.push({
      code: 'PERF_NO_KEY',
      message:
        'Object options without optionKey lose identity when the data is replaced',
    });
  if (c.remote && c.debounce < 100)
    out.push({
      code: 'PERF_LOW_DEBOUNCE',
      message:
        'A remote source with a debounce under 100ms sends many requests',
    });
  if (c.inlineTemplate)
    out.push({
      code: 'PERF_INLINE_TEMPLATE',
      message: 'A template recreated on every render defeats memoization',
    });
  return out;
}

export interface MultiSelectBenchScenario {
  name: string;
  run: () => void | Promise<void>;
}

export interface MultiSelectBenchResult {
  schema: 1;
  environment: { userAgent: string; cores: number };
  results: {
    name: string;
    iterations: number;
    medianMs: number;
    minMs: number;
    maxMs: number;
  }[];
}

/** Runs each scenario `iterations` times and reports min, median and max in ms. */
export async function multiSelectBenchRun(
  scenarios: readonly MultiSelectBenchScenario[],
  iterations: number,
  clock: () => number = () => performance.now(),
  env: { userAgent: string; cores: number } = {
    userAgent:
      typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent,
    cores: typeof navigator === 'undefined' ? 0 : navigator.hardwareConcurrency,
  },
): Promise<MultiSelectBenchResult> {
  const results: MultiSelectBenchResult['results'] = [];
  for (const s of scenarios) {
    const times: number[] = [];
    for (let i = 0; i < Math.max(1, iterations); i++) {
      const t0 = clock();
      await s.run();
      times.push(clock() - t0);
    }
    times.sort((a, b) => a - b);
    results.push({
      name: s.name,
      iterations: times.length,
      medianMs: times[Math.floor(times.length / 2)] ?? 0,
      minMs: times[0] ?? 0,
      maxMs: times[times.length - 1] ?? 0,
    });
  }
  return { schema: 1, environment: env, results };
}

export interface MultiSelectBenchDelta {
  name: string;
  baselineMs?: number;
  candidateMs?: number;
  changePct?: number;
  status: 'ok' | 'regression' | 'missing';
}

/** Compares two bench results; a scenario slower than thresholdPct regresses, an absent one is missing. */
export function multiSelectBenchCompare(
  baseline: MultiSelectBenchResult,
  candidate: MultiSelectBenchResult,
  thresholdPct: number,
): { deltas: MultiSelectBenchDelta[]; pass: boolean } {
  const cand = new Map(candidate.results.map((r) => [r.name, r]));
  const deltas = baseline.results.map((b): MultiSelectBenchDelta => {
    const c = cand.get(b.name);
    if (!c) return { name: b.name, baselineMs: b.medianMs, status: 'missing' };
    const changePct =
      b.medianMs === 0
        ? 0
        : Math.round(((c.medianMs - b.medianMs) / b.medianMs) * 1000) / 10;
    return {
      name: b.name,
      baselineMs: b.medianMs,
      candidateMs: c.medianMs,
      changePct,
      status: changePct > thresholdPct ? 'regression' : 'ok',
    };
  });
  return { deltas, pass: deltas.every((d) => d.status === 'ok') };
}

/** Creates and drops objects repeatedly, counting how many a WeakRef still holds (needs a gc to be meaningful). */
export function multiSelectLeakProbe(
  cycle: () => object,
  iterations: number,
): { iterations: number; refs: WeakRef<object>[]; alive: () => number } {
  const refs: WeakRef<object>[] = [];
  for (let i = 0; i < iterations; i++) refs.push(new WeakRef(cycle()));
  return {
    iterations,
    refs,
    alive: () => refs.filter((r) => r.deref() !== undefined).length,
  };
}
