/** Performance, testing and reliability helpers for WarBackdrop. */

/** Frame budget meter: records how long work takes and flags what goes over. */
export function createRenderBudget(
  budgetMs = 8,
  now: () => number = () => performance.now(),
): {
  measure<T>(run: () => T): T;
  perf(): { last: number; worst: number; over: number; budget: number };
} {
  let last = 0;
  let worst = 0;
  let over = 0;
  return {
    measure(run) {
      const start = now();
      try {
        return run();
      } finally {
        last = now() - start;
        worst = Math.max(worst, last);
        if (last > budgetMs) over += 1;
      }
    },
    perf: () => ({ last, worst, over, budget: budgetMs }),
  };
}

/** Result of reducing a large list. */
export interface BackdropReduced<T> {
  items: T[];
  hidden: number;
  method: string;
}

/** Reduces a large list by stride sampling, windowing or head aggregation; reports what is hidden. */
export function reduceLargeData<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    method?: 'none' | 'sampling' | 'windowing';
    start?: number;
  } = {},
): BackdropReduced<T> {
  const max = Math.max(1, Math.floor(options.maxPoints ?? 1000));
  const method = options.method ?? 'sampling';
  if (method === 'none' || items.length <= max)
    return { items: [...items], hidden: 0, method: 'none' };
  let out: T[];
  if (method === 'windowing') {
    const start = Math.min(Math.max(0, options.start ?? 0), items.length - max);
    out = items.slice(start, start + max);
  } else {
    const stride = items.length / max;
    out = Array.from({ length: max }, (_, i) => items[Math.floor(i * stride)]!);
  }
  return { items: out, hidden: items.length - out.length, method };
}

/** Diff result for incremental updates. */
export interface BackdropDiff {
  added: string[];
  removed: string[];
  changed: string[];
}

/** Applies keyed updates incrementally; paused updates are queued and applied once on resume. */
export function createIncrementalUpdater(apply: (diff: BackdropDiff) => void): {
  update(next: Record<string, string>): BackdropDiff;
  pause(): void;
  resume(): void;
  animate: boolean;
} {
  let current: Record<string, string> = {};
  let paused = false;
  let queued: Record<string, string> | undefined;
  const run = (next: Record<string, string>): BackdropDiff => {
    const diff: BackdropDiff = { added: [], removed: [], changed: [] };
    for (const key of Object.keys(next)) {
      if (!(key in current)) diff.added.push(key);
      else if (current[key] !== next[key]) diff.changed.push(key);
    }
    for (const key of Object.keys(current))
      if (!(key in next)) diff.removed.push(key);
    current = { ...next };
    if (diff.added.length + diff.removed.length + diff.changed.length)
      apply(diff);
    return diff;
  };
  return {
    animate: true,
    update(next) {
      if (paused) {
        queued = next;
        return { added: [], removed: [], changed: [] };
      }
      return run(next);
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
      if (queued) {
        const next = queued;
        queued = undefined;
        run(next);
      }
    },
  };
}

type Resize = (entry: { width: number; height: number }) => void;
const shared = new Map<Element, Set<Resize>>();
let sharedObserver: ResizeObserver | undefined;

/** Observes many elements with one ResizeObserver; returns the remover. */
export function observeShared(el: Element, run: Resize): () => void {
  sharedObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      const set = shared.get(entry.target);
      const box = entry.contentRect;
      if (set)
        for (const fn of set) fn({ width: box.width, height: box.height });
    }
  });
  let set = shared.get(el);
  if (!set) {
    set = new Set();
    shared.set(el, set);
    sharedObserver.observe(el);
  }
  set.add(run);
  return () => {
    set.delete(run);
    if (!set.size) {
      shared.delete(el);
      sharedObserver?.unobserve(el);
    }
    if (!shared.size) {
      sharedObserver?.disconnect();
      sharedObserver = undefined;
    }
  };
}

/** Number of elements watched by the shared observer. */
export const sharedObserverCount = (): number => shared.size;

/** Responds to container size: redraws only when the size changes, never while hidden, and picks a detail level. */
export function watchContainer(
  el: Element,
  redraw: (size: {
    width: number;
    height: number;
    detail: 'full' | 'compact';
  }) => void,
  minSize = 160,
): () => void {
  let width = -1;
  let height = -1;
  return observeShared(el, (box) => {
    if (box.width === 0 && box.height === 0) return;
    if (box.width === width && box.height === height) return;
    width = box.width;
    height = box.height;
    redraw({ width, height, detail: box.width < minSize ? 'compact' : 'full' });
  });
}

