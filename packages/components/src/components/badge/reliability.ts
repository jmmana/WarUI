/**
 * Performance, reliability and testing helpers of the badge. Everything here is
 * local: nothing is sent anywhere and no network call is made.
 */

import {
  createManualClock,
  createSharedObservers,
  seededSample,
} from '../../base/reliability-kit.js';

/** A clock the badge reads time and schedules work from; replace it to make tests deterministic. */
export interface WarBadgeClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** The real clock. It reads the globals at call time, so fake-timer libraries still work. */
export const systemClock: WarBadgeClock = {
  now: () => globalThis.performance?.now?.() ?? Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** A manual clock for tests and demos: time moves only when `tick` is called. */
export function createFakeClock(start = 0): WarBadgeClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  return createManualClock(start);
}

/** Default render budget in milliseconds: one frame at 60 Hz. A ceiling, not a target. */
export const DEFAULT_RENDER_BUDGET_MS = 16;

/** Methods that summarise a count above `maxPoints`. */
export const SAMPLING_METHODS = ['cap', 'compact', 'round'] as const;
export type WarBadgeSampling = (typeof SAMPLING_METHODS)[number];

export interface WarBadgeSummary {
  /** True when the shown text stands for a larger or approximate number. */
  summarised: boolean;
  /** Text shown on screen. */
  text: string;
  /** The exact number, always kept for the accessible name and tooltip. */
  exact: string;
  method: WarBadgeSampling;
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Returns a shared number formatter; invalid locales fall back to the runtime default. */
export function sharedNumberFormat(locale: string | undefined): Intl.NumberFormat {
  const key = locale ?? '';
  let format = formatters.get(key);
  if (!format) {
    try {
      format = new Intl.NumberFormat(locale || undefined);
    } catch {
      format = new Intl.NumberFormat();
    }
    formatters.set(key, format);
  }
  return format;
}

/**
 * Summarises a very large count.
 * - `cap`: `maxPoints+`, an exact lower bound.
 * - `compact`: `≈1.2M`, truncated (never rounded up) to one decimal.
 * - `round`: `≈1,200,000`, rounded to two significant digits.
 * Counts at or below `maxPoints` are always exact.
 */
export function summariseCount(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarBadgeSummary {
  const method = (SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? '',
  )
    ? (options.sampling as WarBadgeSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, method };
  if (method === 'cap')
    return {
      summarised: true,
      text: `${sharedNumberFormat(options.locale).format(limit)}+`,
      exact,
      method,
    };
  if (method === 'compact') {
    const units = ['', 'k', 'M', 'B', 'T'];
    const tier = Math.min(Math.floor(Math.log10(n) / 3), units.length - 1);
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return { summarised: true, text: `≈${scaled}${units[tier]}`, exact, method };
  }
  const digits = Math.floor(Math.log10(n)) + 1;
  const step = 10 ** Math.max(0, digits - 2);
  return {
    summarised: true,
    text: `≈${sharedNumberFormat(options.locale).format(Math.round(n / step) * step)}`,
    exact,
    method,
  };
}

/** The view states a badge can be in. */
export type WarBadgeHealth =
  | 'ready'
  | 'empty'
  | 'loading'
  | 'partial'
  | 'invalid'
  | 'error';

/**
 * True when a raw count cannot be shown as given: NaN, infinity, a negative
 * number, text that is not a number or any other type. `null`, `undefined` and
 * the empty string mean "no data" and are not invalid.
 */
export function isInvalidCount(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number') return !Number.isFinite(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+(?:\.\d+)?\s*$/.test(raw);
  return true;
}

/** A fixed-size ring of recent entries (the event log). */
export class RingLog<T> {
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

/** Observes the size of an element through one observer shared by every badge. */
export const observeSize = sharedObservers.observeSize;

/** Reports when an element becomes visible, through one observer shared by every badge. */
export const observeVisibility = sharedObservers.observeVisibility;

/** Statistics for the shared resize and visibility observers. */
export const sharedObserverStats = sharedObservers.stats;

export type WarBadgeFeatureState = 'idle' | 'loading' | 'ready' | 'failed';

/** A rarely used feature that is loaded on first use. */
export interface WarBadgeFeature {
  name: string;
  state: WarBadgeFeatureState;
  loads: number;
}

/** A state the gallery and screenshot tests render. */
export interface WarBadgeReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}

/** Reference states for screenshot and accessibility checks (use them in light and dark themes). */
export const WAR_BADGE_REFERENCE_STATES: readonly WarBadgeReferenceState[] = [
  { id: 'default', description: 'Text only', props: { text: 'New' } },
  { id: 'count', description: 'A small count', props: { count: 7 } },
  { id: 'overflow', description: 'Count above max', props: { count: 150 } },
  {
    id: 'summarised',
    description: 'Count summarised by maxPoints',
    props: { count: 2_500_000, maxPoints: 999, sampling: 'compact' },
  },
  { id: 'dot', description: 'Dot only', props: { dot: true, label: 'New' } },
  { id: 'status', description: 'Status with glyph', props: { status: 'online' } },
  { id: 'loading', description: 'Loading', props: { loading: true, text: '…' } },
  {
    id: 'empty',
    description: 'No data with empty content',
    props: { emptyText: 'No data' },
  },
  {
    id: 'invalid',
    description: 'Invalid count with invalid content',
    props: { count: 'abc', invalidContent: 'n/a' },
  },
  { id: 'disabled', description: 'Disabled', props: { text: 'Off', disabled: true } },
  { id: 'selected', description: 'Selected', props: { text: 'On', selected: true } },
];

/** A deterministic list of reference states for a seed; a failing run replays with the seed it printed. */
export function seededReferenceStates(
  seed: number,
  size = WAR_BADGE_REFERENCE_STATES.length,
): WarBadgeReferenceState[] {
  return seededSample(WAR_BADGE_REFERENCE_STATES, seed, size);
}
