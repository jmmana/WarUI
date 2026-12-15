import * as sliderTheme from './slider-theme.js';
/**
 * Area 11 reliability, performance, determinism, shared observers, data sampling,
 * lazy feature loading, and local diagnostics helpers for `<war-slider>`.
 */

export const DEFAULT_SLIDER_RENDER_BUDGET_MS = 16;

export type WarSliderSamplingMethod =
  | 'auto'
  | 'uniform'
  | 'aggregate'
  | 'min-max'
  | 'none';

export type WarSliderResizeMode = 'auto' | 'compact' | 'minimal' | 'full';

export type WarSliderLazyFeature =
  | 'zoom'
  | 'export'
  | 'editor'
  | 'diagnostics';

export type WarSliderLazyFeatureStatus =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'fallback';

export interface WarSliderPerfMetrics {
  renderCount: number;
  batchedCount: number;
  lastRenderMs: number;
  maxRenderMs: number;
  averageRenderMs: number;
  budgetMs: number;
  withinBudget: boolean;
  budgetExceededCount: number;
  layoutReadCount: number;
  yieldedToInputCount: number;
}

export interface WarSliderDataSummary {
  totalPoints: number;
  renderedPoints: number;
  hiddenPoints: number;
  method: WarSliderSamplingMethod;
  windowed: boolean;
  windowStart: number;
  windowEnd: number;
  accuracyNote: string;
}

export interface WarSliderSampledSeries {
  values: number[];
  summary: WarSliderDataSummary;
}

export interface WarSliderBoundaryError {
  source: 'renderer' | 'adapter' | 'formatter' | 'handler';
  message: string;
  attempts: number;
  timestamp: number;
  recovered: boolean;
}

export interface WarSliderEventLogEntry {
  seq: number;
  name: string;
  detail: unknown;
  timestamp: number;
}

export interface WarSliderClock {
  now(): number;
  setTimeout?(callback: () => void, ms: number): unknown;
  clearTimeout?(id: unknown): void;
  setInterval?(callback: () => void, ms: number): unknown;
  clearInterval?(id: unknown): void;
}

export interface WarSliderFakeClock extends WarSliderClock {
  advanceBy(ms: number): number;
  setNow(ms: number): void;
  runAll(): number;
  readonly pendingTimers: number;
}

export interface WarSliderResourceCounts {
  listeners: number;
  timers: number;
  observers: number;
  caches: number;
}

export interface WarSliderSharedObserverStats {
  resizeObserversCreated: number;
  resizeObservedElements: number;
  intersectionObserversCreated: number;
  intersectionObservedElements: number;
  sharedFormatterCacheSize: number;
}

export interface WarSliderIncrementalPatch {
  value?: number | string | Date;
  min?: number | string | Date;
  max?: number | string | Date;
  step?: number;
  histogram?: readonly number[] | null;
  marks?: readonly (number | { value: number | string | Date; label?: string })[] | null;
  stops?: readonly (string | number | Record<string, unknown>)[] | null;
}

export interface WarSliderReferenceState {
  readonly id: string;
  readonly label: string;
  readonly attrs: Readonly<Record<string, string | boolean | number>>;
  readonly theme?: 'light' | 'dark' | 'high-contrast';
}

export interface WarSliderSeedReplayResult {
  seed: string;
  steps: number;
  finalValue: number;
  checksum: number;
  anomalies: readonly string[];
}

export interface WarSliderDiagnosticsReport {
  readonly localOnly: true;
  readonly productionOff: boolean;
  readonly enabled: boolean;
  readonly seed: string;
  readonly timings: WarSliderPerfMetrics;
  readonly warnings: readonly string[];
  readonly recentEvents: readonly WarSliderEventLogEntry[];
  readonly resources: WarSliderResourceCounts;
  readonly observerStats: WarSliderSharedObserverStats;
  readonly dataSummary: WarSliderDataSummary;
  readonly state: unknown;
}

export interface WarSliderEngineDifference {
  readonly area: string;
  readonly difference: string;
  readonly mitigation: string;
}

