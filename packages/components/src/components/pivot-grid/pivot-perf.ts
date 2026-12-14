/** Performance helpers: windows, height index, load queue, columnar data, guards, benchmarks. No DOM access. */

export interface WarPivotGridWindow {
  first: number;
  last: number;
}

/** Cumulative offsets for rows of fixed, measured or callback heights. */
export class HeightIndex {
  readonly measured: Map<string, number>;
  private offsets: number[] = [0];
  constructor(
    public count = 0,
    public estimated = 28,
    private readonly heightOf?: (index: number) => number | undefined,
    private readonly keyOf: (index: number) => string = String,
    measured: Map<string, number> = new Map(),
  ) {
    this.measured = measured;
    this.rebuild();
  }

  setCount(n: number): void {
    this.count = n;
    this.rebuild();
  }

  height(i: number): number {
    return (
      this.heightOf?.(i) ?? this.measured.get(this.keyOf(i)) ?? this.estimated
    );
  }

  /** Returns true when the value is new (the offsets were rebuilt). */
  measure(i: number, h: number): boolean {
    const k = this.keyOf(i);
    if (this.measured.get(k) === h) return false;
    this.measured.set(k, h);
    return true;
  }

  isMeasured(i: number): boolean {
    return this.measured.has(this.keyOf(i));
  }

  reset(): void {
    this.measured.clear();
    this.rebuild();
  }

  rebuild(): void {
    const o = [0];
    for (let i = 0; i < this.count; i++)
      o.push((o[i] as number) + this.height(i));
    this.offsets = o;
  }

  offset(i: number): number {
    return this.offsets[Math.max(0, Math.min(i, this.count))] ?? 0;
  }

  get total(): number {
    return this.offsets[this.count] ?? 0;
  }

  /** Index of the row that holds this scroll offset. */
  at(top: number): number {
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.offset(mid) <= top) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, lo);
  }
}

/** Rows to render for a scroll position, with overscan; `lead` widens the leading side. */
export function windowFor(
  index: HeightIndex,
  scrollTop: number,
  viewport: number,
  buffer: number,
  lead = 0,
  dir: 1 | -1 | 0 = 0,
): WarPivotGridWindow {
  if (index.count === 0) return { first: 0, last: -1 };
  const first = index.at(scrollTop);
  let last = index.at(scrollTop + Math.max(0, viewport - 1));
  last = Math.max(first, last);
  const before = buffer + (dir < 0 ? lead : 0);
  const after = buffer + (dir > 0 ? lead : 0);
  return {
    first: Math.max(0, first - before),
    last: Math.min(index.count - 1, last + after),
  };
}

/** Runs async loads with a cap on concurrency; viewport branches start first. */
export class LoadQueue<T> {
  private active = 0;
  private readonly waiting: {
    key: string;
    priority: number;
    run: (signal: AbortSignal) => Promise<T>;
    ok: (v: T) => void;
    fail: (e: unknown) => void;
    cancelled?: boolean;
  }[] = [];
  private readonly controllers = new Map<string, AbortController>();
  peak = 0;
  constructor(public max = 4) {}

  load(
    key: string,
    run: (signal: AbortSignal) => Promise<T>,
    priority = 0,
  ): Promise<T | undefined> {
    return new Promise((ok, fail) => {
      this.waiting.push({ key, priority, run, ok: ok, fail });
      this.waiting.sort((a, b) => b.priority - a.priority);
      this.pump();
    });
  }

  private pump(): void {
    while (this.active < this.max && this.waiting.length) {
      const job = this.waiting.shift();
      if (!job) return;
      const ac = new AbortController();
      this.controllers.set(job.key, ac);
      this.active++;
      this.peak = Math.max(this.peak, this.active);
      job
        .run(ac.signal)
        .then(
          (v) => (ac.signal.aborted ? job.ok(undefined as T) : job.ok(v)),
          (e) => (ac.signal.aborted ? job.ok(undefined as T) : job.fail(e)),
        )
        .finally(() => {
          this.active--;
          this.controllers.delete(job.key);
          this.pump();
        });
    }
  }

