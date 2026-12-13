/** Rows to mount for a fixed row height. */
export function transferWindow(
  count: number,
  rowHeight: number,
  overscan: number,
  scrollTop: number,
  viewport: number,
): { start: number; end: number; before: number; after: number } {
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    count,
    Math.ceil((scrollTop + viewport) / rowHeight) + overscan,
  );
  return {
    start,
    end,
    before: start * rowHeight,
    after: Math.max(0, count - end) * rowHeight,
  };
}

/** Rows to mount when heights vary: measured where known, estimated elsewhere. */
export function transferDynamicWindow(
  heights: readonly number[],
  overscan: number,
  scrollTop: number,
  viewport: number,
): {
  start: number;
  end: number;
  before: number;
  after: number;
  total: number;
} {
  let acc = 0;
  let first = 0;
  let last = heights.length;
  let found = false;
  const offsets: number[] = [];
  for (let i = 0; i < heights.length; i++) {
    offsets.push(acc);
    const h = heights[i] ?? 0;
    if (!found && acc + h > scrollTop) {
      first = i;
      found = true;
    }
    if (found && acc >= scrollTop + viewport && last === heights.length)
      last = i;
    acc += h;
  }
  const start = Math.max(0, first - overscan);
  const end = Math.min(heights.length, last + overscan);
  return {
    start,
    end,
    before: offsets[start] ?? 0,
    after: acc - (offsets[end] ?? acc),
    total: acc,
  };
}

/** A small map that evicts its oldest or least recently used entry past a limit. */
export class TransferCache<V> {
  readonly #map = new Map<unknown, V>();
  constructor(
    public limit: number,
    public policy: 'lru' | 'fifo' = 'lru',
    private readonly onEvict?: (key: unknown, value: V) => void,
  ) {}
  get size(): number {
    return this.#map.size;
  }
  has(key: unknown): boolean {
    return this.#map.has(key);
  }
  get(key: unknown): V | undefined {
    const v = this.#map.get(key);
    if (v !== undefined && this.policy === 'lru') {
      this.#map.delete(key);
      this.#map.set(key, v);
    }
    return v;
  }
  set(key: unknown, value: V): void {
    this.#map.delete(key);
    this.#map.set(key, value);
    while (this.#map.size > Math.max(1, this.limit)) {
      const [oldest, v] = this.#map.entries().next().value as [unknown, V];
      this.#map.delete(oldest);
      this.onEvict?.(oldest, v);
    }
  }
  clear(): void {
    this.#map.clear();
  }
  keys(): unknown[] {
    return [...this.#map.keys()];
  }
}

export interface TransferBudget {
  id: string;
  metric: string;
  threshold: number;
  unit: 'ms';
  datasetSize: number;
  hardware: string;
  method: string;
  tolerance: number;
}

/** The documented performance budgets (p95, reference laptop, one pane). */
export const transferPerfBudgets: readonly TransferBudget[] = [
  {
    id: 'render-100k',
    metric: 'initial render',
    threshold: 150,
    unit: 'ms',
    datasetSize: 100_000,
    hardware: 'Apple M1, 16 GB, Chromium',
    method: 'performance.now around first update, median of 20 runs',
    tolerance: 0.2,
  },
  {
    id: 'filter-100k',
    metric: 'filter keystroke',
    threshold: 50,
    unit: 'ms',
    datasetSize: 100_000,
    hardware: 'Apple M1, 16 GB, Chromium',
    method: 'time from input to filtered list, p95 of 50 keystrokes',
    tolerance: 0.2,
  },
  {
    id: 'select-range-100k',
    metric: 'shift range select',
    threshold: 30,
    unit: 'ms',
    datasetSize: 100_000,
    hardware: 'Apple M1, 16 GB, Chromium',
    method: 'time to compute and commit the range, p95 of 20 runs',
    tolerance: 0.2,
  },
];

/** Times a function over several runs and returns the p95 in milliseconds. */
export function transferBenchmark(run: () => void, runs = 20): number {
  const samples: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t = performance.now();
    run();
    samples.push(performance.now() - t);
  }
  samples.sort((a, b) => a - b);
  return (
    samples[
      Math.min(samples.length - 1, Math.ceil(samples.length * 0.95) - 1)
    ] ?? 0
  );
}

/** True when a measured p95 stays within a budget plus its tolerance. */
export function transferWithinBudget(
  budget: TransferBudget,
  measured: number,
): boolean {
  return measured <= budget.threshold * (1 + budget.tolerance);
}
