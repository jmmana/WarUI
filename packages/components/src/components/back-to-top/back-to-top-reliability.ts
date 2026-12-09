/**
 * Performance, testing and reliability helpers for `war-back-to-top`.
 * Everything here is strictly local: nothing is sent anywhere and no network
 * calls are made.
 */

/** A clock the button reads time and schedules timers from; swap it to make tests deterministic. */
export interface WarBackToTopClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** The real clock. Reads globals at call time so fake-timer libraries keep working. */
export const systemBackToTopClock: WarBackToTopClock = {
  now: () => globalThis.performance?.now?.() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/**
 * A manual clock for deterministic tests and demos. Time only advances when
 * `tick(ms)` is called, so delay, tooltip timing and render timings produce
 * identical results on every machine.
 */
export function createBackToTopFakeClock(start = 0): WarBackToTopClock & {
  tick(ms: number): void;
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

/** Default frame budget in milliseconds: one 60 Hz frame. A ceiling, not a target. */
export const DEFAULT_BACK_TO_TOP_RENDER_BUDGET_MS = 16;

/** Maximum number of entries kept in the local event and warning rings. */
export const BACK_TO_TOP_EVENT_LOG_LIMIT = 50;

/** Methods that summarise counts or section sets above `maxPoints`. */
export const BACK_TO_TOP_SAMPLING_METHODS = [
  'cap',
  'compact',
  'round',
  'window',
] as const;
export type WarBackToTopSampling = (typeof BACK_TO_TOP_SAMPLING_METHODS)[number];

/** Modes for container resize observation. */
export const BACK_TO_TOP_RESIZE_MODES = ['none', 'observe', 'adapt'] as const;
export type WarBackToTopResizeMode = (typeof BACK_TO_TOP_RESIZE_MODES)[number];

/** Health / data states a back-to-top control can report. */
export type WarBackToTopHealth =
  | 'ready'
  | 'empty'
  | 'loading'
  | 'partial'
  | 'invalid'
  | 'error';

/** Render timing metrics reported by `button.perf`. */
export interface WarBackToTopPerf {
  renders: number;
  lastMs: number;
  maxMs: number;
  averageMs: number;
  budgetMs: number;
  overBudget: number;
  layoutReads: number;
}

/** Fault information captured by the error boundary. */
export interface WarBackToTopErrorState {
  source: string;
  message: string;
  count: number;
}

/** Detail payload of `war-back-to-top-error`. */
export interface WarBackToTopErrorDetail {
  source: string;
  message: string;
  error: unknown;
  recoverable: boolean;
}

/** One entry in `button.eventLog`. */
export interface WarBackToTopLogEntry {
  type: string;
  detail: unknown;
  at: number;
}

/** State of a lazily loaded feature registered on the button. */
export type WarBackToTopFeatureState = 'idle' | 'loading' | 'ready' | 'failed';

/** Metadata of a lazily loaded feature. */
export interface WarBackToTopFeature {
  name: string;
  state: WarBackToTopFeatureState;
  loads: number;
}

/** Complete plain-object snapshot returned by `button.getState()`. */
export interface WarBackToTopSnapshot {
  health: WarBackToTopHealth;
  shown: boolean;
  reason: string;
  label: string;
  position: string;
  mode: string;
  size: string;
  scrollDirection: string;
  badge: number;
  progress: boolean;
  ratio: number;
  disabled: boolean;
  loading: boolean;
  invalid: boolean;
  partial: boolean;
  paused: boolean;
  animated: boolean;
  tooltipOpen: boolean;
  confirming: boolean;
  summarised: boolean;
  compact: boolean;
  partsReady: boolean;
  connected: boolean;
  locale: string;
  direction: 'ltr' | 'rtl';
  error: WarBackToTopErrorState | undefined;
  features: WarBackToTopFeature[];
  perf: WarBackToTopPerf;
}

/** Output of `button.diagnostics()`. Local only; never transmitted anywhere. */
export interface WarBackToTopDiagnostics {
  perf: WarBackToTopPerf;
  events: readonly WarBackToTopLogEntry[];
  warnings: readonly string[];
  state: WarBackToTopSnapshot;
  localOnly: true;
  enabled: boolean;
}

/** Result of summarising a count above `maxPoints`. */
export interface WarBackToTopCountSummary {
  summarised: boolean;
  text: string;
  exact: string;
  hidden: number;
  method: WarBackToTopSampling;
}

/** Result of windowing or sampling a large array of sections/markers. */
export interface WarBackToTopWindowResult<T> {
  visible: readonly T[];
  total: number;
  hidden: number;
  offset: number;
  summarised: boolean;
  method: 'window' | 'sample';
  summaryText: string;
}

const numberFormatCache = new Map<string, Intl.NumberFormat>();

/** Returns a shared `Intl.NumberFormat`; invalid locales fall back to the runtime default. */
export function sharedBackToTopNumberFormat(
  locale: string | undefined,
): Intl.NumberFormat {
  const key = locale ?? '';
  let cached = numberFormatCache.get(key);
  if (!cached) {
    try {
      cached = new Intl.NumberFormat(locale || undefined);
    } catch {
      cached = new Intl.NumberFormat();
    }
    numberFormatCache.set(key, cached);
  }
  return cached;
}

/**
 * Summarises a very large count above `maxPoints`:
 * - `cap`: `${maxPoints}+` (exact lower bound).
 * - `compact`: `≈1.2M` (truncated to one decimal, never rounded up).
 * - `round`: `≈1,200,000` (rounded to two significant digits).
 * - `window`: `1–${maxPoints} / ${n}` (explicit visible window of total).
 * Counts at or below `maxPoints` (or when `maxPoints <= 0`) are returned exact.
 */
export function summariseBackToTopCount(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarBackToTopCountSummary {
  const method = (BACK_TO_TOP_SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? '',
  )
    ? (options.sampling as WarBackToTopSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, hidden: 0, method };
  const hidden = Math.max(0, n - limit);
  const formatter = sharedBackToTopNumberFormat(options.locale);
  if (method === 'cap') {
    return {
      summarised: true,
      text: `${formatter.format(limit)}+`,
      exact,
      hidden,
      method,
    };
  }
  if (method === 'compact') {
    const units = ['', 'k', 'M', 'B', 'T'];
    const tier = Math.min(Math.floor(Math.log10(n) / 3), units.length - 1);
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return {
      summarised: true,
      text: `≈${scaled}${units[tier]}`,
      exact,
      hidden,
      method,
    };
  }
  if (method === 'window') {
    return {
      summarised: true,
      text: `1–${formatter.format(limit)} / ${formatter.format(n)}`,
      exact,
      hidden,
      method,
    };
  }
  const digits = Math.floor(Math.log10(n)) + 1;
  const step = 10 ** Math.max(0, digits - 2);
  return {
    summarised: true,
    text: `≈${formatter.format(Math.round(n / step) * step)}`,
    exact,
    hidden,
    method,
  };
}

/**
 * Windows or uniformly samples a large section/marker dataset so rendering
 * stays bounded while always reporting the exact count of hidden items.
 */
export function windowBackToTopSections<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    offset?: number;
    method?: 'window' | 'sample';
  } = {},
): WarBackToTopWindowResult<T> {
  const total = items.length;
  const method = options.method === 'sample' ? 'sample' : 'window';
  const limit = Math.trunc(Number(options.maxPoints));
  if (!(limit > 0) || total <= limit) {
    return {
      visible: items,
      total,
      hidden: 0,
      offset: 0,
      summarised: false,
      method,
      summaryText:
        total === 0 ? 'No sections' : `Showing all ${total} sections`,
    };
  }
  if (method === 'sample') {
    const sampled: T[] = [];
    const stride = (total - 1) / Math.max(1, limit - 1);
    for (let i = 0; i < limit; i += 1) {
      const idx = Math.min(total - 1, Math.round(i * stride));
      sampled.push(items[idx]!);
    }
    const hidden = total - sampled.length;
    return {
      visible: sampled,
      total,
      hidden,
      offset: 0,
      summarised: true,
      method,
      summaryText: `Sampled ${sampled.length} of ${total} sections (${hidden} hidden)`,
    };
  }
  const maxOffset = Math.max(0, total - limit);
  const offset = Math.min(
    maxOffset,
    Math.max(0, Math.trunc(Number(options.offset) || 0)),
  );
  const visible = items.slice(offset, offset + limit);
  const hidden = total - visible.length;
  return {
    visible,
    total,
    hidden,
    offset,
    summarised: true,
    method,
    summaryText: `Showing ${offset + 1}–${offset + visible.length} of ${total} sections (${hidden} hidden)`,
  };
}

/**
 * True when a raw numeric value cannot be used as a non-negative integer
 * (`NaN`, `Infinity`, negative numbers, non-numeric strings or objects).
 * `null`, `undefined` and empty strings represent absent values, not invalid ones.
 */
export function isInvalidBackToTopValue(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number')
    return !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+\s*$/.test(raw);
  return true;
}

/** Fixed-capacity ring buffer for recent events and warnings. */
export class BackToTopRingLog<T> {
  private items: T[] = [];
  constructor(private readonly capacity: number) {}
  push(item: T): void {
    this.items.push(item);
    if (this.items.length > this.capacity)
      this.items.splice(0, this.items.length - this.capacity);
  }
  clear(): void {
    this.items = [];
  }
  get entries(): readonly T[] {
    return [...this.items];
  }
}

type SizeListener = (size: { width: number; height: number }) => void;

const sizeListeners = new WeakMap<Element, Set<SizeListener>>();
let sharedResizeObserver: ResizeObserver | undefined;
let resizeObservers = 0;
let resizeTargets = 0;

const visibilityListeners = new WeakMap<
  Element,
  Set<(visible: boolean) => void>
>();
let sharedVisibilityObserver: IntersectionObserver | undefined;
let visibilityObservers = 0;
let visibilityTargets = 0;

/**
 * Observes container size through a single shared `ResizeObserver` across all
 * `war-back-to-top` instances. Disconnects automatically when the last target leaves.
 */
export function observeBackToTopSize(
  element: Element,
  listener: SizeListener,
): () => void {
  const Observer = globalThis.ResizeObserver;
  if (!Observer) return () => undefined;
  if (!sharedResizeObserver) {
    resizeObservers += 1;
    sharedResizeObserver = new Observer((entries) => {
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
    sharedResizeObserver.observe(element);
    resizeTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = sizeListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    sizeListeners.delete(element);
    sharedResizeObserver?.unobserve(element);
    resizeTargets -= 1;
    if (resizeTargets === 0) {
      sharedResizeObserver?.disconnect();
      sharedResizeObserver = undefined;
    }
  };
}

/**
 * Observes visibility through a single shared `IntersectionObserver` across
 * all `war-back-to-top` instances. Falls back to immediately visible when unavailable.
 */
export function observeBackToTopVisibility(
  element: Element,
  listener: (visible: boolean) => void,
): () => void {
  const Observer = globalThis.IntersectionObserver;
  if (!Observer) {
    listener(true);
    return () => undefined;
  }
  if (!sharedVisibilityObserver) {
    visibilityObservers += 1;
    sharedVisibilityObserver = new Observer((entries) => {
      for (const entry of entries) {
        for (const each of visibilityListeners.get(entry.target) ?? [])
          each(entry.isIntersecting);
      }
    });
  }
  let set = visibilityListeners.get(element);
  if (!set) {
    set = new Set();
    visibilityListeners.set(element, set);
    sharedVisibilityObserver.observe(element);
    visibilityTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = visibilityListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    visibilityListeners.delete(element);
    sharedVisibilityObserver?.unobserve(element);
    visibilityTargets -= 1;
    if (visibilityTargets === 0) {
      sharedVisibilityObserver?.disconnect();
      sharedVisibilityObserver = undefined;
    }
  };
}

/** Statistics for the shared resize and visibility observers. */
export function sharedBackToTopObserverStats(): {
  resizeObservers: number;
  resizeTargets: number;
  visibilityObservers: number;
  visibilityTargets: number;
} {
  return {
    resizeObservers,
    resizeTargets,
    visibilityObservers,
    visibilityTargets,
  };
}

/** Stable `data-testid` identifiers exposed on `war-back-to-top` parts when test hooks are enabled. */
export const WAR_BACK_TO_TOP_TEST_IDS = {
  base: 'war-back-to-top-base',
  content: 'war-back-to-top-content',
  icon: 'war-back-to-top-icon',
  label: 'war-back-to-top-label',
  percent: 'war-back-to-top-percent',
  ring: 'war-back-to-top-ring',
  badge: 'war-back-to-top-badge',
  spinner: 'war-back-to-top-spinner',
  tooltip: 'war-back-to-top-tooltip',
  sectionControls: 'war-back-to-top-section-controls',
  previousSection: 'war-back-to-top-previous-section',
  nextSection: 'war-back-to-top-next-section',
  confirmation: 'war-back-to-top-confirmation',
  confirm: 'war-back-to-top-confirm',
  cancel: 'war-back-to-top-cancel',
  empty: 'war-back-to-top-empty',
  status: 'war-back-to-top-status',
  retry: 'war-back-to-top-retry',
  stateMessage: 'war-back-to-top-state-message',
  featurePlaceholder: 'war-back-to-top-feature-placeholder',
} as const;

export type WarBackToTopTestPart = keyof typeof WAR_BACK_TO_TOP_TEST_IDS;

/**
 * Global switch for `war-back-to-top` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warBackToTopTestHooks.enabled = false` in
 * production builds to strip test attributes and stop event buffering.
 */
export const warBackToTopTestHooks = {
  enabled: true,
  testId(part: WarBackToTopTestPart): string | undefined {
    return this.enabled ? WAR_BACK_TO_TOP_TEST_IDS[part] : undefined;
  },
};

/** Documented engine differences relevant to deterministic cross-environment testing. */
export const BACK_TO_TOP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createBackToTopFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers and smooth scroll interpolation varies by engine; injected clocks and reduced-motion mode keep timings repeatable.',
];

/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarBackToTopReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}

/** Reference states covering every visual and semantic state of `war-back-to-top`. */
export const WAR_BACK_TO_TOP_REFERENCE_STATES: readonly WarBackToTopReferenceState[] = [
  { id: 'default', description: 'Default floating button', props: { visible: true, mode: 'inline' } },
  {
    id: 'with-label',
    description: 'Button with visible label',
    props: { visible: true, mode: 'inline', showLabel: true, label: 'Back to top' },
  },
  {
    id: 'with-progress',
    description: 'Button with scroll progress ring',
    props: { visible: true, mode: 'inline', progress: true },
  },
  {
    id: 'with-percent',
    description: 'Button showing scroll percentage',
    props: { visible: true, mode: 'inline', showPercent: true },
  },
  {
    id: 'with-badge',
    description: 'Button with new-item badge',
    props: { visible: true, mode: 'inline', badge: 12 },
  },
  {
    id: 'summarised-badge',
    description: 'Large badge count summarised by maxPoints',
    props: {
      visible: true,
      mode: 'inline',
      badge: 1_500_000,
      maxPoints: 999,
      sampling: 'compact',
    },
  },
  {
    id: 'scroll-down',
    description: 'Mirrored scroll-to-bottom direction',
    props: { visible: true, mode: 'inline', scrollDirection: 'down' },
  },
  {
    id: 'loading',
    description: 'Loading data state',
    props: { visible: true, mode: 'inline', loading: true },
  },
  {
    id: 'empty',
    description: 'Empty state with custom message',
    props: { visible: true, mode: 'inline', emptyMessage: 'Nothing to scroll' },
  },
  {
    id: 'partial',
    description: 'Partial data state',
    props: { visible: true, mode: 'inline', partial: true },
  },
  {
    id: 'invalid',
    description: 'Invalid value state with guidance',
    props: { visible: true, mode: 'inline', invalid: true, invalidMessage: 'Check scroll target' },
  },
  {
    id: 'disabled',
    description: 'Disabled button',
    props: { visible: true, mode: 'inline', disabled: true },
  },
  {
    id: 'dark-theme',
    description: 'Dark theme appearance',
    props: { visible: true, mode: 'inline', theme: 'dark', showLabel: true },
  },
  {
    id: 'high-contrast',
    description: 'High-contrast theme appearance',
    props: { visible: true, mode: 'inline', theme: 'high-contrast', showLabel: true },
  },
];

/**
 * Produces a deterministic permutation of `WAR_BACK_TO_TOP_REFERENCE_STATES`
 * from a numeric seed so failing visual/fuzz runs can be replayed identically.
 */
export function seededBackToTopReferenceStates(
  seed: number,
  size = WAR_BACK_TO_TOP_REFERENCE_STATES.length,
): WarBackToTopReferenceState[] {
  let a = seed >>> 0;
  const random = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pool = [...WAR_BACK_TO_TOP_REFERENCE_STATES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, Math.max(0, Math.min(size, pool.length)));
}
