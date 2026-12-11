/** Performance primitives: lazy mount, memoization, virtualization, abortable loading, budgets (pure). */

/** Lazy popup: nothing is created until first open; destroyOnClose releases it again. */
export class LazyMount<T> {
  mounted = false;
  created = 0;
  private node: T | null = null;
  constructor(
    private readonly create: () => T,
    private readonly destroyOnClose = false,
    private readonly destroy: (node: T) => void = () => undefined,
  ) {}
  open(): T {
    if (!this.node) {
      this.node = this.create();
      this.created++;
      this.mounted = true;
    }
    return this.node;
  }
  close(): void {
    if (this.destroyOnClose && this.node) {
      this.destroy(this.node);
      this.node = null;
      this.mounted = false;
    }
  }
}

export interface PerfSink {
  mark(name: string): void;
  measure(name: string, start: string, end: string): number;
}
/** User Timing marks for open, first paint and ready; local only, never transmitted. */
export function createPerfRecorder(
  label: string,
  sink: PerfSink,
  onMeasure?: (name: string, ms: number) => void,
) {
  const mark = (step: string) => sink.mark(`${label}:${step}`);
  return {
    mark,
    finish(): Record<string, number> {
      const out = {
        firstPaint: sink.measure(
          `${label}:first-paint`,
          `${label}:open`,
          `${label}:first-cell`,
        ),
        interactive: sink.measure(
          `${label}:interactive`,
          `${label}:open`,
          `${label}:ready`,
        ),
      };
      for (const [k, v] of Object.entries(out)) onMeasure?.(k, v);
      return out;
    },
  };
}

/** Memoizes derived cell state by month key so unrelated changes do not recompute 42 cells. */
export function createCellMemo<T>(compute: (monthKey: string) => T) {
  const cache = new Map<string, T>();
  const stats = { hits: 0, misses: 0 };
  return {
    stats,
    get(monthKey: string, version = ''): T {
      const key = `${monthKey}|${version}`;
      if (cache.has(key)) {
        stats.hits++;
        return cache.get(key)!;
      }
      stats.misses++;
      const value = compute(monthKey);
      cache.set(key, value);
      return value;
    },
    clear: () => cache.clear(),
  };
}

export type RenderRegion = 'input' | 'header' | 'grid' | 'footer' | 'toolbar';
/** Which regions must re-render for a state change: month navigation touches only header and grid. */
export function regionsToRender(
  prev: { month: string; value: string | null; open: boolean },
  next: { month: string; value: string | null; open: boolean },
): RenderRegion[] {
  const out: RenderRegion[] = [];
  if (prev.value !== next.value) out.push('input', 'grid', 'footer');
  if (prev.month !== next.month) out.push('header', 'grid');
  if (prev.open !== next.open) out.push('toolbar');
  return [...new Set(out)];
}

/** Position-based keys let day-cell nodes be reused across months. */
export const cellKey = (row: number, col: number): string => `r${row}c${col}`;
export function reuseCount(
  prevKeys: string[],
  nextKeys: string[],
): { reused: number; created: number } {
  const have = new Set(prevKeys);
  const reused = nextKeys.filter((k) => have.has(k)).length;
  return { reused, created: nextKeys.length - reused };
}

/** Virtual window: visible rows plus overscan (years list, scrolling months). */
export function virtualWindow(
  total: number,
  rowHeight: number,
  scrollTop: number,
  viewportHeight: number,
  overscan = 3,
): { start: number; end: number; offset: number; count: number } {
  const first = Math.floor(scrollTop / rowHeight);
  const last = Math.ceil((scrollTop + viewportHeight) / rowHeight);
  const start = Math.max(0, first - overscan);
  const end = Math.min(total, last + overscan);
  return { start, end, offset: start * rowHeight, count: end - start };
}
export function scrollToYear(
  year: number,
  minYear: number,
  rowHeight: number,
  viewportHeight: number,
): number {
  return Math.max(
    0,
    (year - minYear) * rowHeight - (viewportHeight - rowHeight) / 2,
  );
}

/** Range-level disabled evaluation: one call per visible range returns the whole set. */
export function disabledForRange(
  rangeFn: (start: string, end: string) => string[],
  start: string,
  end: string,
): Set<string> {
  return new Set(rangeFn(start, end));
}

/** Loader where a newer navigation aborts the pending request and discards its result. */
export function createAbortableLoader<T>(
  load: (month: string, signal: AbortSignal) => Promise<T>,
) {
  let controller: AbortController | null = null;
  return {
    async navigate(month: string): Promise<{ month: string; data: T } | null> {
      controller?.abort();
      const own = new AbortController();
      controller = own;
      try {
        const data = await load(month, own.signal);
        return own.signal.aborted ? null : { month, data };
      } catch (e) {
        if (own.signal.aborted) return null;
        throw e;
      }
    },
  };
}

/** Prefetch neighbouring months once the current one has loaded. */
export async function prefetchAdjacent(
  month: string,
  distance: number,
  load: (m: string) => Promise<unknown>,
  schedule: (job: () => void) => void = (job) => job(),
): Promise<string[]> {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const names: string[] = [];
  for (let d = 1; d <= distance; d++)
    for (const s of [-d, d]) {
      const idx = y * 12 + (m - 1) + s;
      names.push(
        `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`,
      );
    }
  const done: string[] = [];
  await Promise.all(
    names.map(
      (n) =>
        new Promise<void>((resolve) =>
          schedule(
            () =>
              void load(n).then(() => {
                done.push(n);
                resolve();
              }),
          ),
        ),
    ),
  );
  return done.sort();
}