/** Documented cross-engine differences and how WarSlider normalizes output deterministically. */
export const SLIDER_ENGINE_DIFFERENCES: readonly WarSliderEngineDifference[] = [
  {
    area: 'Intl formatting & whitespace',
    difference:
      'ICU data across V8, SpiderMonkey, and JavaScriptCore may emit U+202F narrow no-break spaces or slightly different compact suffixes.',
    mitigation:
      'Set `fixedLocale` (e.g. "en-US") and explicit `precision`/`numberFormat` for reproducible text snapshots.',
  },
  {
    area: 'Timers & animation frames',
    difference:
      'Timer clamping (4ms minimum in nested timers) and `requestAnimationFrame` cadence vary across browsers and headless environments.',
    mitigation:
      'Inject `clock` (e.g. `createWarSliderFakeClock()`) or disable motion via `animate="false"` / `motion="reduce"`.',
  },
  {
    area: 'Subpixel layout measurements',
    difference:
      'Subpixel rounding of `getBoundingClientRect()` differs slightly across DPR/zoom levels and rendering engines.',
    mitigation:
      'Step snapping and `precision` rounding ensure logical values remain identical across engines.',
  },
] as const;

/** Canonical gallery of reference states for visual regression and accessibility checks. */
export const SLIDER_REFERENCE_STATES: readonly WarSliderReferenceState[] = [
  { id: 'default', label: 'Default', attrs: { label: 'Volume', min: 0, max: 100, value: 40 } },
  { id: 'with-value', label: 'With value readout', attrs: { label: 'Volume', min: 0, max: 100, value: 65, 'show-value': true } },
  { id: 'ticks-marks', label: 'Ticks & marks', attrs: { label: 'Quality', min: 0, max: 100, step: 25, ticks: 25, value: 50 } },
  { id: 'disabled', label: 'Disabled', attrs: { label: 'Locked', min: 0, max: 100, value: 30, disabled: true } },
  { id: 'readonly', label: 'Read-only', attrs: { label: 'Status', min: 0, max: 100, value: 75, readonly: true } },
  { id: 'loading', label: 'Loading', attrs: { label: 'Saving', min: 0, max: 100, value: 50, loading: true } },
  { id: 'error', label: 'Error state', attrs: { label: 'Gain', min: 0, max: 100, value: 50, 'loading-error': 'Save failed' } },
  { id: 'invalid', label: 'Invalid', attrs: { label: 'Limit', min: 0, max: 100, value: 50, invalid: true, error: 'Value required' } },
  { id: 'empty', label: 'Empty state', attrs: { label: 'Empty', min: 0, max: 100, 'empty-message': 'No value selected' } },
  { id: 'vertical', label: 'Vertical', attrs: { label: 'Fader', min: 0, max: 100, value: 60, orientation: 'vertical' } },
  { id: 'rtl', label: 'RTL', attrs: { label: 'RTL', min: 0, max: 100, value: 35, dir: 'rtl' } },
  { id: 'compact', label: 'Compact resize', attrs: { label: 'Compact', min: 0, max: 100, value: 50, 'resize-mode': 'compact' } },
  { id: 'dark', label: 'Dark theme', attrs: { label: 'Dark', min: 0, max: 100, value: 55, theme: 'dark' }, theme: 'dark' },
  { id: 'high-contrast', label: 'High contrast', attrs: { label: 'Contrast', min: 0, max: 100, value: 55, theme: 'high-contrast' }, theme: 'high-contrast' },
  { id: 'reduced-motion', label: 'Reduced motion', attrs: { label: 'Static', min: 0, max: 100, value: 45, motion: 'reduce' } },
  { id: 'selected', label: 'Selected', attrs: { label: 'Active', min: 0, max: 100, value: 80, selected: true } },
] as const;

/** Sanitizes an arbitrary numeric array, filtering non-finite values without throwing. */
export function sanitizeSliderSeries(
  values: readonly unknown[] | null | undefined,
): {
  validValues: number[];
  invalidCount: number;
  totalCount: number;
  partial: boolean;
} {
  if (!values || !Array.isArray(values) || values.length === 0) {
    return { validValues: [], invalidCount: 0, totalCount: 0, partial: false };
  }
  const list = values as readonly unknown[];
  const validValues: number[] = [];
  let invalidCount = 0;
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    if (typeof v === 'number' && Number.isFinite(v)) {
      validValues.push(v);
    } else {
      invalidCount += 1;
    }
  }
  return {
    validValues,
    invalidCount,
    totalCount: list.length,
    partial: invalidCount > 0 && validValues.length > 0,
  };
}