/** Loads a rarely used feature on first need; a placeholder is shown meanwhile and a failure falls back. */
export async function loadLazyFeature<T>(
  loader: () => Promise<T>,
  hooks: { placeholder?(): void; fallback?(error: unknown): void } = {},
): Promise<T | undefined> {
  hooks.placeholder?.();
  try {
    return await loader();
  } catch (error) {
    hooks.fallback?.(error);
    return undefined;
  }
}

/** Runs risky code (renderers, adapters, handlers) so the last good result survives an error and retry works. */
export function createErrorBoundary<T>(
  run: () => T,
  report: (error: unknown) => void = () => undefined,
): {
  value(): T | undefined;
  error(): unknown;
  retry(): T | undefined;
  errorState(): boolean;
} {
  let good: T | undefined;
  let failure: unknown;
  const attempt = (): T | undefined => {
    try {
      good = run();
      failure = undefined;
    } catch (error) {
      failure = error;
      report(error);
    }
    return good;
  };
  attempt();
  return {
    value: () => good,
    error: () => failure,
    retry: attempt,
    errorState: () => failure !== undefined,
  };
}

/** Kind of data the backdrop content is in. */
export type BackdropDataState =
  'ready' | 'empty' | 'loading' | 'partial' | 'invalid';

/** Classifies data without ever throwing and returns the next step for the user. */
export function classifyBackdropData(
  input: unknown,
  loading = false,
): { state: BackdropDataState; hint: string } {
  if (loading)
    return { state: 'loading', hint: 'Wait a moment while data loads.' };
  if (input === null || input === undefined)
    return { state: 'empty', hint: 'Add data to see it here.' };
  if (!Array.isArray(input))
    return { state: 'invalid', hint: 'Provide a list of values.' };
  if (input.length === 0)
    return { state: 'empty', hint: 'Add data to see it here.' };
  const bad = input.filter(
    (v) => typeof v !== 'number' || !Number.isFinite(v) || v < 0,
  ).length;
  if (bad === input.length)
    return { state: 'invalid', hint: 'Use non-negative numbers.' };
  if (bad > 0)
    return { state: 'partial', hint: 'Some values were skipped; fix them.' };
  return { state: 'ready', hint: '' };
}

/** A manual clock for tests: timers run only when the clock advances. */
export function createBackdropFakeClock(start = 0): {
  now(): number;
  setTimeout(run: () => void, ms: number): number;
  advance(ms: number): void;
} {
  let time = start;
  let id = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  return {
    now: () => time,
    setTimeout(run, ms) {
      id += 1;
      timers.set(id, { at: time + ms, run });
      return id;
    },
    advance(ms) {
      const end = time + ms;
      for (;;) {
        const next = [...timers.entries()]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        timers.delete(next[0]);
        time = next[1].at;
        next[1].run();
      }
      time = end;
    },
  };
}

/** Formats a number with a fixed locale so output is the same everywhere. */
export const formatFixed = (value: number, fixedLocale = 'en-US'): string =>
  new Intl.NumberFormat(fixedLocale, { maximumFractionDigits: 2 }).format(
    value,
  );

/** Named reference states for screenshot and accessibility checks. */
export const BACKDROP_REFERENCE_STATES: readonly {
  name: string;
  attributes: Record<string, string | boolean>;
}[] = [
  { name: 'hidden', attributes: {} },
  { name: 'open', attributes: { open: true } },
  { name: 'modal', attributes: { open: true, modal: true } },
  { name: 'loading', attributes: { open: true, loading: true } },
  { name: 'blur', attributes: { open: true, 'blur-radius': '8' } },
  { name: 'failed', attributes: { open: true, failed: true } },
];

/** Local diagnostics: timings and warnings kept in memory only, off unless enabled and never in production. */
export function createDiagnostics(
  enabled: boolean,
  production = false,
): {
  active: boolean;
  timing(label: string, ms: number): void;
  warn(message: string): void;
  report(): { timings: [string, number][]; warnings: string[] };
  seed: number;
  replay(seed: number): () => number;
} {
  const active = enabled && !production;
  const timings: [string, number][] = [];
  const warnings: string[] = [];
  return {
    active,
    seed: 1,
    timing(label, ms) {
      if (active) timings.push([label, ms]);
    },
    warn(message) {
      if (active) warnings.push(message);
    },
    report: () => ({ timings: [...timings], warnings: [...warnings] }),
    replay(seed) {
      let s = seed >>> 0 || 1;
      return () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 4294967296;
      };
    },
  };
}
