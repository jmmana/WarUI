/** Pure performance helpers for WarDataList (area A12): metrics, budgets, caches and harness. */

export interface WarDataListPerfBudget {
  maxRenderMs?: number;
  maxDomNodes?: number;
  minFps?: number;
  maxJankFrames?: number;
}

export interface WarDataListPerfMetrics {
  renderMs: number;
  domNodes: number;
  fps: number;
  jankFrames: number;
  frames: number;
  p95FrameMs: number;
}

export function evaluateBudget(
  metrics: Partial<WarDataListPerfMetrics>,
  budget: WarDataListPerfBudget,
): {
  passed: boolean;
  violations: { metric: string; actual: number; limit: number }[];
} {
  const violations: { metric: string; actual: number; limit: number }[] = [];
  const check = (
    metric: string,
    actual: number | undefined,
    limit: number | undefined,
    above: boolean,
  ) => {
    if (actual === undefined || limit === undefined) return;
    if (above ? actual > limit : actual < limit)
      violations.push({ metric, actual, limit });
  };
  check('renderMs', metrics.renderMs, budget.maxRenderMs, true);
  check('domNodes', metrics.domNodes, budget.maxDomNodes, true);
  check('fps', metrics.fps, budget.minFps, false);
  check('jankFrames', metrics.jankFrames, budget.maxJankFrames, true);
  return { passed: violations.length === 0, violations };
}

export function percentile(values: readonly number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[
    Math.min(
      sorted.length - 1,
      Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
    )
  ]!;
}

/** Collects frame timestamps and reports fps, p95 frame time and dropped (jank) frames. */
export class WarDataListFrameMeter {
  private times: number[] = [];
  constructor(
    private jankMs = 50,
    private capacity = 240,
  ) {}
  tick(now: number): void {
    this.times.push(now);
    if (this.times.length > this.capacity) this.times.shift();
  }
  reset(): void {
    this.times = [];
  }
  report(): Pick<
    WarDataListPerfMetrics,
    'fps' | 'jankFrames' | 'frames' | 'p95FrameMs'
  > {
    const deltas = this.times.slice(1).map((t, i) => t - this.times[i]!);
    const total = deltas.reduce((a, b) => a + b, 0);
    return {
      fps: total > 0 ? Math.round((deltas.length / total) * 1000) : 0,
      jankFrames: deltas.filter((d) => d > this.jankMs).length,
      frames: deltas.length,
      p95FrameMs: percentile(deltas, 95),
    };
  }
}

/** Measured heights by key with an average-based estimate for the rest. */
export class WarDataListHeightCache {
  private heights = new Map<string | number, number>();
  constructor(public estimate = 48) {}
  set(key: string | number, height: number): boolean {
    if (!(height >= 0)) return false;
    const previous = this.heights.get(key);
    if (previous !== undefined && Math.abs(previous - height) < 0.5)
      return false;
    this.heights.set(key, height);
    return true;
  }
  get(key: string | number): number {
    return this.heights.get(key) ?? this.average();
  }
  has(key: string | number): boolean {
    return this.heights.has(key);
  }
  average(): number {
    if (!this.heights.size) return this.estimate;
    let sum = 0;
    for (const h of this.heights.values()) sum += h;
    return sum / this.heights.size;
  }
  invalidate(key?: string | number): void {
    if (key === undefined) this.heights.clear();
    else this.heights.delete(key);
  }
  get size(): number {
    return this.heights.size;
  }
}

export function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  if (keys.length !== Object.keys(right).length) return false;
  return keys.every((key) => Object.is(left[key], right[key]));
}

export type WarDataListDeltaOp<T> =
  | { op: 'upsert'; item: T }
  | { op: 'remove'; key: string | number }
  | { op: 'move'; key: string | number; to: number };