function resolveAccuracyNote(
  method: WarSliderSamplingMethod,
  windowed: boolean,
): string {
  const base =
    method === 'aggregate'
      ? 'Bucket means preserve overall distribution shape; narrow single-bin spikes are averaged.'
      : method === 'min-max'
        ? 'Bucket min/max pairs preserve extreme peaks and troughs while bounding DOM elements.'
        : method === 'uniform'
          ? 'Uniform stride sampling preserves endpoints and spacing; intermediate points between strides are omitted.'
          : 'All points are rendered without downsampling.';
  return windowed
    ? `${base} Windowing restricts the rendered range to the region surrounding the current value.`
    : base;
}

/**
 * Aggregates, samples, or windows large numeric series (e.g. histograms up to 1M+ points)
 * within `maxPoints` while documenting the accuracy rule.
 */
export function sampleSliderSeries(
  rawValues: readonly number[] | null | undefined,
  maxPoints: number,
  method: WarSliderSamplingMethod = 'auto',
  options: {
    windowing?: boolean;
    focusRatio?: number;
    defaultMethod?: Exclude<WarSliderSamplingMethod, 'auto'>;
  } = {},
): WarSliderSampledSeries {
  if (!rawValues || !Array.isArray(rawValues) || rawValues.length === 0) {
    return {
      values: [],
      summary: {
        totalPoints: 0,
        renderedPoints: 0,
        hiddenPoints: 0,
        method,
        windowed: false,
        windowStart: 0,
        windowEnd: 0,
        accuracyNote: 'No data points supplied.',
      },
    };
  }

  const list = rawValues as readonly number[];
  const totalPoints = list.length;
  const limit =
    Number.isFinite(maxPoints) && maxPoints >= 2 ? Math.floor(maxPoints) : 200;
  const effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'> =
    method === 'auto' ? (options.defaultMethod ?? 'aggregate') : method;

  if (effectiveMethod === 'none' || totalPoints <= limit) {
    const out = new Array<number>(totalPoints);
    for (let i = 0; i < totalPoints; i += 1) {
      const n = list[i] ?? 0;
      out[i] = Number.isFinite(n) ? n : 0;
    }
    return {
      values: out,
      summary: {
        totalPoints,
        renderedPoints: totalPoints,
        hiddenPoints: 0,
        method: effectiveMethod,
        windowed: false,
        windowStart: 0,
        windowEnd: totalPoints,
        accuracyNote: resolveAccuracyNote(effectiveMethod, false),
      },
    };
  }

  if (options.windowing) {
    const ratio = Number.isFinite(options.focusRatio)
      ? Math.min(1, Math.max(0, options.focusRatio ?? 0.5))
      : 0.5;
    const center = Math.round(ratio * (totalPoints - 1));
    const half = Math.floor(limit / 2);
    let start = Math.max(0, center - half);
    let end = start + limit;
    if (end > totalPoints) {
      end = totalPoints;
      start = Math.max(0, end - limit);
    }
    const out: number[] = [];
    for (let i = start; i < end; i += 1) {
      const n = list[i] ?? 0;
      out.push(Number.isFinite(n) ? n : 0);
    }
    return {
      values: out,
      summary: {
        totalPoints,
        renderedPoints: out.length,
        hiddenPoints: Math.max(0, totalPoints - out.length),
        method: effectiveMethod,
        windowed: true,
        windowStart: start,
        windowEnd: end,
        accuracyNote: resolveAccuracyNote(effectiveMethod, true),
      },
    };
  }

  const out: number[] = [];
  if (effectiveMethod === 'uniform') {
    const denom = Math.max(1, limit - 1);
    for (let i = 0; i < limit; i += 1) {
      const idx = Math.min(
        totalPoints - 1,
        Math.round((i / denom) * (totalPoints - 1)),
      );
      const n = list[idx] ?? 0;
      out.push(Number.isFinite(n) ? n : 0);
    }
  } else if (effectiveMethod === 'min-max') {
    const buckets = Math.max(1, Math.floor(limit / 2));
    for (let b = 0; b < buckets; b += 1) {
      const start = Math.floor((b * totalPoints) / buckets);
      const end = Math.max(
        start + 1,
        Math.floor(((b + 1) * totalPoints) / buckets),
      );
      let minVal = Infinity;
      let maxVal = -Infinity;
      for (let i = start; i < end && i < totalPoints; i += 1) {
        const n = list[i] ?? 0;
        const safe = Number.isFinite(n) ? n : 0;
        if (safe < minVal) minVal = safe;
        if (safe > maxVal) maxVal = safe;
      }
      if (Number.isFinite(minVal)) out.push(minVal);
      if (Number.isFinite(maxVal) && maxVal !== minVal && out.length < limit) {
        out.push(maxVal);
      }
    }
  } else {
    // 'aggregate': bucket mean preserving overall shape and energy.
    for (let b = 0; b < limit; b += 1) {
      const start = Math.floor((b * totalPoints) / limit);
      const end = Math.max(
        start + 1,
        Math.floor(((b + 1) * totalPoints) / limit),
      );
      let sum = 0;
      let count = 0;
      for (let i = start; i < end && i < totalPoints; i += 1) {
        const n = list[i] ?? 0;
        if (Number.isFinite(n)) {
          sum += n;
          count += 1;
        }
      }
      out.push(count > 0 ? sum / count : 0);
    }
  }

  return {
    values: out,
    summary: {
      totalPoints,
      renderedPoints: out.length,
      hiddenPoints: Math.max(0, totalPoints - out.length),
      method: effectiveMethod,
      windowed: false,
      windowStart: 0,
      windowEnd: totalPoints,
      accuracyNote: resolveAccuracyNote(effectiveMethod, false),
    },
  };
}

