/**
 * One copy of the helpers that the reliability, testing and fuzz modules of many components
 * share: seeded random numbers, a manual clock, and window-wide shared observers.
 * Only those modules import it, so it stays out of what a page loads for a plain component.
 */

/** Seeded random numbers (mulberry32): one seed gives one sequence. `nonZero` maps seed 0 to 1. */
export function mulberry32(seed: number, nonZero = false): () => number {
  let a = nonZero ? seed >>> 0 || 1 : seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A repeatable shuffle of `states` for a seed, cut to `size` items. */
export function seededSample<T>(
  states: readonly T[],
  seed: number,
  size = states.length,
): T[] {
  const random = mulberry32(seed);
  const pool = [...states];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, Math.max(0, Math.min(size, pool.length)));
}

/** A clock that only moves when `tick(ms)` is called; timers fire in time order, then in creation order. */
export function createManualClock(start = 0): {
  now: () => number;
  setTimeout: (callback: () => void, delay?: number) => number;
  clearTimeout: (handle: unknown) => void;
  tick: (ms: number) => void;
  readonly pending: number;
} {
  let current = start;
  let next = 1;
  const queue = new Map<number, { at: number; callback: () => void }>();
  return {
    now: () => current,
    setTimeout(callback, delay) {
      const id = next;
      next += 1;
      queue.set(id, {
        at: current + Math.max(0, Number(delay) || 0),
        callback,
      });
      return id;
    },
    clearTimeout(handle) {
      queue.delete(handle as number);
    },
    get pending() {
      return queue.size;
    },
    tick(ms) {
      const target = current + Math.max(0, ms);
      for (;;) {
        let due: [number, { at: number; callback: () => void }] | undefined;
        for (const entry of queue) {
          if (entry[1].at <= target && (!due || entry[1].at < due[1].at))
            due = entry;
        }
        if (!due) break;
        queue.delete(due[0]);
        current = Math.max(current, due[1].at);
        due[1].callback();
      }
      current = target;
    },
  };
}

export interface SharedObserverStats {
  resizeObservers: number;
  resizeTargets: number;
  visibilityObservers: number;
  visibilityTargets: number;
}

type SizeListener = (size: { width: number; height: number }) => void;

/**
 * A resize observer and an intersection observer shared by every instance of one component:
 * each is created on first use and released when its last target leaves.
 */
export function createSharedObservers(): {
  observeSize: (element: Element, listener: SizeListener) => () => void;
  observeVisibility: (
    element: Element,
    listener: (visible: boolean) => void,
  ) => () => void;
  stats: () => SharedObserverStats;
} {
  const sizeListeners = new WeakMap<Element, Set<SizeListener>>();
  let resizeObserver: ResizeObserver | undefined;
  let resizeObservers = 0;
  let resizeTargets = 0;
  const visibleListeners = new WeakMap<
    Element,
    Set<(visible: boolean) => void>
  >();
  let visibilityObserver: IntersectionObserver | undefined;
  let visibilityObservers = 0;
  let visibilityTargets = 0;
  return {
    observeSize(element, listener) {
      const Observer = globalThis.ResizeObserver;
      if (!Observer) return () => undefined;
      if (!resizeObserver) {
        resizeObservers += 1;
        resizeObserver = new Observer((entries) => {
          for (const entry of entries) {
            const box = entry.contentRect;
            for (const each of sizeListeners.get(entry.target) ?? [])
              each({ width: box.width, height: box.height });
          }
        });
      }
      let set = sizeListeners.get(element);
      if (!set) {
        set = new Set();
        sizeListeners.set(element, set);
        resizeObserver.observe(element);
        resizeTargets += 1;
      }
      set.add(listener);
      return () => {
        const current = sizeListeners.get(element);
        if (!current?.delete(listener) || current.size > 0) return;
        sizeListeners.delete(element);
        resizeObserver?.unobserve(element);
        resizeTargets -= 1;
        if (resizeTargets === 0) {
          resizeObserver?.disconnect();
          resizeObserver = undefined;
        }
      };
    },
    observeVisibility(element, listener) {
      const Observer = globalThis.IntersectionObserver;
      if (!Observer) {
        listener(true);
        return () => undefined;
      }
      if (!visibilityObserver) {
        visibilityObservers += 1;
        visibilityObserver = new Observer((entries) => {
          for (const entry of entries) {
            for (const each of visibleListeners.get(entry.target) ?? [])
              each(entry.isIntersecting);
          }
        });
      }
      let set = visibleListeners.get(element);
      if (!set) {
        set = new Set();
        visibleListeners.set(element, set);
        visibilityObserver.observe(element);
        visibilityTargets += 1;
      }
      set.add(listener);
      return () => {
        const current = visibleListeners.get(element);
        if (!current?.delete(listener) || current.size > 0) return;
        visibleListeners.delete(element);
        visibilityObserver?.unobserve(element);
        visibilityTargets -= 1;
        if (visibilityTargets === 0) {
          visibilityObserver?.disconnect();
          visibilityObserver = undefined;
        }
      };
    },
    stats: () => ({
      resizeObservers,
      resizeTargets,
      visibilityObservers,
      visibilityTargets,
    }),
  };
}

