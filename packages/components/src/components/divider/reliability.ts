/** Performance, reliability and test helpers for WarDivider. Everything runs locally; nothing is ever sent anywhere. */

// ---------------------------------------------------------------- frame budget

export interface WarDividerFrameReport {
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

  report(): WarDividerFrameReport {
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

// ----------------------------------------------------------------- large data

export type WarDividerLimitMethod = 'windowing' | 'sampling' | 'aggregate';

export interface WarDividerAggregate {
  aggregate: true;
  from: number;
  to: number;
  count: number;
}

export interface WarDividerLimited<T> {
  items: (T | WarDividerAggregate)[];
  total: number;
  shown: number;
  hidden: number;
  method: WarDividerLimitMethod;
  /** True when some entries stand for several originals (sampling and aggregation). */
  summarized: boolean;
  /** What the method does to accuracy, in words for the interface. */
  accuracy: string;
}

const accuracyNotes: Record<WarDividerLimitMethod, string> = {
  windowing:
    'Exact: only the entries in the window are shown, none are changed.',
  sampling:
    'Approximate: evenly spaced entries are shown; the first and last are always kept.',
  aggregate:
    'Summarised: each bucket stands for a range of entries and shows their count.',
};

/** Reduces a long list to at most `maxPoints` entries and reports what is hidden. Never mutates its input. */
export function limitItems<T>(
  data: readonly T[] | null | undefined,
  {
    maxPoints = 100,
    method = 'windowing',
    start = 0,
  }: {
    maxPoints?: number;
    method?: WarDividerLimitMethod;
    start?: number;
  } = {},
): WarDividerLimited<T> {
  const list = Array.isArray(data) ? (data as readonly T[]) : [];
  const total = list.length;
  const max = Number.isFinite(maxPoints)
    ? Math.min(Math.max(Math.floor(maxPoints), 1), 100_000)
    : 100;
  const chosen: WarDividerLimitMethod =
    method === 'sampling' || method === 'aggregate' ? method : 'windowing';
  const base = { total, method: chosen, accuracy: accuracyNotes[chosen] };
  if (total <= max) {
    return {
      ...base,
      items: [...list],
      shown: total,
      hidden: 0,
      summarized: false,
    };
  }
  if (chosen === 'windowing') {
    const from = Math.min(
      Math.max(Math.floor(Number.isFinite(start) ? start : 0), 0),
      total - max,
    );
    const items = list.slice(from, from + max);
    return {
      ...base,
      items,
      shown: items.length,
      hidden: total - items.length,
      summarized: false,
    };
  }
  if (chosen === 'sampling') {
    const items: T[] = [];
    for (let at = 0; at < max; at += 1) {
      const index = max === 1 ? 0 : Math.round((at * (total - 1)) / (max - 1));
      items.push(list[index] as T);
    }
    return {
      ...base,
      items,
      shown: items.length,
      hidden: total - items.length,
      summarized: true,
    };
  }
  const size = Math.ceil(total / max);
  const items: WarDividerAggregate[] = [];
  for (let from = 0; from < total; from += size) {
    const to = Math.min(from + size, total) - 1;
    items.push({ aggregate: true, from, to, count: to - from + 1 });
  }
  return {
    ...base,
    items,
    shown: items.length,
    hidden: total - items.length,
    summarized: true,
  };
}

// ----------------------------------------------------------- incremental feed

export interface WarDividerFeedRow {
  id: string;
  label: string;
  tone?: string;
  content?: string;
}

export interface WarDividerFeedStats {
  created: number;
  updated: number;
  removed: number;
  unchanged: number;
}

interface FeedTarget extends HTMLElement {
  label: string;
  tone: string | undefined;
  animateUpdates: boolean;
}

/** Keeps a container of dividers in step with a list of rows, touching only what changed. */
export class DividerFeed {
  private readonly elements = new Map<string, FeedTarget>();
  private readonly texts = new Map<string, string>();
  private queued: readonly WarDividerFeedRow[] | undefined;
  private halted = false;
  animate: boolean;
  private readonly tagName: string;
  readonly totals: WarDividerFeedStats = {
    created: 0,
    updated: 0,
    removed: 0,
    unchanged: 0,
  };

  constructor(
    private readonly container: HTMLElement,
    {
      animate = true,
      tag = 'war-divider',
    }: { animate?: boolean; tag?: string } = {},
  ) {
    this.animate = animate;
    this.tagName = tag;
  }

  get paused(): boolean {
    return this.halted;
  }

  /** Stop applying changes. The latest rows are kept and applied on resume. */
  pause(): void {
    this.halted = true;
  }

  resume(): WarDividerFeedStats {
    this.halted = false;
    const rows = this.queued;
    this.queued = undefined;
    return rows
      ? this.update(rows)
      : { created: 0, updated: 0, removed: 0, unchanged: 0 };
  }

  update(rows: readonly WarDividerFeedRow[]): WarDividerFeedStats {
    const stats: WarDividerFeedStats = {
      created: 0,
      updated: 0,
      removed: 0,
      unchanged: 0,
    };
    if (this.halted) {
      this.queued = rows;
      return stats;
    }
    const seen = new Set<string>();
    let previous: Element | null = null;
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || seen.has(row.id)) continue;
      seen.add(row.id);
      let element = this.elements.get(row.id);
      let changed = false;
      if (!element) {
        element = this.container.ownerDocument.createElement(
          this.tagName,
        ) as FeedTarget;
        this.elements.set(row.id, element);
        stats.created += 1;
        changed = true;
      }
      if (element.label !== row.label) {
        element.label = row.label;
        changed = true;
      }
      if (row.tone !== undefined && element.tone !== row.tone) {
        element.tone = row.tone;
        changed = true;
      }
      if (element.animateUpdates !== this.animate)
        element.animateUpdates = this.animate;
      const text = row.content ?? '';
      if (this.texts.get(row.id) !== text) {
        element.textContent = text;
        this.texts.set(row.id, text);
        changed = true;
      }
      const expected: Element | null = previous
        ? previous.nextElementSibling
        : this.container.firstElementChild;
      if (element.parentElement !== this.container || expected !== element) {
        this.container.insertBefore(element, expected);
      }
      previous = element;
      if (changed && stats.created === 0) stats.updated += 1;
      else if (!changed) stats.unchanged += 1;
    }
    for (const [id, element] of this.elements) {
      if (seen.has(id)) continue;
      element.remove();
      this.elements.delete(id);
      this.texts.delete(id);
      stats.removed += 1;
    }
    for (const key of Object.keys(stats) as (keyof WarDividerFeedStats)[])
      this.totals[key] += stats[key];
    return stats;
  }