/** Downsamples or windows marks/stops arrays while preserving endpoints and active value. */
export function sampleSliderItems<T extends { rawValue?: number; index?: number }>(
  items: readonly T[],
  maxPoints: number,
  method: WarSliderSamplingMethod = 'auto',
  options: {
    windowing?: boolean;
    activeValue?: number;
  } = {},
): {
  items: T[];
  summary: WarSliderDataSummary;
} {
  const totalPoints = items.length;
  const limit =
    Number.isFinite(maxPoints) && maxPoints >= 2 ? Math.floor(maxPoints) : 200;
  const effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'> =
    method === 'auto' ? 'uniform' : method;

  if (effectiveMethod === 'none' || totalPoints <= limit) {
    return {
      items: [...items],
      summary: {
        totalPoints,
        renderedPoints: totalPoints,
        hiddenPoints: 0,
        method: effectiveMethod,
        windowed: false,
        windowStart: 0,
        windowEnd: totalPoints,
        accuracyNote: resolveAccuracyNote(effectiveMethod, false),
      },
    };
  }

  let activeIdx = 0;
  if (typeof options.activeValue === 'number' && Number.isFinite(options.activeValue)) {
    let bestDist = Infinity;
    for (let i = 0; i < totalPoints; i += 1) {
      const candidate = items[i]?.rawValue ?? items[i]?.index ?? i;
      const dist = Math.abs(candidate - options.activeValue);
      if (dist < bestDist) {
        bestDist = dist;
        activeIdx = i;
      }
    }
  }

  if (options.windowing) {
    const half = Math.floor(limit / 2);
    let start = Math.max(0, activeIdx - half);
    let end = start + limit;
    if (end > totalPoints) {
      end = totalPoints;
      start = Math.max(0, end - limit);
    }
    const sliced = items.slice(start, end);
    return {
      items: sliced,
      summary: {
        totalPoints,
        renderedPoints: sliced.length,
        hiddenPoints: Math.max(0, totalPoints - sliced.length),
        method: effectiveMethod,
        windowed: true,
        windowStart: start,
        windowEnd: end,
        accuracyNote: resolveAccuracyNote(effectiveMethod, true),
      },
    };
  }

  const pickedIndices = new Set<number>([0, totalPoints - 1, activeIdx]);
  const denom = Math.max(1, limit - 1);
  for (let i = 0; i < limit && pickedIndices.size < limit; i += 1) {
    const idx = Math.min(
      totalPoints - 1,
      Math.round((i / denom) * (totalPoints - 1)),
    );
    pickedIndices.add(idx);
  }
  const sortedIndices = Array.from(pickedIndices).sort((a, b) => a - b);
  const out = sortedIndices.map((idx) => items[idx]!);
  return {
    items: out,
    summary: {
      totalPoints,
      renderedPoints: out.length,
      hiddenPoints: Math.max(0, totalPoints - out.length),
      method: effectiveMethod,
      windowed: false,
      windowStart: 0,
      windowEnd: totalPoints,
      accuracyNote: resolveAccuracyNote(effectiveMethod, false),
    },
  };
}

// --- Shared Intl Formatter Cache (SLID-A11-F05) ---