/** On-demand locale data: loaded once per locale, concurrent requests share one load. */
export function createLocaleLoader<T>(
  loader: (locale: string) => Promise<T>,
  onLoaded?: (locale: string) => void,
) {
  const pending = new Map<string, Promise<T>>();
  return {
    load(locale: string): Promise<T> {
      let p = pending.get(locale);
      if (!p) {
        p = loader(locale).then((d) => {
          onLoaded?.(locale);
          return d;
        });
        pending.set(locale, p);
      }
      return p;
    },
    get loaded(): string[] {
      return [...pending.keys()];
    },
  };
}

/** Dependency audit: the core may depend on nothing heavy; adapters are optional peers. */
export function checkDependencies(
  pkg: { dependencies?: Record<string, string> },
  banned = ['moment', 'dayjs', 'date-fns', 'luxon'],
): string[] {
  return Object.keys(pkg.dependencies ?? {}).filter((d) => banned.includes(d));
}

export interface SizeEntry {
  gzip: number;
  brotli: number;
}
/** Bundle budget check: lists entries over their gzip or brotli budget. */
export function checkBudget(
  sizes: Record<string, SizeEntry>,
  budget: Record<string, SizeEntry>,
): string[] {
  return Object.entries(sizes)
    .filter(
      ([k, s]) =>
        !budget[k] || s.gzip > budget[k].gzip || s.brotli > budget[k].brotli,
    )
    .map(([k]) => k);
}

/** Stylesheet entry points per feature; tokens live in core. */
export function styleEntries(features: string[], unstyled = false): string[] {
  if (unstyled) return [];
  const known = ['core', 'range', 'time', 'scroll'];
  return ['core', ...features.filter((f) => known.includes(f) && f !== 'core')];
}

/** Shared popup: one calendar re-targets to whichever input opens it. */
export function createPopupGroup<T>(
  onRetarget?: (from: T | null, to: T) => void,
) {
  let target: T | null = null;
  let instances = 0;
  return {
    open(owner: T): number {
      if (target !== owner) onRetarget?.(target, owner);
      if (instances === 0) instances = 1;
      target = owner;
      return instances;
    },
    close: () => {
      target = null;
    },
    get target(): T | null {
      return target;
    },
    get popupCount(): number {
      return instances;
    },
  };
}

/** Deferred calendar chunk: input renders first, the calendar loads on first open or focus. */
export function createDeferredCalendar<T>(loader: () => Promise<T>) {
  let promise: Promise<T> | null = null;
  return {
    get loaded(): boolean {
      return promise !== null;
    },
    load: () => (promise ??= loader()),
  };
}

export type PreloadMode = 'idle' | 'visible' | 'none';
/** Preload policy: idle uses the idle scheduler, visible waits for visibility, none never preloads. */
export function schedulePreload(
  mode: PreloadMode,
  preload: () => void,
  deps: { idle?: (cb: () => void) => void; visible?: boolean },
): 'scheduled' | 'now' | 'waiting' | 'skipped' {
  if (mode === 'none') return 'skipped';
  if (mode === 'visible') {
    if (!deps.visible) return 'waiting';
    preload();
    return 'now';
  }
  if (deps.idle) {
    deps.idle(preload);
    return 'scheduled';
  }
  preload();
  return 'now';
}

/** Animation policy: transform/opacity only, disabled by reduced motion or 'none'. */
export function resolveAnimation(
  mode: 'auto' | 'none',
  reducedMotion: boolean,
  duration = 150,
): { enabled: boolean; duration: number; properties: string[] } {
  const enabled = mode === 'auto' && !reducedMotion;
  return {
    enabled,
    duration: enabled ? duration : 0,
    properties: enabled ? ['transform', 'opacity'] : [],
  };
}

/** Collects teardown work (listeners, timers, subscriptions, nodes) and runs it exactly once. */
export class PickerDisposer {
  private tasks: Array<() => void> = [];
  disposed = false;
  add(task: () => void): void {
    this.tasks.push(task);
  }
  get pending(): number {
    return this.tasks.length;
  }
  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const t of this.tasks.splice(0).reverse()) t();
  }
}

/** Mount and destroy in a loop; returns the live-resource count after each round (must stay flat). */
export function leakLoop(
  rounds: number,
  mount: (d: PickerDisposer) => void,
): number[] {
  let live = 0;
  const out: number[] = [];
  for (let i = 0; i < rounds; i++) {
    const d = new PickerDisposer();
    mount({
      add: (t: () => void) => {
        live++;
        d.add(() => {
          live--;
          t();
        });
      },
    } as unknown as PickerDisposer);
    d.destroy();
    out.push(live);
  }
  return out;
}

/** Many-pickers benchmark with injected clock so it is reproducible. */
export function manyPickersBenchmark(
  count: number,
  mount: (i: number) => void,
  now: () => number = () => performance.now(),
) {
  const t0 = now();
  for (let i = 0; i < count; i++) mount(i);
  const mountMs = now() - t0;
  return { count, mountMs, perPickerMs: count ? mountMs / count : 0 };
}

/** Compares a benchmark run to stored baselines with a tolerance; returns regressed scenarios. */
export function compareToBaseline(
  run: Record<string, number>,
  baseline: Record<string, number>,
  tolerance = 0.2,
): string[] {
  return Object.entries(run)
    .filter(
      ([k, v]) =>
        baseline[k] !== undefined && v > baseline[k] * (1 + tolerance),
    )
    .map(([k]) => k);
}
