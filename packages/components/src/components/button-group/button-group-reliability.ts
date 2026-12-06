/**
 * Performance, testing and reliability helpers for `war-button-group`.
 * Everything here is strictly local: nothing is sent anywhere and no network
 * calls are made.
 */

/** A clock the button group reads time and schedules timers from; swap it to make tests deterministic. */
export interface WarButtonGroupClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** The real clock. Reads globals at call time so fake-timer libraries keep working. */
export const systemButtonGroupClock: WarButtonGroupClock = {
  now: () => globalThis.performance?.now?.() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/**
 * A manual clock for deterministic tests and demos. Time only advances when
 * `tick(ms)` is called, so tooltip delays, undo windows, repeat timers,
 * feedback timeouts and render timings produce identical results on every machine.
 */
export function createButtonGroupFakeClock(start = 0): WarButtonGroupClock & {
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
export const DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS = 16;

/** Maximum number of entries kept in the local event and warning rings. */
export const BUTTON_GROUP_EVENT_LOG_LIMIT = 50;

/** Methods that summarise large button sets or counts above `maxPoints`. */
export const BUTTON_GROUP_SAMPLING_METHODS = [
  'window',
  'sample',
  'cap',
  'compact',
] as const;
export type WarButtonGroupSampling =
  (typeof BUTTON_GROUP_SAMPLING_METHODS)[number];

/** Modes for container resize observation. */
export const BUTTON_GROUP_RESIZE_MODES = ['none', 'observe', 'adapt'] as const;
export type WarButtonGroupResizeMode =
  (typeof BUTTON_GROUP_RESIZE_MODES)[number];

/** Health / data states a button group can report. */
export type WarButtonGroupHealth =
  | 'ready'
  | 'empty'
  | 'loading'
  | 'partial'
  | 'invalid'
  | 'error';

/** Render timing metrics reported by `group.perf`. */
export interface WarButtonGroupPerf {
  renders: number;
  lastMs: number;
  maxMs: number;
  averageMs: number;
  budgetMs: number;
  overBudget: number;
  layoutReads: number;
}

/** Fault information captured by the button group error boundary. */
export interface WarButtonGroupErrorState {
  source: string;
  message: string;
  count: number;
}

/** Detail payload of `war-button-group-error`. */
export interface WarButtonGroupErrorDetail {
  source: string;
  message: string;
  error: unknown;
  recoverable: boolean;
}

/** One entry in `group.eventLog`. */
export interface WarButtonGroupLogEntry {
  type: string;
  detail: unknown;
  at: number;
}

/** State of a lazily loaded feature registered on a button group. */
export type WarButtonGroupFeatureState = 'idle' | 'loading' | 'ready' | 'failed';

/** Metadata of a lazily loaded feature. */
export interface WarButtonGroupFeature {
  name: string;
  state: WarButtonGroupFeatureState;
  loads: number;
}

/** Complete plain-object snapshot returned by `group.getState()`. */
export interface WarButtonGroupSnapshot {
  health: WarButtonGroupHealth;
  label: string;
  mode: string;
  orientation: string;
  buttonCount: number;
  visibleCount: number;
  selectedValues: readonly unknown[];
  disabled: boolean;
  readOnly: boolean;
  loading: boolean;
  invalid: boolean;
  partial: boolean;
  paused: boolean;
  summarised: boolean;
  compact: boolean;
  partsReady: boolean;
  connected: boolean;
  openMenu: string | null;
  tooltipOpen: boolean;
  locale: string;
  direction: 'ltr' | 'rtl';
  error: WarButtonGroupErrorState | undefined;
  features: WarButtonGroupFeature[];
  perf: WarButtonGroupPerf;
}

/** Output of `group.diagnostics()`. Local only; never transmitted anywhere. */
export interface WarButtonGroupDiagnostics {
  perf: WarButtonGroupPerf;
  events: readonly WarButtonGroupLogEntry[];
  warnings: readonly string[];
  state: WarButtonGroupSnapshot;
  localOnly: true;
  enabled: boolean;
}

/** Result of summarising a large count above `maxPoints`. */
export interface WarButtonGroupCountSummary {
  summarised: boolean;
  text: string;
  exact: string;
  hidden: number;
  method: WarButtonGroupSampling;
}

/** Result of windowing or sampling a large array of buttons or items. */
export interface WarButtonGroupWindowResult<T> {
  visible: readonly T[];
  total: number;
  hidden: number;
  offset: number;
  summarised: boolean;
  method: WarButtonGroupSampling;
  summaryText: string;
}

const numberFormatCache = new Map<string, Intl.NumberFormat>();

/** Returns a shared `Intl.NumberFormat`; invalid locales fall back to the runtime default. */
export function sharedButtonGroupNumberFormat(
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
 * Summarises a large count above `maxPoints`:
 * - `cap`: `${maxPoints}+` (exact lower bound).
 * - `compact`: `≈1.2M` (truncated to one decimal, never rounded up).
 * - `window`: `1–${maxPoints} / ${n}` (explicit visible window of total).
 * - `sample`: `Sampled ${maxPoints} / ${n}` (uniform sample count of total).
 * Counts at or below `maxPoints` (or when `maxPoints <= 0`) are returned exact.
 */
export function summariseButtonGroupCount(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarButtonGroupCountSummary {
  const method = (BUTTON_GROUP_SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? '',
  )
    ? (options.sampling as WarButtonGroupSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, hidden: 0, method };
  const hidden = Math.max(0, n - limit);
  const formatter = sharedButtonGroupNumberFormat(options.locale);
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
  if (method === 'sample') {
    return {
      summarised: true,
      text: `Sampled ${formatter.format(limit)} / ${formatter.format(n)}`,
      exact,
      hidden,
      method,
    };
  }
  return {
    summarised: true,
    text: `1–${formatter.format(limit)} / ${formatter.format(n)}`,
    exact,
    hidden,
    method,
  };
}

/**
 * Windows or uniformly samples a large dataset of buttons/items so rendering
 * stays bounded while always reporting the exact count of hidden items.
 */
export function windowButtonGroupItems<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    offset?: number;
    method?: WarButtonGroupSampling;
    locale?: string;
  } = {},
): WarButtonGroupWindowResult<T> {
  const total = items.length;
  const method: WarButtonGroupSampling =
    (BUTTON_GROUP_SAMPLING_METHODS as readonly string[]).includes(
      options.method ?? '',
    )
      ? (options.method as WarButtonGroupSampling)
      : 'window';
  const limit = Math.trunc(Number(options.maxPoints));
  const fmt = sharedButtonGroupNumberFormat(options.locale);
  if (!(limit > 0) || total <= limit) {
    return {
      visible: items,
      total,
      hidden: 0,
      offset: 0,
      summarised: false,
      method,
      summaryText:
        total === 0 ? 'No items' : `Showing all ${fmt.format(total)} items`,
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
      summaryText: `Sampled ${fmt.format(sampled.length)} of ${fmt.format(total)} items (${fmt.format(hidden)} hidden)`,
    };
  }
  const maxOffset = Math.max(0, total - limit);
  const offset = Math.min(
    maxOffset,
    Math.max(0, Math.trunc(Number(options.offset) || 0)),
  );
  const visible = items.slice(offset, offset + limit);
  const hidden = total - visible.length;
  const summary =
    method === 'cap' || method === 'compact'
      ? `${summariseButtonGroupCount(total, { maxPoints: limit, sampling: method, locale: options.locale }).text} (${fmt.format(hidden)} hidden)`
      : `Showing ${fmt.format(offset + 1)}–${fmt.format(offset + visible.length)} of ${fmt.format(total)} items (${fmt.format(hidden)} hidden)`;
  return {
    visible,
    total,
    hidden,
    offset,
    summarised: true,
    method,
    summaryText: summary,
  };
}

/**
 * True when a raw numeric bound cannot be used as a non-negative integer
 * (`NaN`, `Infinity`, negative numbers, non-numeric strings or objects).
 * `null`, `undefined` and empty strings represent absent values, not invalid ones.
 */
export function isInvalidButtonGroupNumber(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number')
    return !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+\s*$/.test(raw);
  return true;
}

/** Fixed-capacity ring buffer for recent events and warnings. */
export class ButtonGroupRingLog<T> {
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
const observedSizeElements = new Set<Element>();
let sharedResizeObserver: ResizeObserver | undefined;
let sharedResizeCtor: typeof ResizeObserver | undefined;
let resizeObservers = 0;
let resizeTargets = 0;

const visibilityListeners = new WeakMap<
  Element,
  Set<(visible: boolean) => void>
>();
const observedVisibilityElements = new Set<Element>();
let sharedVisibilityObserver: IntersectionObserver | undefined;
let sharedVisibilityCtor: typeof IntersectionObserver | undefined;
let visibilityObservers = 0;
let visibilityTargets = 0;

/**
 * Observes container size through a single shared `ResizeObserver` across all
 * `war-button-group` instances. Disconnects automatically when the last target leaves.
 */
export function observeButtonGroupSize(
  element: Element,
  listener: SizeListener,
): () => void {
  const Observer = globalThis.ResizeObserver;
  if (!Observer) return () => undefined;
  if (!sharedResizeObserver || sharedResizeCtor !== Observer) {
    sharedResizeObserver?.disconnect();
    sharedResizeCtor = Observer;
    resizeObservers += 1;
    sharedResizeObserver = new Observer((entries) => {
      for (const entry of entries) {
        const box = entry.contentRect;
        const size = { width: box?.width ?? 0, height: box?.height ?? 0 };
        const targets = entry.target
          ? [entry.target]
          : [...observedSizeElements];
        for (const target of targets) {
          for (const each of sizeListeners.get(target) ?? []) each(size);
        }
      }
    });
  }
  let set = sizeListeners.get(element);
  if (!set) {
    set = new Set();
    sizeListeners.set(element, set);
    observedSizeElements.add(element);
    sharedResizeObserver.observe(element);
    resizeTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = sizeListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    sizeListeners.delete(element);
    observedSizeElements.delete(element);
    if (typeof sharedResizeObserver?.unobserve === 'function') {
      sharedResizeObserver.unobserve(element);
    }
    resizeTargets = Math.max(0, resizeTargets - 1);
    if (resizeTargets === 0) {
      sharedResizeObserver?.disconnect();
      sharedResizeObserver = undefined;
      sharedResizeCtor = undefined;
    }
  };
}

/**
 * Observes visibility through a single shared `IntersectionObserver` across
 * all `war-button-group` instances. Falls back to immediately visible when unavailable.
 */
export function observeButtonGroupVisibility(
  element: Element,
  listener: (visible: boolean) => void,
): () => void {
  const Observer = globalThis.IntersectionObserver;
  if (!Observer) {
    listener(true);
    return () => undefined;
  }
  if (!sharedVisibilityObserver || sharedVisibilityCtor !== Observer) {
    sharedVisibilityObserver?.disconnect();
    sharedVisibilityCtor = Observer;
    visibilityObservers += 1;
    sharedVisibilityObserver = new Observer((entries) => {
      for (const entry of entries) {
        const targets = entry.target
          ? [entry.target]
          : [...observedVisibilityElements];
        for (const target of targets) {
          for (const each of visibilityListeners.get(target) ?? [])
            each(entry.isIntersecting);
        }
      }
    });
  }
  let set = visibilityListeners.get(element);
  if (!set) {
    set = new Set();
    visibilityListeners.set(element, set);
    observedVisibilityElements.add(element);
    sharedVisibilityObserver.observe(element);
    visibilityTargets += 1;
  }
  set.add(listener);
  return () => {
    const current = visibilityListeners.get(element);
    if (!current?.delete(listener) || current.size > 0) return;
    visibilityListeners.delete(element);
    observedVisibilityElements.delete(element);
    if (typeof sharedVisibilityObserver?.unobserve === 'function') {
      sharedVisibilityObserver.unobserve(element);
    }
    visibilityTargets = Math.max(0, visibilityTargets - 1);
    if (visibilityTargets === 0) {
      sharedVisibilityObserver?.disconnect();
      sharedVisibilityObserver = undefined;
      sharedVisibilityCtor = undefined;
    }
  };
}

/** Statistics for the shared resize and visibility observers. */
export function sharedButtonGroupObserverStats(): {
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

/** Stable `data-testid` identifiers exposed on `war-button-group` parts when test hooks are enabled. */
export const WAR_BUTTON_GROUP_TEST_IDS = {
  base: 'war-button-group',
  group: 'war-button-group-group',
  label: 'war-button-group-label',
  caption: 'war-button-group-caption',
  clear: 'war-button-group-clear',
  tooltip: 'war-button-group-tooltip',
  feedback: 'war-button-group-feedback',
  summary: 'war-button-group-summary',
  error: 'war-button-group-error',
  retry: 'war-button-group-retry',
  stateMessage: 'war-button-group-state-message',
  featurePlaceholder: 'war-button-group-feature-placeholder',
} as const;

export type WarButtonGroupTestPart = keyof typeof WAR_BUTTON_GROUP_TEST_IDS;

/**
 * Global switch for `war-button-group` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warButtonGroupTestHooks.enabled = false` in
 * production builds to strip test attributes and stop event buffering.
 */
export const warButtonGroupTestHooks = {
  enabled: true,
  testId(part: WarButtonGroupTestPart): string | undefined {
    return this.enabled ? WAR_BUTTON_GROUP_TEST_IDS[part] : undefined;
  },
};

/** Documented engine differences relevant to deterministic cross-environment testing. */
export const BUTTON_GROUP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createButtonGroupFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping.',
];

/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarButtonGroupReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
  buttons: readonly string[];
}

/** Reference states covering visual and semantic states of `war-button-group`. */
export const WAR_BUTTON_GROUP_REFERENCE_STATES: readonly WarButtonGroupReferenceState[] =
  [
    {
      id: 'default',
      description: 'Default horizontal attached action group',
      props: { label: 'Actions' },
      buttons: ['Cut', 'Copy', 'Paste'],
    },
    {
      id: 'single-selected',
      description: 'Single-select group with an active option',
      props: { label: 'Alignment', mode: 'single', value: 'Center' },
      buttons: ['Left', 'Center', 'Right'],
    },
    {
      id: 'multiple-selected',
      description: 'Multi-select group with check indicators',
      props: {
        label: 'Formatting',
        mode: 'multiple',
        indicator: 'check',
        values: ['Bold', 'Italic'],
      },
      buttons: ['Bold', 'Italic', 'Underline'],
    },
    {
      id: 'vertical',
      description: 'Vertical attached button group',
      props: { label: 'Layers', orientation: 'vertical' },
      buttons: ['Bring forward', 'Send backward', 'Flatten'],
    },
    {
      id: 'spaced',
      description: 'Detached group with medium gap',
      props: { label: 'Tools', attached: false, gap: 'md' },
      buttons: ['Draw', 'Erase', 'Fill'],
    },
    {
      id: 'block',
      description: 'Full-width block group with equal widths',
      props: { label: 'Range', block: true, equalWidth: true },
      buttons: ['Day', 'Week', 'Month'],
    },
    {
      id: 'summarised',
      description: 'Large button set windowed by maxPoints',
      props: {
        label: 'Pages',
        maxPoints: 3,
        sampling: 'window',
        fixedLocale: 'en-US',
      },
      buttons: ['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 6'],
    },
    {
      id: 'disabled',
      description: 'Disabled group with visible reason',
      props: {
        label: 'Publish',
        disabled: true,
        disabledReason: 'Permissions required',
      },
      buttons: ['Draft', 'Publish'],
    },
    {
      id: 'readonly',
      description: 'Read-only selection group',
      props: {
        label: 'Status',
        mode: 'single',
        value: 'Open',
        readOnly: true,
      },
      buttons: ['Open', 'Closed'],
    },
    {
      id: 'loading',
      description: 'Loading data state',
      props: { label: 'Sync actions', loading: true },
      buttons: ['Sync', 'Verify'],
    },
    {
      id: 'empty',
      description: 'Empty state with custom guidance',
      props: { label: 'Filters', emptyContent: 'No actions available' },
      buttons: [],
    },
    {
      id: 'partial',
      description: 'Partial data state with guidance',
      props: {
        label: 'Regions',
        partial: true,
        partialContent: '2 of 5 regions loaded',
      },
      buttons: ['US', 'EU'],
    },
    {
      id: 'invalid',
      description: 'Invalid state with custom guidance',
      props: {
        label: 'Limits',
        invalid: true,
        invalidContent: 'Selection rules are invalid',
      },
      buttons: ['A', 'B'],
    },
  ];

/**
 * Produces a deterministic permutation of `WAR_BUTTON_GROUP_REFERENCE_STATES`
 * from a numeric seed so failing visual/fuzz runs can be replayed identically.
 */
export function seededButtonGroupReferenceStates(
  seed: number,
  size = WAR_BUTTON_GROUP_REFERENCE_STATES.length,
): WarButtonGroupReferenceState[] {
  let a = seed >>> 0;
  const random = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pool = [...WAR_BUTTON_GROUP_REFERENCE_STATES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, Math.max(0, Math.min(size, pool.length)));
}
