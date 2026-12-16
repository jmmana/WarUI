/**
 * Performance, testing and reliability helpers for `war-chip`.
 * Everything here is strictly local: nothing is sent anywhere and no network
 * calls are made.
 */

import {
  createManualClock,
  createSharedObservers,
  seededSample,
} from '../../base/reliability-kit.js';

/** A clock the chip reads time and schedules timers from; swap it to make tests deterministic. */
export interface WarChipClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** The real clock. Reads globals at call time so fake-timer libraries keep working. */
export const systemChipClock: WarChipClock = {
  now: () => globalThis.performance?.now?.() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** A manual clock for deterministic tests and demos: time moves only when `tick(ms)` is called. */
export function createChipFakeClock(start = 0): WarChipClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  return createManualClock(start);
}

/** Default frame budget in milliseconds: one 60 Hz frame. A ceiling, not a target. */
export const DEFAULT_CHIP_RENDER_BUDGET_MS = 16;

/** Maximum number of entries kept in the local event and warning rings. */
export const CHIP_EVENT_LOG_LIMIT = 50;

/** Methods that summarise counts or datasets above `maxPoints`. */
export const CHIP_SAMPLING_METHODS = [
  'cap',
  'compact',
  'round',
  'window',
] as const;
export type WarChipSampling = (typeof CHIP_SAMPLING_METHODS)[number];

/** Modes for container resize observation. */
export const CHIP_RESIZE_MODES = ['none', 'observe', 'adapt'] as const;
export type WarChipResizeMode = (typeof CHIP_RESIZE_MODES)[number];

/** Health / data states a chip can report. */
export type WarChipHealth =
  | 'ready'
  | 'empty'
  | 'loading'
  | 'partial'
  | 'invalid'
  | 'error';

/** Render timing metrics reported by `chip.perf`. */
export interface WarChipPerf {
  renders: number;
  lastMs: number;
  maxMs: number;
  averageMs: number;
  budgetMs: number;
  overBudget: number;
  layoutReads: number;
}

/** Fault information captured by the chip error boundary. */
export interface WarChipErrorState {
  source: string;
  message: string;
  count: number;
}

/** Detail payload of `war-chip-error`. */
export interface WarChipErrorDetail {
  source: string;
  message: string;
  error: unknown;
  recoverable: boolean;
}

/** One entry in `chip.eventLog`. */
export interface WarChipLogEntry {
  type: string;
  detail: unknown;
  at: number;
}

/** State of a lazily loaded feature registered on a chip. */
export type WarChipFeatureState = 'idle' | 'loading' | 'ready' | 'failed';

/** Metadata of a lazily loaded feature. */
export interface WarChipFeature {
  name: string;
  state: WarChipFeatureState;
  loads: number;
}

/** Complete plain-object snapshot returned by `chip.getState()`. */
export interface WarChipSnapshot {
  health: WarChipHealth;
  label: string;
  value: string;
  variant: string;
  size: string;
  status: string | undefined;
  count: number | undefined;
  selected: boolean;
  disabled: boolean;
  readonly: boolean;
  invalid: boolean;
  loading: boolean;
  partial: boolean;
  paused: boolean;
  pinned: boolean;
  menuOpen: boolean;
  tooltipOpen: boolean;
  summarised: boolean;
  compact: boolean;
  partsReady: boolean;
  connected: boolean;
  locale: string;
  direction: 'ltr' | 'rtl';
  error: WarChipErrorState | undefined;
  features: WarChipFeature[];
  perf: WarChipPerf;
}

/** Output of `chip.diagnostics()`. Local only; never transmitted anywhere. */
export interface WarChipDiagnostics {
  perf: WarChipPerf;
  events: readonly WarChipLogEntry[];
  warnings: readonly string[];
  state: WarChipSnapshot;
  localOnly: true;
  enabled: boolean;
}

/** Result of summarising a count above `maxPoints`. */
export interface WarChipCountSummary {
  summarised: boolean;
  text: string;
  exact: string;
  hidden: number;
  method: WarChipSampling;
}

