/** Reliability helpers for WarCountdown: budgets, recovery, states, fake time, diagnostics. */

/** Coalesces many update requests into one callback per frame. */
export function batch(
  fn: () => void,
  schedule: (cb: () => void) => unknown = (cb) => queueMicrotask(cb),
): () => void {
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    schedule(() => {
      pending = false;
      fn();
    });
  };
}

export const FRAME_BUDGET_MS = 16;

/** Measures a unit of work against the frame budget. */
export function withinBudget(
  work: () => void,
  now: () => number = () => performance.now(),
): { ms: number; ok: boolean } {
  const start = now();
  work();
  const ms = now() - start;
  return { ms, ok: ms <= FRAME_BUDGET_MS };
}

/** Summarises a big list of targets: keeps the first `max` and counts the rest. */
export function summarise<T>(
  items: readonly T[],
  max = 100,
): { shown: T[]; hidden: number; summary: boolean } {
  return {
    shown: items.slice(0, max),
    hidden: Math.max(0, items.length - max),
    summary: items.length > max,
  };
}

/** Reuses elements by key instead of recreating them. */
export function reconcile<T>(
  host: Element,
  keys: readonly string[],
  create: (key: string) => T & Element,
  cache: Map<string, T & Element>,
): number {
  let created = 0;
  for (const k of keys) {
    let el = cache.get(k);
    if (!el) {
      el = create(k);
      cache.set(k, el);
      created += 1;
    }
    host.append(el);
  }
  for (const [k, el] of cache) {
    if (!keys.includes(k)) {
      el.remove();
      cache.delete(k);
    }
  }
  return created;
}

/** Tracks disposers so nothing stays attached after teardown. */
export function disposables(): {
  add(d: () => void): void;
  dispose(): void;
  readonly size: number;
} {
  const list: Array<() => void> = [];
  return {
    add: (d) => void list.push(d),
    dispose() {
      while (list.length) list.pop()!();
    },
    get size() {
      return list.length;
    },
  };
}

/** One shared observer for many instances. */
export function sharedObserver(
  make: (
    cb: (entries: IntersectionObserverEntry[]) => void,
  ) => IntersectionObserver,
): {
  observe(el: Element, cb: (visible: boolean) => void): () => void;
  readonly count: number;
} {
  const callbacks = new Map<Element, (v: boolean) => void>();
  let observer: IntersectionObserver | undefined;
  return {
    observe(el, cb) {
      observer ??= make((entries) => {
        for (const e of entries) callbacks.get(e.target)?.(e.isIntersecting);
      });
      callbacks.set(el, cb);
      observer.observe(el);
      return () => {
        callbacks.delete(el);
        observer?.unobserve(el);
      };
    },
    get count() {
      return callbacks.size;
    },
  };
}

/** Loads a rare feature on demand with a placeholder and a fallback on failure. */
export async function loadFeature<T>(
  loader: () => Promise<T>,
  fallback: T,
  onState: (s: 'loading' | 'ready' | 'failed') => void = () => undefined,
): Promise<T> {
  onState('loading');
  try {
    const value = await loader();
    onState('ready');
    return value;
  } catch {
    onState('failed');
    return fallback;
  }
}

/** Runs work behind a boundary: failures raise an event and `retry` runs it again. */
export function boundary(
  host: EventTarget,
  work: () => void,
): { run(): boolean; retry(): boolean; readonly failed: boolean } {
  let failed = false;
  const run = (): boolean => {
    try {
      work();
      failed = false;
      return true;
    } catch (error) {
      failed = true;
      host.dispatchEvent(new CustomEvent('war-error', { detail: { error } }));
      return false;
    }
  };
  return {
    run,
    retry: run,
    get failed() {
      return failed;
    },
  };
}

export type ValueState = 'empty' | 'loading' | 'invalid' | 'ready';

/** Classifies the input of a countdown into a display state. */
export function valueState(input: unknown, loading = false): ValueState {
  if (loading) return 'loading';
  if (input === undefined || input === null || input === '') return 'empty';
  const ms =
    input instanceof Date
      ? input.getTime()
      : typeof input === 'number'
        ? input
        : // eslint-disable-next-line @typescript-eslint/no-base-to-string
          Date.parse(String(input));
  return Number.isFinite(ms) ? 'ready' : 'invalid';
}

/** Picks how much detail fits a width. */
export function detailForWidth(width: number): 'd:h:m:s' | 'h:m:s' | 'm:s' {
  return width >= 320 ? 'd:h:m:s' : width >= 200 ? 'h:m:s' : 'm:s';
}

/** Stable test selectors for every part. */
export function testSelector(part: string): string {
  return `[part~="${part}"]`;
}

/** Snapshot of the visible state, stable across runs. */
export function snapshot(el: Element): Record<string, string> {
  const root = el.shadowRoot;
  const out: Record<string, string> = {};
  root?.querySelectorAll('[part]').forEach((n) => {
    out[n.getAttribute('part') ?? ''] = (n.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  });
  return out;
}

/** A fake clock for deterministic output. */
export function fakeClock(start = 0): {
  now(): number;
  tick(ms: number): void;
} {
  let t = start;
  return { now: () => t, tick: (ms) => void (t += ms) };
}

/** Local diagnostics: counts only, never leaves the page, off unless enabled. */
export function diagnostics(enabled: boolean): {
  record(name: string): void;
  report(): Record<string, number>;
  readonly enabled: boolean;
} {
  const counts: Record<string, number> = {};
  return {
    enabled,
    record: (n) => {
      if (enabled) counts[n] = (counts[n] ?? 0) + 1;
    },
    report: () => ({ ...counts }),
  };
}

/** Reference states for visual regression. */
export const REFERENCE_STATES = [
  'idle',
  'running',
  'paused',
  'finished',
  'warning',
  'danger',
] as const;
