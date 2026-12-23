/**
 * Performance, testing and reliability helpers for `war-chip`.
 * Everything here is strictly local: nothing is sent anywhere and no network
 * calls are made.
 */

import { CHIP_SAMPLING_METHODS } from './chip-reliability-types.js';
import type {
  WarChipCountSummary,
  WarChipSampling,
  WarChipWindowResult,
} from './chip-reliability-types.js';
import {
  createManualClock,
  type SharedObserverStats,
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

/** Builds the summary text of a count above the limit for one sampling method. */
function formatChipSummaryText(
  n: number,
  limit: number,
  method: WarChipSampling,
  locale: string | undefined,
): string {
  const formatter = sharedChipNumberFormat(locale);
  if (method === 'cap') return `${formatter.format(limit)}+`;
  if (method === 'compact') {
    const units = ['', 'k', 'M', 'B', 'T'];
    const tier = Math.min(Math.floor(Math.log10(n) / 3), units.length - 1);
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return `≈${scaled}${units[tier]}`;
  }
  if (method === 'window') {
    return `1–${formatter.format(limit)} / ${formatter.format(n)}`;
  }
  const digits = Math.floor(Math.log10(n)) + 1;
  const step = 10 ** Math.max(0, digits - 2);
  return `≈${formatter.format(Math.round(n / step) * step)}`;
}

/**
 * Summarises a very large count above `maxPoints`:
 * - `cap`: `${maxPoints}+` (exact lower bound).
 * - `compact`: `≈1.2M` (truncated to one decimal, never rounded up).
 * - `round`: `≈1,200,000` (rounded to two significant digits).
 * - `window`: `1–${maxPoints} / ${n}` (explicit visible window of total).
 * Counts at or below `maxPoints` (or when `maxPoints <= 0`) are returned exact.
 */
export function formatChipCountSummary(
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
  const text = formatChipSummaryText(n, limit, method, options.locale);
  return { summarised: true, text, exact, hidden, method };
}

/** Picks `limit` evenly spaced items and reports how many were left out. */
function computeChipSample<T>(
  items: readonly T[],
  limit: number,
): WarChipWindowResult<T> {
  const total = items.length;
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
    method: 'sample',
    summaryText: `Sampled ${sampled.length} of ${total} items (${hidden} hidden)`,
  };
}

/**
 * Windows or uniformly samples a large chip dataset so rendering stays bounded
 * while always reporting the exact count of hidden items.
 */
export function computeChipWindow<T>(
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
      summaryText: total === 0 ? 'No items' : `Showing all ${total} items`,
    };
  }
  if (method === 'sample') return computeChipSample(items, limit);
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

export {
  observeChipSize,
  observeChipVisibility,
} from './chip-observers.js';

// Nothing is observed until the observer code loads, so every count is zero.
let getLoadedObserverStats: () => SharedObserverStats = getIdleObserverStats;

/** Get the statistics of a page where nothing is observed yet. */
function getIdleObserverStats(): SharedObserverStats {
  return {
    resizeObservers: 0,
    resizeTargets: 0,
    visibilityObservers: 0,
    visibilityTargets: 0,
  };
}

/** Get the statistics for the shared resize and visibility observers. */
function getChipObserverStats(): SharedObserverStats {
  return getLoadedObserverStats();
}

export { getChipObserverStats as sharedChipObserverStats };

/** Set where the observer statistics come from once their code has loaded. */
export function setChipObserverStats(read: () => SharedObserverStats): void {
  getLoadedObserverStats = read;
}

export {
  WAR_CHIP_TEST_IDS,
  warChipTestHooks,
  CHIP_ENGINE_NOTES,
  WAR_CHIP_REFERENCE_STATES,
  seededChipReferenceStates,
} from './chip-reliability-test-support.js';
export type {
  WarChipTestPart,
  WarChipReferenceState,
} from './chip-reliability-test-support.js';
export {
  CHIP_SAMPLING_METHODS,
  CHIP_RESIZE_MODES,
} from './chip-reliability-types.js';
export type {
  WarChipSampling,
  WarChipResizeMode,
  WarChipHealth,
  WarChipPerf,
  WarChipErrorState,
  WarChipErrorDetail,
  WarChipLogEntry,
  WarChipFeatureState,
  WarChipFeature,
  WarChipSnapshot,
  WarChipDiagnostics,
  WarChipCountSummary,
  WarChipWindowResult,
} from './chip-reliability-types.js';
export { formatChipCountSummary as summariseChipCount };
export { computeChipWindow as windowChipItems };
