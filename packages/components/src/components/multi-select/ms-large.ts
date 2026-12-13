/** Large-data helpers for WarMultiSelect: selected-set lookup, paging, batching, anchoring (pure). */

/** Constant-time membership over the selected values. */
export class MultiSelectKeySet {
  private readonly set: Set<unknown>;
  constructor(values: readonly unknown[]) {
    this.set = new Set(values);
  }
  has(value: unknown): boolean {
    return this.set.has(value);
  }
  get size(): number {
    return this.set.size;
  }
}

/** True when the last visible row is within `threshold` rows of the loaded end and more exists. */
export function multiSelectLoadMoreNeeded(
  lastVisible: number,
  loaded: number,
  threshold: number,
  hasMore: boolean,
  total?: number,
): boolean {
  if (!hasMore || loaded <= 0) return false;
  if (total !== undefined && loaded >= total) return false;
  return lastVisible >= loaded - 1 - Math.max(0, Math.floor(threshold));
}

export type MultiSelectPageState = 'idle' | 'loading' | 'loaded' | 'evicted';

/** Least-recently-used cache of loaded pages with a visible state per page. */
export class MultiSelectPageCache {
  private readonly order: number[] = [];
  private readonly states = new Map<number, MultiSelectPageState>();
  constructor(
    public capacity: number,
    private readonly onEvict?: (page: number) => void,
  ) {}
  state(page: number): MultiSelectPageState {
    return this.states.get(page) ?? 'idle';
  }
  markLoading(page: number): void {
    this.states.set(page, 'loading');
  }
  /** Records a loaded page as most recent and returns the pages evicted by the capacity. */
  markLoaded(page: number): number[] {
    this.states.set(page, 'loaded');
    const at = this.order.indexOf(page);
    if (at >= 0) this.order.splice(at, 1);
    this.order.push(page);
    const out: number[] = [];
    while (this.order.length > Math.max(1, this.capacity)) {
      const gone = this.order.shift() as number;
      this.states.set(gone, 'evicted');
      this.onEvict?.(gone);
      out.push(gone);
    }
    return out;
  }
  /** Marks a loaded page as recently used without loading it. */
  touch(page: number): void {
    const at = this.order.indexOf(page);
    if (at < 0) return;
    this.order.splice(at, 1);
    this.order.push(page);
  }
  /** One state per page for a page map. */
  map(pages: number): MultiSelectPageState[] {
    return Array.from({ length: pages }, (_, i) => this.state(i));
  }
}

/** Pages a visible index range needs, in ascending order. */
export function multiSelectPagesFor(
  start: number,
  end: number,
  pageSize: number,
): number[] {
  const size = Math.max(1, Math.floor(pageSize));
  const out: number[] = [];
  for (let p = Math.floor(start / size); p <= Math.floor(end / size); p++)
    out.push(p);
  return out;
}

/** Splits keys into batches of at most `size`. */
export function multiSelectBatches<T>(keys: readonly T[], size: number): T[][] {
  const n = Math.max(1, Math.floor(size) || 1);
  const out: T[][] = [];
  for (let i = 0; i < keys.length; i += n) out.push(keys.slice(i, i + n));
  return out;
}

/** True when a query is long enough to hit the server. */
export function multiSelectQueryAllowed(query: string, min: number): boolean {
  return query.trim().length >= Math.max(0, Math.floor(min) || 0);
}

/** Scroll offset that keeps the row with `key` where it was after the rows changed; undefined when gone. */
export function multiSelectAnchorIndex(
  before: readonly unknown[],
  after: readonly unknown[],
  firstVisible: number,
): number | undefined {
  const key = before[firstVisible];
  if (key === undefined) return undefined;
  const at = after.indexOf(key);
  return at < 0 ? undefined : at;
}

/** Filters labels in time slices so the main thread yields between chunks (worker fallback). */
export async function multiSelectFilterChunked(
  labels: readonly string[],
  query: string,
  chunk = 20000,
  yieldFn: () => Promise<void> = () => new Promise((r) => setTimeout(r, 0)),
): Promise<number[]> {
  const q = query.toLowerCase();
  const out: number[] = [];
  for (let i = 0; i < labels.length; i++) {
    if ((labels[i] ?? '').toLowerCase().includes(q)) out.push(i);
    if ((i + 1) % chunk === 0) await yieldFn();
  }
  return out;
}

export interface MultiSelectPerfEntry {
  step: string;
  ms: number;
  budget: number;
  ok: boolean;
}

/** Compares measured step times with budgets for the stress playground. */
export function multiSelectPerfReport(
  steps: readonly { step: string; ms: number }[],
  budgets: Readonly<Record<string, number>>,
): MultiSelectPerfEntry[] {
  return steps.map((s) => {
    const budget = budgets[s.step] ?? Number.POSITIVE_INFINITY;
    return { ...s, budget, ok: s.ms <= budget };
  });
}