export interface FrameReport {
  samples: number;
  last: number;
  p95: number;
  max: number;
  budget: number;
  overBudget: number;
  withinBudget: boolean;
}

/** Records update durations against a frame budget (16 ms by default, one 60 Hz frame). */
export class FrameMeter {
  private readonly durations: number[] = [];
  private over = 0;
  budget: number;

  constructor(budget = 16) {
    this.budget = FrameMeter.validBudget(budget);
  }

  static validBudget(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) && value > 0
      ? Math.min(value, 1000)
      : 16;
  }

  record(duration: number): void {
    if (!Number.isFinite(duration) || duration < 0) return;
    this.durations.push(duration);
    if (this.durations.length > 200) this.durations.shift();
    if (duration > this.budget) this.over += 1;
  }

  reset(): void {
    this.durations.length = 0;
    this.over = 0;
  }

  report(): FrameReport {
    const sorted = [...this.durations].sort((a, b) => a - b);
    const p95 =
      sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] ??
      0;
    return {
      samples: this.durations.length,
      last: this.durations.at(-1) ?? 0,
      p95,
      max: sorted.at(-1) ?? 0,
      budget: this.budget,
      overBudget: this.over,
      withinBudget: p95 <= this.budget,
    };
  }
}

export type FeatureLoadState = 'idle' | 'loading' | 'ready' | 'failed';

/** Loads a rarely used feature once, on first use. Failures can be retried and never throw to the caller. */
export class LazyFeature<T> {
  state: FeatureLoadState = 'idle';
  private pending?: Promise<T | undefined>;

  constructor(
    private readonly loader: () => Promise<T>,
    private readonly onState?: (state: FeatureLoadState) => void,
  ) {}

  private set(state: FeatureLoadState): void {
    this.state = state;
    this.onState?.(state);
  }

  load(): Promise<T | undefined> {
    this.pending ??= (async () => {
      this.set('loading');
      try {
        const value = await this.loader();
        this.set('ready');
        return value;
      } catch {
        this.pending = undefined;
        this.set('failed');
        return undefined;
      }
    })();
    return this.pending;
  }
}

export type DataStateName =
  'loading' | 'empty' | 'invalid' | 'partial' | 'ready';

export interface DataReport {
  state: DataStateName;
  valid: number[];
  invalid: number;
  /** What the person can do next, in plain words. */
  next: string;
}

/** Classifies a list of numbers without ever throwing. Missing, NaN, infinite and negative values are invalid. */
export function classifyData(
  values: unknown,
  { loading = false }: { loading?: boolean } = {},
): DataReport {
  if (loading)
    return {
      state: 'loading',
      valid: [],
      invalid: 0,
      next: 'Wait for the data to load.',
    };
  if (!Array.isArray(values) || values.length === 0)
    return {
      state: 'empty',
      valid: [],
      invalid: 0,
      next: 'Add data or change the filter.',
    };
  const valid = values.filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value) && value >= 0,
  );
  const invalid = values.length - valid.length;
  if (!valid.length)
    return {
      state: 'invalid',
      valid,
      invalid,
      next: 'Correct the values and try again.',
    };
  if (invalid)
    return {
      state: 'partial',
      valid,
      invalid,
      next: 'Review the values marked invalid.',
    };
  return { state: 'ready', valid, invalid: 0, next: 'Nothing to do.' };
}

interface Hub<Observer> {
  observer: Observer;
  targets: Map<Element, Set<(entry: never) => void>>;
}

/**
 * Observers shared by the whole window, one for resize and one for visibility, however many
 * elements use them. Each component asks for its own set, so counts stay per component.
 */
