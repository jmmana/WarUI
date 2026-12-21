/** F14: disabled-date evaluation cached per date. */
export function createDisabledCache(isDisabled: (iso: string) => boolean) {
  const cache = new Map<string, boolean>();
  let evaluations = 0;
  return {
    check(iso: string) {
      if (!cache.has(iso)) {
        evaluations++;
        cache.set(iso, isDisabled(iso));
      }
      return cache.get(iso)!;
    },
    get evaluations() {
      return evaluations;
    },
  };
}


/** F15: loads data for the visible window; a newer window aborts the older request. */
export function createWindowLoader<T>(
  fetcher: (key: string, signal: AbortSignal) => Promise<T>,
) {
  let controller: AbortController | undefined;
  return {
    async load(key: string): Promise<T | undefined> {
      controller?.abort();
      const mine = (controller = new AbortController());
      try {
        const v = await fetcher(key, mine.signal);
        return mine.signal.aborted ? undefined : v;
      } catch {
        return undefined;
      }
    },
  };
}


/** F16/F20: one Intl formatter per option set, shared by every instance. */
export function createFormatterPool() {
  const pool = new Map<string, Intl.DateTimeFormat>();
  return {
    get(locale: string, options: Intl.DateTimeFormatOptions = {}) {
      const key = locale + JSON.stringify(options);
      if (!pool.has(key))
        pool.set(key, new Intl.DateTimeFormat(locale, options));
      return pool.get(key)!;
    },
    get size() {
      return pool.size;
    },
  };
}


/** F17: popup content mounts on first open and is kept alive afterwards. */
export function createDeferredMount<T>(create: () => T) {
  let node: T | undefined;
  let creations = 0;
  return {
    open() {
      if (node === undefined) {
        node = create();
        creations++;
      }
      return node;
    },
    get creations() {
      return creations;
    },
    get mounted() {
      return node !== undefined;
    },
  };
}


/** F18: runs queued warm-up tasks only while idle time remains. */
export function handleRangePrewarm(
  tasks: (() => void)[],
  timeRemaining: () => number,
  minMs = 5,
): number {
  let done = 0;
  while (tasks.length && timeRemaining() >= minMs) {
    tasks.shift()!();
    done++;
  }
  return done;
}


/** F19: only compositor properties animate; none do under reduced motion. */
export function getTransitionProps(reducedMotion: boolean): string[] {
  return reducedMotion ? [] : ['transform', 'opacity'];
}


/** F21: named measurements with an injectable clock. */
export function createRangeMetrics(
  now: () => number = () => performance.now(),
) {
  const marks = new Map<string, number>();
  const measures: { name: string; ms: number }[] = [];
  return {
    mark: (name: string) => marks.set(name, now()),
    measure(name: string, from: string) {
      const ms = now() - (marks.get(from) ?? now());
      measures.push({ name, ms });
      return ms;
    },
    measures,
  };
}


/** F22: repeatable benchmark statistics (median is robust to outliers). */
export function measureRangeBenchmark(
  fn: () => void,
  iterations: number,
  now: () => number = () => performance.now(),
) {
  const times: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const t = now();
    fn();
    times.push(now() - t);
  }
  const sorted = [...times].sort((a, b) => a - b);
  return {
    iterations,
    min: sorted[0]!,
    max: sorted.at(-1)!,
    median: sorted[Math.floor(sorted.length / 2)]!,
  };
}


/** F24: dates a lightweight hydration pass must attach handlers to. */
export function getHydrationTargets(html: string): string[] {
  return [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"/g)].map(
    (m) => m[1]!,
  );
}


/** F25: tracks listeners so teardown can prove nothing is left. */
export function createRangeDisposer() {
  const live = new Set<() => void>();
  return {
    add(target: EventTarget, type: string, fn: () => void) {
      target.addEventListener(type, fn);
      const off = () => {
        target.removeEventListener(type, fn);
        live.delete(off);
      };
      live.add(off);
      return off;
    },
    disposeAll() {
      [...live].forEach((off) => off());
    },
    get leaked() {
      return live.size;
    },
  };
}