const numberFormatCache = new Map<string, Intl.NumberFormat>();
const dateFormatCache = new Map<string, Intl.DateTimeFormat>();
const MAX_FORMATTER_CACHE = 128;

export function getSharedNumberFormatter(
  locale: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${options ? JSON.stringify(options) : ''}`;
  let fmt = numberFormatCache.get(key);
  if (!fmt) {
    if (numberFormatCache.size >= MAX_FORMATTER_CACHE) {
      const oldest = numberFormatCache.keys().next().value;
      if (oldest !== undefined) numberFormatCache.delete(oldest);
    }
    fmt = new Intl.NumberFormat(locale, options);
    numberFormatCache.set(key, fmt);
  }
  return fmt;
}

export function getSharedDateTimeFormatter(
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${options ? JSON.stringify(options) : ''}`;
  let fmt = dateFormatCache.get(key);
  if (!fmt) {
    if (dateFormatCache.size >= MAX_FORMATTER_CACHE) {
      const oldest = dateFormatCache.keys().next().value;
      if (oldest !== undefined) dateFormatCache.delete(oldest);
    }
    fmt = new Intl.DateTimeFormat(locale, options);
    dateFormatCache.set(key, fmt);
  }
  return fmt;
}

export function clearSharedFormatterCache(): void {
  numberFormatCache.clear();
  dateFormatCache.clear();
}

// --- Shared ResizeObserver & IntersectionObserver Pools (SLID-A11-F05, F09) ---

type ResizeHandler = (entry: ResizeObserverEntry) => void;
type IntersectionHandler = (isIntersecting: boolean) => void;

const resizeListeners = new Map<Element, ResizeHandler>();
let sharedResizeObserver: ResizeObserver | null = null;
let resizeObserversCreated = 0;

const intersectionListeners = new Map<Element, IntersectionHandler>();
let sharedIntersectionObserver: IntersectionObserver | null = null;
let intersectionObserversCreated = 0;

export function observeSharedResize(
  target: Element,
  handler: ResizeHandler,
): () => void {
  if (typeof ResizeObserver === 'undefined') {
    return () => {};
  }
  if (!sharedResizeObserver) {
    sharedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cb = resizeListeners.get(entry.target);
        if (cb) cb(entry);
      }
    });
    resizeObserversCreated += 1;
  }
  resizeListeners.set(target, handler);
  sharedResizeObserver.observe(target);
  return () => {
    resizeListeners.delete(target);
    sharedResizeObserver?.unobserve(target);
    if (resizeListeners.size === 0 && sharedResizeObserver) {
      sharedResizeObserver.disconnect();
      sharedResizeObserver = null;
    }
  };
}

export function observeSharedIntersection(
  target: Element,
  handler: IntersectionHandler,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    handler(true);
    return () => {};
  }
  if (!sharedIntersectionObserver) {
    sharedIntersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const cb = intersectionListeners.get(entry.target);
        if (cb) cb(entry.isIntersecting);
      }
    });
    intersectionObserversCreated += 1;
  }
  intersectionListeners.set(target, handler);
  sharedIntersectionObserver.observe(target);
  return () => {
    intersectionListeners.delete(target);
    sharedIntersectionObserver?.unobserve(target);
    if (intersectionListeners.size === 0 && sharedIntersectionObserver) {
      sharedIntersectionObserver.disconnect();
      sharedIntersectionObserver = null;
    }
  };
}

export function getSliderSharedObserverStats(): WarSliderSharedObserverStats {
  return {
    resizeObserversCreated,
    resizeObservedElements: resizeListeners.size,
    intersectionObserversCreated,
    intersectionObservedElements: intersectionListeners.size,
    sharedFormatterCacheSize: numberFormatCache.size + dateFormatCache.size,
  };
}

export function resetSliderSharedObserversForTest(): void {
  sharedResizeObserver?.disconnect();
  sharedResizeObserver = null;
  resizeListeners.clear();
  resizeObserversCreated = 0;
  sharedIntersectionObserver?.disconnect();
  sharedIntersectionObserver = null;
  intersectionListeners.clear();
  intersectionObserversCreated = 0;
}

// --- Deterministic Fake Clock (SLID-A11-F11) ---

interface ScheduledTask {
  id: number;
  runAt: number;
  intervalMs: number | null;
  callback: () => void;
}