export function createObserverHubs() {
  const resizeHubs = new WeakMap<object, Hub<ResizeObserver>>();

  const visibleHubs = new WeakMap<object, Hub<IntersectionObserver>>();

  let liveObservers = 0;

  /** Count of observers created and still in use, for cost readouts. One per window, never one per element. */
  function sharedObserverCount(): number {
    return liveObservers;
  }

  function subscribe<
    Observer extends {
      observe(target: Element): void;
      unobserve(target: Element): void;
      disconnect(): void;
    },
    Entry,
  >(
    hubs: WeakMap<object, Hub<Observer>>,
    view: object,
    target: Element,
    callback: (entry: Entry) => void,
    create: (
      dispatch: (entries: { target: Element }[]) => void,
    ) => Observer | undefined,
  ): () => void {
    let hub = hubs.get(view);
    if (!hub) {
      const targets = new Map<Element, Set<(entry: never) => void>>();
      const observer = create((entries) => {
        for (const entry of entries) {
          for (const listener of targets.get(entry.target) ?? [])
            listener(entry as never);
        }
      });
      if (!observer) return () => undefined;
      liveObservers += 1;
      hub = { observer, targets };
      hubs.set(view, hub);
    }
    const { observer, targets } = hub;
    let listeners = targets.get(target);
    if (!listeners) {
      listeners = new Set();
      targets.set(target, listeners);
      observer.observe(target);
    }
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
      if (listeners.size) return;
      targets.delete(target);
      observer.unobserve(target);
      if (!targets.size) {
        observer.disconnect();
        hubs.delete(view);
        liveObservers -= 1;
      }
    };
  }

  /** Observe the size of an element through one observer shared by the whole window. Reports only real size changes. */
  function observeResize(
    target: Element,
    callback: (size: { width: number; height: number }) => void,
  ): () => void {
    const view = target.ownerDocument.defaultView;
    if (!view?.ResizeObserver) return () => undefined;
    let last = '';
    return subscribe(
      resizeHubs,
      view,
      target,
      (entry: ResizeObserverEntry) => {
        const { width, height } = entry.contentRect;
        const key = `${width}x${height}`;
        if (key === last) return;
        last = key;
        callback({ width, height });
      },
      (dispatch) => new view.ResizeObserver((entries) => dispatch(entries)),
    );
  }

  /** Calls back once the element first becomes visible, through one observer shared by the window. */
  function observeVisible(
    target: Element,
    callback: () => void,
  ): () => void {
    const view = target.ownerDocument.defaultView;
    if (!view?.IntersectionObserver) {
      callback();
      return () => undefined;
    }
    let stop: () => void = () => undefined;
    let done = false;
    stop = subscribe(
      visibleHubs,
      view,
      target,
      (entry: IntersectionObserverEntry) => {
        if (!entry.isIntersecting || done) return;
        done = true;
        callback();
        queueMicrotask(() => stop());
      },
      (dispatch) => new view.IntersectionObserver((entries) => dispatch(entries)),
    );
    return () => stop();
  }

  return { observeResize, observeVisible, sharedObserverCount };
}

export interface UpdateStats {
  renders: number;
  totalMs: number;
  lastMs: number;
  maxMs: number;
  overBudget: number;
}

/** Runs one render, turning a thrown error into `onFault`, and records how long it took against a budget. */
export function measureUpdate(
  clock: { now(): number },
  stats: UpdateStats,
  budget: number,
  render: () => void,
  onFault: (error: unknown) => void,
): void {
  const start = clock.now();
  try {
    render();
  } catch (error) {
    onFault(error);
  }
  const ms = Math.max(0, clock.now() - start);
  stats.renders += 1;
  stats.totalMs += ms;
  stats.lastMs = ms;
  stats.maxMs = Math.max(stats.maxMs, ms);
  if (ms > budget) stats.overBudget += 1;
}

/** Sets the declared, non-internal properties of `target` from `changes`; others are reported to `warn`. */
export function applyUpdateData(
  target: object,
  properties: Record<string, { state?: boolean }>,
  changes: Readonly<Record<string, unknown>>,
  warn: (message: string) => void,
): void {
  for (const [name, value] of Object.entries(changes)) {
    if (properties[name] && !properties[name].state)
      (target as Record<string, unknown>)[name] = value;
    else warn(`updateData ignored unknown property "${name}".`);
  }
}

/** Every combination of the values of each axis, for visual and state baselines. */
export function stateMatrix(
  axes: Record<string, readonly string[]>,
): Record<string, string>[] {
  return Object.entries(axes).reduce<Record<string, string>[]>(
    (acc, [key, values]) =>
      acc.flatMap((row) => values.map((v) => ({ ...row, [key]: v }))),
    [{}],
  );
}