  destroy(): void {
    for (const element of this.elements.values()) element.remove();
    this.elements.clear();
    this.texts.clear();
    this.queued = undefined;
  }
}

// ------------------------------------------------------------ shared observers

interface Hub<Observer> {
  observer: Observer;
  targets: Map<Element, Set<(entry: never) => void>>;
}

const resizeHubs = new WeakMap<object, Hub<ResizeObserver>>();
const visibleHubs = new WeakMap<object, Hub<IntersectionObserver>>();
let liveObservers = 0;

/** Count of observers created and still in use, for cost readouts. One per window, never one per element. */
export function sharedObserverCount(): number {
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
export function observeResize(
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
export function observeVisible(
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

// -------------------------------------------------------------- lazy features

export type WarDividerFeatureState = 'idle' | 'loading' | 'ready' | 'failed';

/** Loads a rarely used feature once, on first use. Failures can be retried and never throw to the caller. */
export class LazyFeature<T> {
  state: WarDividerFeatureState = 'idle';
  private pending?: Promise<T | undefined>;

  constructor(
    private readonly loader: () => Promise<T>,
    private readonly onState?: (state: WarDividerFeatureState) => void,
  ) {}

  private set(state: WarDividerFeatureState): void {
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

// ------------------------------------------------------------ data state

export type WarDividerDataState =
  'loading' | 'empty' | 'invalid' | 'partial' | 'ready';

export interface WarDividerDataReport {
  state: WarDividerDataState;
  valid: number[];
  invalid: number;
  /** What the person can do next, in plain words. */
  next: string;
}

/** Classifies a list of numbers without ever throwing. Missing, NaN, infinite and negative values are invalid. */
export function classifyData(
  values: unknown,
  { loading = false }: { loading?: boolean } = {},
): WarDividerDataReport {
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

// ---------------------------------------------------------------- fake time

export interface WarDividerClock {
  now(): number;
  setTimeout(callback: () => void, delay?: number): number;
  clearTimeout(handle: number | undefined): void;
}

export const systemClock: WarDividerClock = {
  now: () => globalThis.performance?.now() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};

export interface WarDividerFakeClock extends WarDividerClock {
  tick(ms: number): void;
  pending(): number;
}

/** A clock that only moves when told to, for repeatable tests of delays. */
export function createFakeClock(start = 0): WarDividerFakeClock {
  let time = start;
  let next = 1;
  const timers = new Map<number, { at: number; callback: () => void }>();
  return {
    now: () => time,
    setTimeout(callback, delay = 0) {
      const id = next++;
      timers.set(id, { at: time + Math.max(0, delay), callback });
      return id;
    },
    clearTimeout(handle) {
      if (handle !== undefined) timers.delete(handle);
    },
    tick(ms) {
      const target = time + Math.max(0, ms);
      for (;;) {
        const due = [...timers.entries()]
          .filter(([, timer]) => timer.at <= target)
          .sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
        if (!due) break;
        timers.delete(due[0]);
        time = due[1].at;
        due[1].callback();
      }
      time = target;
    },
    pending: () => timers.size,
  };
}

// ----------------------------------------------------- reference states, seeds

export interface WarDividerReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, string | boolean | number>>;
}

/** States for screenshot and accessibility checks. */
export const dividerReferenceStates: readonly WarDividerReferenceState[] =
  Object.freeze<WarDividerReferenceState[]>([
    {
      id: 'default',
      description: 'Default line with a label',
      props: { label: 'Section' },
    },
    {
      id: 'vertical',
      description: 'Vertical orientation',
      props: { label: 'Vertical', orientation: 'vertical' },
    },
    {
      id: 'collapsible',
      description: 'Collapsible label',
      props: { label: 'Collapsible', collapsible: true },
    },
    {
      id: 'loading',
      description: 'Loading skeleton',
      props: { label: 'Loading', loading: true },
    },
    {
      id: 'invalid',
      description: 'Invalid data state',
      props: { label: 'Invalid', invalid: true },
    },
    {
      id: 'tone-danger',
      description: 'Danger tone',
      props: { label: 'Danger', tone: 'danger' },
    },
    {
      id: 'compact',
      description: 'Compact density',
      props: { label: 'Compact', density: 'compact' },
    },
    {
      id: 'long-label',
      description: 'Very long label',
      props: {
        label:
          'A very long label that has to wrap or shorten on narrow containers',
      },
    },
  ]);

/** Small deterministic generator, so a failing seed replays the same sequence. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Picks `count` reference states for a seed. The same seed always gives the same list. */
export function seededStates(
  seed: number,
  count = 4,
): WarDividerReferenceState[] {
  const random = seededRandom(seed);
  return Array.from(
    { length: Math.min(Math.max(Math.floor(count), 0), 50) },
    () =>
      dividerReferenceStates[
        Math.floor(random() * dividerReferenceStates.length)
      ] as WarDividerReferenceState,
  );
}

export interface WarDividerDiagnostics {
  enabled: boolean;
  renders: number;
  updateMs: WarDividerFrameReport;
  warnings: string[];
  events: number;
}

/** Plain text summary of the diagnostics; shown only in the local panel. */
export function formatDiagnostics(report: WarDividerDiagnostics): string {
  if (!report.enabled) return 'Diagnostics are off.';
  return [
    `renders: ${report.renders}`,
    `update p95: ${report.updateMs.p95.toFixed(2)} ms (budget ${report.updateMs.budget} ms)`,
    `events: ${report.events}`,
    ...report.warnings.map((warning) => `warning: ${warning}`),
  ].join('\n');
}

// ------------------------------------------------------------ item data state

export interface WarDividerItemReport {
  state: WarDividerDataState;
  valid: number;
  invalid: number;
  next: string;
}

/** Classifies the divider items without ever throwing. Nulls, NaN, negative numbers and entries without a text label are invalid. */
export function classifyItems(
  items: unknown,
  {
    loading = false,
    invalid = false,
  }: { loading?: boolean; invalid?: boolean } = {},
): WarDividerItemReport {
  if (loading)
    return {
      state: 'loading',
      valid: 0,
      invalid: 0,
      next: 'Wait for the data to load.',
    };
  if (invalid)
    return {
      state: 'invalid',
      valid: 0,
      invalid: 0,
      next: 'Correct the values and try again.',
    };
  if (!Array.isArray(items) || items.length === 0)
    return {
      state: 'empty',
      valid: 0,
      invalid: 0,
      next: 'Add data or change the filter.',
    };
  const good = items.filter((item) => {
    if (typeof item === 'string') return true;
    return (
      typeof item === 'object' &&
      item !== null &&
      ['undefined', 'string'].includes(
        typeof (item as { label?: unknown }).label,
      )
    );
  }).length;
  const bad = items.length - good;
  if (!good)
    return {
      state: 'invalid',
      valid: 0,
      invalid: bad,
      next: 'Correct the values and try again.',
    };
  if (bad)
    return {
      state: 'partial',
      valid: good,
      invalid: bad,
      next: 'Review the entries marked invalid.',
    };
  return { state: 'ready', valid: good, invalid: 0, next: 'Nothing to do.' };
}