/** Merges operations on the same key so a burst applies once: last write wins, add then remove cancels. */
export function coalesceOps<T>(
  ops: readonly WarDataListDeltaOp<T>[],
  getKey: (item: T) => string | number,
  existing: ReadonlySet<string | number>,
): WarDataListDeltaOp<T>[] {
  const last = new Map<string | number, WarDataListDeltaOp<T>>();
  const order: (string | number)[] = [];
  for (const op of ops) {
    const key = op.op === 'upsert' ? getKey(op.item) : op.key;
    if (!last.has(key)) order.push(key);
    const previous = last.get(key);
    if (op.op === 'remove' && previous?.op === 'upsert' && !existing.has(key)) {
      last.delete(key);
      order.splice(order.indexOf(key), 1);
      continue;
    }
    if (op.op === 'move' && previous?.op === 'upsert') continue;
    last.set(key, op);
  }
  return order.filter((k) => last.has(k)).map((k) => last.get(k)!);
}

/** Applies delta operations producing a new array while reusing untouched items. */
export function applyDelta<T>(
  items: readonly T[],
  ops: readonly WarDataListDeltaOp<T>[],
  getKey: (item: T) => string | number,
): { items: T[]; added: number; updated: number; removed: number } {
  const next = [...items];
  const index = new Map<string | number, number>(
    next.map((item, i) => [getKey(item), i]),
  );
  let added = 0;
  let updated = 0;
  let removed = 0;
  const removals = new Set<string | number>();
  for (const op of ops) {
    if (op.op === 'upsert') {
      const key = getKey(op.item);
      const at = index.get(key);
      if (at === undefined) {
        index.set(key, next.length);
        next.push(op.item);
        added++;
      } else if (!shallowEqual(next[at], op.item)) {
        next[at] = op.item;
        updated++;
      }
    } else if (op.op === 'remove') {
      if (index.has(op.key)) {
        removals.add(op.key);
        removed++;
      }
    } else {
      const at = index.get(op.key);
      if (at !== undefined) {
        const [item] = next.splice(at, 1);
        next.splice(Math.min(op.to, next.length), 0, item!);
        next.forEach((it, i) => index.set(getKey(it), i));
      }
    }
  }
  return {
    items: removals.size
      ? next.filter((it) => !removals.has(getKey(it)))
      : next,
    added,
    updated,
    removed,
  };
}

// ----------------------------------------------------------------- recycling

export class WarDataListPool<T> {
  private free: T[] = [];
  created = 0;
  constructor(
    private make: () => T,
    public maxFree = 50,
    private reset?: (item: T) => void,
  ) {}
  acquire(): T {
    const item = this.free.pop();
    if (item !== undefined) return item;
    this.created++;
    return this.make();
  }
  release(item: T): void {
    this.reset?.(item);
    if (this.free.length < this.maxFree) this.free.push(item);
  }
  get available(): number {
    return this.free.length;
  }
  clear(): void {
    this.free = [];
  }
}

/** Number of rendered rows to keep so the DOM stays within a node budget. */
export function rowsWithinBudget(
  nodeBudget: number,
  nodesPerRow: number,
): number {
  return Math.max(1, Math.floor(nodeBudget / Math.max(1, nodesPerRow)));
}

// ------------------------------------------------------------ scroll / device

export class WarDataListScrollVelocity {
  private lastTop = 0;
  private lastTime = 0;
  velocity = 0;
  sample(top: number, now: number): number {
    const dt = now - this.lastTime;
    if (this.lastTime && dt > 0)
      this.velocity = Math.abs(top - this.lastTop) / dt;
    this.lastTop = top;
    this.lastTime = now;
    return this.velocity;
  }
}

/** True while the user scrolls fast enough that rich content should wait. */
export function shouldDefer(velocityPxPerMs: number, threshold = 2): boolean {
  return velocityPxPerMs >= threshold;
}

export type WarDataListPerfMode = 'full' | 'balanced' | 'lite';

export function choosePerfMode(device: {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
  fps?: number;
}): WarDataListPerfMode {
  if (device.saveData) return 'lite';
  if ((device.deviceMemory ?? 8) <= 2 || (device.hardwareConcurrency ?? 8) <= 2)
    return 'lite';
  if ((device.fps ?? 60) < 30) return 'lite';
  if ((device.deviceMemory ?? 8) <= 4 || (device.fps ?? 60) < 50)
    return 'balanced';
  return 'full';
}