/** Creates a deterministic controllable clock for tests and visual demos. */
export function createWarSliderFakeClock(
  initialMs = 1_700_000_000_000,
): WarSliderFakeClock {
  let currentNow = Number.isFinite(initialMs) ? initialMs : 0;
  let nextId = 1;
  const tasks = new Map<number, ScheduledTask>();

  const flushDue = (): number => {
    let executed = 0;
    while (true) {
      let earliest: ScheduledTask | null = null;
      for (const task of tasks.values()) {
        if (task.runAt <= currentNow) {
          if (!earliest || task.runAt < earliest.runAt || (task.runAt === earliest.runAt && task.id < earliest.id)) {
            earliest = task;
          }
        }
      }
      if (!earliest) break;
      if (earliest.intervalMs !== null) {
        earliest.runAt += earliest.intervalMs;
      } else {
        tasks.delete(earliest.id);
      }
      executed += 1;
      earliest.callback();
    }
    return executed;
  };

  return {
    now: () => currentNow,
    setTimeout(callback: () => void, ms: number): number {
      const id = nextId++;
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 0;
      tasks.set(id, {
        id,
        runAt: currentNow + delay,
        intervalMs: null,
        callback,
      });
      return id;
    },
    clearTimeout(id: unknown): void {
      if (typeof id === 'number') tasks.delete(id);
    },
    setInterval(callback: () => void, ms: number): number {
      const id = nextId++;
      const delay = Number.isFinite(ms) && ms > 0 ? ms : 1;
      tasks.set(id, {
        id,
        runAt: currentNow + delay,
        intervalMs: delay,
        callback,
      });
      return id;
    },
    clearInterval(id: unknown): void {
      if (typeof id === 'number') tasks.delete(id);
    },
    advanceBy(ms: number): number {
      const delta = Number.isFinite(ms) && ms > 0 ? ms : 0;
      currentNow += delta;
      return flushDue();
    },
    setNow(ms: number): void {
      if (Number.isFinite(ms)) {
        currentNow = ms;
        flushDue();
      }
    },
    runAll(): number {
      let total = 0;
      let guard = 0;
      while (tasks.size > 0 && guard < 100) {
        guard += 1;
        let nextOneShot: ScheduledTask | null = null;
        for (const task of tasks.values()) {
          if (task.intervalMs === null) {
            if (!nextOneShot || task.runAt < nextOneShot.runAt) {
              nextOneShot = task;
            }
          }
        }
        if (!nextOneShot) break;
        if (nextOneShot.runAt > currentNow) {
          currentNow = nextOneShot.runAt;
        }
        total += flushDue();
      }
      return total;
    },
    get pendingTimers(): number {
      return tasks.size;
    },
  };
}

// --- Seeded Replay for Diagnostics (SLID-A11-F12) ---

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministically replays a seeded sequence of slider adjustments for regression checks. */
export function replaySliderSeed(
  seed: number | string,
  min = 0,
  max = 100,
  step = 1,
): WarSliderSeedReplayResult {
  const seedStr = String(seed ?? 'default-seed');
  let state = hashSeed(seedStr) || 1;
  const nextRand = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const steps = 12;
  let current = safeMin;
  let checksum = 0;
  const anomalies: string[] = [];

  for (let i = 0; i < steps; i += 1) {
    const raw = safeMin + nextRand() * (safeMax - safeMin);
    const snapped =
      safeMin + Math.round((raw - safeMin) / safeStep) * safeStep;
    current = Math.min(safeMax, Math.max(safeMin, snapped));
    if (!Number.isFinite(current)) {
      anomalies.push(`Step ${i}: non-finite value`);
      current = safeMin;
    }
    checksum = (checksum * 31 + Math.round(current * 1000)) >>> 0;
  }

  return {
    seed: seedStr,
    steps,
    finalValue: current,
    checksum,
    anomalies,
  };
}

// --- Lazy Feature Dynamic Loader (SLID-A11-F06) ---

export async function loadSliderFeatureModule(
  feature: WarSliderLazyFeature,
  customLoader?: ((feature: WarSliderLazyFeature) => Promise<unknown>) | null,
): Promise<unknown> {
  if (typeof customLoader === 'function') {
    return await customLoader(feature);
  }
  switch (feature) {
    case 'zoom':
    case 'export':
      return await import('./slider-integrations.js');
    case 'editor':
      return sliderTheme;
    case 'diagnostics':
      return await import('./slider-testing.js');
  }
}