  cancel(key: string): boolean {
    const i = this.waiting.findIndex((w) => w.key === key);
    if (i >= 0) {
      const [w] = this.waiting.splice(i, 1);
      w?.ok(undefined as T);
      return true;
    }
    const c = this.controllers.get(key);
    if (c) {
      c.abort();
      return true;
    }
    return false;
  }

  get running(): number {
    return this.active;
  }
}

// ----------------------------------------------------------------- columnar

export interface WarPivotGridColumnarData {
  rowCount: number;
  columns: Record<string, readonly unknown[]>;
  /** For a dictionary encoded column: codes in `columns`, labels here. */
  dictionaries?: Record<string, readonly unknown[]>;
}

export function toColumnar(records: readonly Record<string, unknown>[]): {
  data: WarPivotGridColumnarData;
  inconsistent: string[];
} {
  const columns: Record<string, unknown[]> = {};
  const types = new Map<string, Set<string>>();
  records.forEach((r, i) => {
    for (const k of Object.keys(r)) {
      const col = (columns[k] ??= new Array<unknown>(records.length).fill(
        null,
      ));
      col[i] = r[k];
      const v = r[k];
      if (v !== null && v !== undefined) {
        const t = v instanceof Date ? 'date' : typeof v;
        (types.get(k) ?? types.set(k, new Set()).get(k))?.add(t);
      }
    }
  });
  return {
    data: { rowCount: records.length, columns },
    inconsistent: [...types].filter(([, t]) => t.size > 1).map(([k]) => k),
  };
}

export function fromColumnar(
  data: WarPivotGridColumnarData,
): Record<string, unknown>[] {
  const keys = Object.keys(data.columns);
  const out: Record<string, unknown>[] = [];
  for (let i = 0; i < data.rowCount; i++) {
    const r: Record<string, unknown> = {};
    for (const k of keys) {
      const raw = data.columns[k]?.[i];
      const dict = data.dictionaries?.[k];
      r[k] = dict && typeof raw === 'number' ? dict[raw] : raw;
    }
    out.push(r);
  }
  return out;
}

/** Transferable buffers of a columnar set (typed arrays only). */
export function transferables(data: WarPivotGridColumnarData): ArrayBuffer[] {
  return Object.values(data.columns)
    .filter((c) => ArrayBuffer.isView(c))
    .map((v) => (v as unknown as ArrayBufferView).buffer as ArrayBuffer);
}

// ------------------------------------------------------------ result guards

export interface WarPivotGridSizeEstimate {
  rowGroups: number;
  columnLeaves: number;
  cells: number;
}

/** Estimates the result from the cardinality of each field. */
export function estimateSize(
  records: readonly Record<string, unknown>[],
  rows: readonly string[],
  columns: readonly string[],
  sample = 5000,
): WarPivotGridSizeEstimate {
  const step = Math.max(1, Math.floor(records.length / sample));
  const seen = new Map<string, Set<unknown>>();
  let n = 0;
  for (let i = 0; i < records.length; i += step) {
    n++;
    const r = records[i] as Record<string, unknown>;
    for (const f of [...rows, ...columns]) {
      const v = r[f];
      (seen.get(f) ?? seen.set(f, new Set()).get(f))?.add(
        v instanceof Date ? v.getTime() : v,
      );
    }
  }
  const card = (f: string) => {
    const c = seen.get(f)?.size ?? 1;
    // the sample can miss values; scale only when the sample is nearly all distinct
    return c >= n * 0.9 ? Math.round((c * records.length) / Math.max(1, n)) : c;
  };
  const prod = (fs: readonly string[]) => fs.reduce((a, f) => a * card(f), 1);
  const rowGroups = rows.length ? Math.min(prod(rows), records.length) : 1;
  const columnLeaves = columns.length
    ? Math.min(prod(columns), records.length)
    : 1;
  return {
    rowGroups,
    columnLeaves,
    cells: Math.min(
      rowGroups * columnLeaves,
      records.length *
        Math.max(1, rows.length + 1) *
        Math.max(1, columns.length + 1),
    ),
  };
}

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

/** Deterministic generator (mulberry32). */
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
