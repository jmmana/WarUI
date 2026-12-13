/** Performance, loading and teardown helpers for the range picker (DATE-A24). */

/** F01: human size plus a budget verdict for the live badge. */
export function rangeSizeBadge(bytes: number, budget: number): string {
  const kb = (bytes / 1024).toFixed(1);
  return `${kb} KB ${bytes <= budget ? 'within' : 'over'} budget`;
}

/** F02/F23: summed size of the feature modules you import. */
export function rangeBundleCost(
  sizes: Record<string, number>,
  imports: readonly string[],
): { total: number; parts: { name: string; share: number }[] } {
  const total = imports.reduce((s, n) => s + (sizes[n] ?? 0), 0);
  return {
    total,
    parts: imports
      .map((name) => ({ name, share: total ? (sizes[name] ?? 0) / total : 0 }))
      .sort((a, b) => b.share - a.share),
  };
}

/** F23: finds the first history entry that crossed the budget. */
export function firstOverBudget(
  history: { version: string; bytes: number }[],
  budget: number,
): string | undefined {
  return history.find((h) => h.bytes > budget)?.version;
}

/** F03/F05: chunk file for a locale pack or calendar system. */
export const rangePackChunk = (
  kind: 'locale' | 'calendar',
  id: string,
): string => `${kind}-${id.toLowerCase()}.js`;

/** F04: locale loading never blocks; the fallback shows until the pack is ready. */
export function createLocaleState(
  fallback: string,
  load: (locale: string) => Promise<void>,
) {
  let active = fallback;
  let loading = false;
  return {
    async request(locale: string) {
      loading = true;
      try {
        await load(locale);
        active = locale;
      } catch {
        active = fallback;
      } finally {
        loading = false;
      }
    },
    get state() {
      return { active, loading };
    },
  };
}

/** F06/F07: the key a cell render depends on; equal keys skip the render. */
export interface CellState {
  selected?: boolean;
  inRange?: boolean;
  disabled?: boolean;
  focused?: boolean;
  today?: boolean;
  hovered?: boolean;
}
export const cellStateKey = (s: CellState): string =>
  [s.selected, s.inRange, s.disabled, s.focused, s.today, s.hovered]
    .map((v) => (v ? 1 : 0))
    .join('');

export function createCellRenderer(
  render: (date: string, key: string) => string,
  memoize = true,
) {
  const keys = new Map<string, string>();
  const out = new Map<string, string>();
  const counts = new Map<string, number>();
  return {
    update(date: string, state: CellState) {
      const key = cellStateKey(state);
      if (memoize && keys.get(date) === key) return out.get(date)!;
      keys.set(date, key);
      counts.set(date, (counts.get(date) ?? 0) + 1);
      const html = render(date, key);
      out.set(date, html);
      return html;
    },
    renders: (date: string) => counts.get(date) ?? 0,
    total: () => [...counts.values()].reduce((a, b) => a + b, 0),
    reset: () => counts.clear(),
  };
}

/** F07: a renderer honours the contract when equal keys give equal output. */
export function isPureRenderer(
  render: (date: string, key: string) => string,
): boolean {
  return render('2024-03-15', '000000') === render('2024-03-15', '000000');
}

/** F08: only the cells whose preview state changed need an update. */
export function changedPreviewCells(
  dates: readonly string[],
  anchor: string,
  prevHover: string | undefined,
  nextHover: string | undefined,
): string[] {
  const inside = (d: string, h: string | undefined) => {
    if (!h) return false;
    const [lo, hi] = [anchor, h].sort();
    return d >= lo! && d <= hi!;
  };
  return dates.filter((d) => inside(d, prevHover) !== inside(d, nextHover));
}

/** F09: collapses many events into one handler call per frame. */
export function createFrameCoalescer<T>(
  handler: (latest: T) => void,
  schedule: (cb: () => void) => void,
) {
  let pending: { value: T } | undefined;
  return (value: T) => {
    const first = !pending;
    pending = { value };
    if (first)
      schedule(() => {
        const p = pending!;
        pending = undefined;
        handler(p.value);
      });
  };
}

/** F10/F13: month indexes to mount for a scroll position, plus placeholder counts. */
export function visibleMonthWindow(
  scrollTop: number,
  viewport: number,
  itemHeight: number,
  overscan: number,
  total: number,
) {
  const first = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const last = Math.min(
    total - 1,
    Math.ceil((scrollTop + viewport) / itemHeight) + overscan - 1,
  );
  return {
    first,
    last,
    placeholdersBefore: first,
    placeholdersAfter: total - 1 - last,
  };
}

/** F11/F12: offset of a month using measured heights where known, estimates elsewhere. */
export function monthOffset(
  index: number,
  measured: Record<number, number>,
  estimate: number,
): number {
  let y = 0;
  for (let i = 0; i < index; i++) y += measured[i] ?? estimate;
  return y;
}

/** F11: scroll correction when a month above the viewport is measured. */
export const scrollAnchorDelta = (estimate: number, actual: number): number =>
  actual - estimate;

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
export function prewarmRange(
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
export function transitionProps(reducedMotion: boolean): string[] {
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
export function runRangeBenchmark(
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
export function hydrationTargets(html: string): string[] {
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
