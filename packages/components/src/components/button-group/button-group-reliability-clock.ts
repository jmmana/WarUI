import { createManualClock } from '../../base/reliability-kit.js';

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


/** A manual clock for deterministic tests and demos: time moves only when `tick(ms)` is called. */
export function createButtonGroupFakeClock(start = 0): WarButtonGroupClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  return createManualClock(start);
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
export function createButtonGroupNumberFormat(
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
export function computeSummariseButtonGroupCount(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarButtonGroupCountSummary {
  const { limit, exact, method } = computeMethod(options, n);
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, hidden: 0, method };
  const hidden = Math.max(0, n - limit);
  const formatter = createButtonGroupNumberFormat(options.locale);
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

/** Computes method for summariseButtonGroupCount. */
function computeMethod(options: { maxPoints?: number; sampling?: string; locale?: string; }, n: number) {
  const method = (BUTTON_GROUP_SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? ''
  )
    ? (options.sampling as WarButtonGroupSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  return { limit, exact, method };
}
