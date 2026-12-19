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
export function getReduceLargeData<T>(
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
  let isPaused = false;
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
      if (isPaused) {
        queued = next;
        return { added: [], removed: [], changed: [] };
      }
      return run(next);
    },
    pause() {
      isPaused = true;
    },
    resume() {
      isPaused = false;
      if (queued) {
        const next = queued;
        queued = undefined;
        run(next);
      }
    },
  };
}

export type Resize = (entry: { width: number; height: number }) => void;

export const shared = new Map<Element, Set<Resize>>();

export let sharedObserver: ResizeObserver | undefined;

/** Observes many elements with one ResizeObserver; returns the remover. */
export function applyShared(el: Element, run: Resize): () => void {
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
export const getSharedObserverCount = (): number => shared.size;

/** Responds to container size: redraws only when the size changes, never while hidden, and picks a detail level. */
export function getWatchContainer(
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
  return applyShared(el, (box) => {
    if (box.width === 0 && box.height === 0) return;
    if (box.width === width && box.height === height) return;
    width = box.width;
    height = box.height;
    redraw({ width, height, detail: box.width < minSize ? 'compact' : 'full' });
  });
}