/** Result of windowing or sampling a large array of chip items. */
export interface WarChipWindowResult<T> {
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
export function sharedChipNumberFormat(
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
export function summariseChipCount(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarChipCountSummary {
  const method = (CHIP_SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? '',
  )
    ? (options.sampling as WarChipSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, hidden: 0, method };
  const hidden = Math.max(0, n - limit);
  const formatter = sharedChipNumberFormat(options.locale);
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
 * Windows or uniformly samples a large chip dataset so rendering stays bounded
 * while always reporting the exact count of hidden items.
 */
export function windowChipItems<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    offset?: number;
    method?: 'window' | 'sample';
  } = {},
): WarChipWindowResult<T> {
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
        total === 0 ? 'No items' : `Showing all ${total} items`,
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
      summaryText: `Sampled ${sampled.length} of ${total} items (${hidden} hidden)`,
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
    summaryText: `Showing ${offset + 1}–${offset + visible.length} of ${total} items (${hidden} hidden)`,
  };
}

/**
 * True when a raw count value cannot be used as a non-negative integer
 * (`NaN`, `Infinity`, negative numbers, non-numeric strings or objects).
 * `null`, `undefined` and empty strings represent absent counts, not invalid ones.
 */
export function isInvalidChipCount(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number')
    return !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+\s*$/.test(raw);
  return true;
}

/** Fixed-capacity ring buffer for recent events and warnings. */
export class ChipRingLog<T> {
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

const sharedObservers = createSharedObservers();

/** Observes container size through one `ResizeObserver` shared by all `war-chip` instances. */
export const observeChipSize = sharedObservers.observeSize;

/** Observes visibility through one `IntersectionObserver` shared by all `war-chip` instances. */
export const observeChipVisibility = sharedObservers.observeVisibility;

/** Statistics for the shared resize and visibility observers. */
export const sharedChipObserverStats = sharedObservers.stats;

/** Stable `data-testid` identifiers exposed on `war-chip` parts when test hooks are enabled. */
export const WAR_CHIP_TEST_IDS = {
  base: 'war-chip',
  control: 'war-chip-control',
  label: 'war-chip-label',
  count: 'war-chip-count',
  remove: 'war-chip-remove',
  pin: 'war-chip-pin',
  menuButton: 'war-chip-menu-button',
  menu: 'war-chip-menu',
  tooltip: 'war-chip-tooltip',
  loading: 'war-chip-loading',
  retry: 'war-chip-retry',
  stateMessage: 'war-chip-state-message',
  featurePlaceholder: 'war-chip-feature-placeholder',
} as const;

export type WarChipTestPart = keyof typeof WAR_CHIP_TEST_IDS;

/**
 * Global switch for `war-chip` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warChipTestHooks.enabled = false` in production
 * builds to strip test attributes and stop event buffering.
 */
export const warChipTestHooks = {
  enabled: true,
  testId(part: WarChipTestPart): string | undefined {
    return this.enabled ? WAR_CHIP_TEST_IDS[part] : undefined;
  },
};

/** Documented engine differences relevant to deterministic cross-environment testing. */
export const CHIP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createChipFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping.',
];

/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarChipReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}

/** Reference states covering every visual and semantic state of `war-chip`. */
export const WAR_CHIP_REFERENCE_STATES: readonly WarChipReferenceState[] = [
  { id: 'default', description: 'Basic label chip', props: { label: 'Design' } },
  {
    id: 'filter-selected',
    description: 'Selected filter chip',
    props: { label: 'Active', variant: 'filter', selected: true },
  },
  {
    id: 'choice',
    description: 'Choice chip',
    props: { label: 'Daily', variant: 'choice' },
  },
  {
    id: 'input',
    description: 'Removable input chip',
    props: { label: 'tag-alpha', variant: 'input' },
  },
  {
    id: 'suggestion',
    description: 'Suggestion chip',
    props: { label: 'Try recent', variant: 'suggestion' },
  },
  {
    id: 'count',
    description: 'Chip with count',
    props: { label: 'Inbox', count: 14 },
  },
  {
    id: 'summarised',
    description: 'Large count summarised by maxPoints',
    props: {
      label: 'Events',
      count: 2_500_000,
      countMax: 10_000_000,
      maxPoints: 999,
      sampling: 'compact',
    },
  },
  {
    id: 'status',
    description: 'Status chip with glyph',
    props: { label: 'Deploy', status: 'success' },
  },
  {
    id: 'loading',
    description: 'Loading data state',
    props: { label: 'Syncing', loading: true },
  },
  {
    id: 'empty',
    description: 'Empty state with custom content',
    props: { label: '', emptyContent: 'No tags' },
  },
  {
    id: 'partial',
    description: 'Partial data state',
    props: { label: 'Metrics', partial: true },
  },
  {
    id: 'invalid',
    description: 'Invalid value with guidance',
    props: { label: '', invalid: true, invalidContent: 'Check value' },
  },
  {
    id: 'disabled',
    description: 'Disabled chip',
    props: { label: 'Archived', clickable: true, disabled: true },
  },
  {
    id: 'readonly',
    description: 'Read-only chip',
    props: { label: 'Locked', clickable: true, readonly: true },
  },
];

/** A deterministic permutation of the reference states for a seed. */
export function seededChipReferenceStates(
  seed: number,
  size = WAR_CHIP_REFERENCE_STATES.length,
): WarChipReferenceState[] {
  return seededSample(WAR_CHIP_REFERENCE_STATES, seed, size);
}