export const PERF_MODE_SETTINGS: Record<
  WarDataListPerfMode,
  { overscan: number; animations: boolean; images: 'eager' | 'lazy' }
> = {
  full: { overscan: 8, animations: true, images: 'lazy' },
  balanced: { overscan: 4, animations: true, images: 'lazy' },
  lite: { overscan: 2, animations: false, images: 'lazy' },
};

/** Whether an element at `top` should load its image given the viewport and a margin. */
export function shouldLoadImage(
  top: number,
  height: number,
  viewportHeight: number,
  margin = 200,
): boolean {
  return top + height >= -margin && top <= viewportHeight + margin;
}

// ----------------------------------------------------------------------- ssr

export function ssrWindow<T>(items: readonly T[], count: number): T[] {
  return items.slice(0, Math.max(0, count));
}

export function hydrationSignature<T>(
  items: readonly T[],
  getKey: (item: T) => string | number,
  count = items.length,
): string {
  return items.slice(0, count).map(getKey).join('|');
}

export function hydrationMismatch(
  server: string,
  client: string,
): { mismatch: boolean; firstDifference: number } {
  if (server === client) return { mismatch: false, firstDifference: -1 };
  const a = server.split('|');
  const b = client.split('|');
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++)
    if (a[i] !== b[i]) return { mismatch: true, firstDifference: i };
  return { mismatch: true, firstDifference: 0 };
}

// ------------------------------------------------------------------- harness

export interface WarDataListBenchResult {
  name: string;
  iterations: number;
  meanMs: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
}

export function benchmark(
  name: string,
  run: () => void,
  options: { iterations?: number; warmup?: number; now?: () => number } = {},
): WarDataListBenchResult {
  const now = options.now ?? (() => performance.now());
  const iterations = options.iterations ?? 20;
  for (let i = 0; i < (options.warmup ?? 2); i++) run();
  const samples: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const start = now();
    run();
    samples.push(now() - start);
  }
  return {
    name,
    iterations,
    meanMs: samples.reduce((a, b) => a + b, 0) / samples.length,
    p50Ms: percentile(samples, 50),
    p95Ms: percentile(samples, 95),
    maxMs: Math.max(...samples),
  };
}

export function compareToBaseline(
  results: readonly WarDataListBenchResult[],
  baseline: Record<string, number>,
  tolerance = 0.2,
): { name: string; regression: boolean; ratio: number }[] {
  return results.map((r) => {
    const base = baseline[r.name];
    const ratio = base ? r.p50Ms / base : 1;
    return { name: r.name, regression: ratio > 1 + tolerance, ratio };
  });
}

/** Runs a pure function in a Worker built from its source, falling back to the main thread. */
export function runInWorker<A, R>(
  fn: (arg: A) => R,
  arg: A,
  options: { signal?: AbortSignal; useWorker?: boolean } = {},
): Promise<R> {
  const direct = () => Promise.resolve().then(() => fn(arg));
  if (options.signal?.aborted)
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  if (
    options.useWorker === false ||
    typeof Worker === 'undefined' ||
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    !URL.createObjectURL
  )
    return direct();
  return new Promise<R>((resolve, reject) => {
    let url = '';
    let worker: Worker | undefined;
    try {
      url = URL.createObjectURL(
        new Blob(
          [
            `self.onmessage=e=>{try{self.postMessage({ok:(${fn.toString()})(e.data)})}catch(x){self.postMessage({err:String(x)})}}`,
          ],
          { type: 'text/javascript' },
        ),
      );
      worker = new Worker(url);
    } catch {
      direct().then(resolve, reject);
      return;
    }
    const finish = () => {
      worker?.terminate();
      URL.revokeObjectURL(url);
    };
    options.signal?.addEventListener('abort', () => {
      finish();
      reject(new DOMException('Aborted', 'AbortError'));
    });
    worker.onmessage = (event: MessageEvent<{ ok?: R; err?: string }>) => {
      finish();
      if (event.data.err) reject(new Error(event.data.err));
      else resolve(event.data.ok as R);
    };
    worker.onerror = () => {
      finish();
      direct().then(resolve, reject);
    };
    worker.postMessage(arg);
  });
}
