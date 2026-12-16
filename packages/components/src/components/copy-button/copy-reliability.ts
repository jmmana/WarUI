/**
 * Performance, reliability, observability and testing primitives for WarCopyButton (COPY-A09).
 *
 * Kept in a dedicated module so WarCopyButton stays lean while exposing
 * frame-budget metrics, large-data summarisation, shared observers, lazy
 * feature loading, error boundaries, deterministic clocks, test hooks and
 * local-only diagnostics.
 */

// ---- F01: Rendering cost and frame budget -----------------------------------

/** Documented 60fps frame budget in milliseconds. */
export const DEFAULT_RENDER_BUDGET_MS = 16.67;

export interface WarCopyPerfMetrics {
  renderCount: number;
  lastRenderMs: number;
  maxRenderMs: number;
  avgRenderMs: number;
  totalRenderMs: number;
  budgetMs: number;
  withinBudget: boolean;
  overBudgetCount: number;
  batchedUpdates: number;
  layoutReads: number;
}

export class CopyPerfTracker {
  private renderCount = 0;
  private lastRenderMs = 0;
  private maxRenderMs = 0;
  private totalRenderMs = 0;
  private overBudgetCount = 0;
  private batchedUpdates = 0;
  private layoutReads = 0;
  private renderStart: number | undefined;

  beginRender(now: number): void {
    this.renderStart = now;
  }

  endRender(now: number, budgetMs: number): number {
    const start = this.renderStart ?? now;
    this.renderStart = undefined;
    const duration = Math.max(0, now - start);
    this.renderCount += 1;
    this.lastRenderMs = duration;
    this.totalRenderMs += duration;
    if (duration > this.maxRenderMs) this.maxRenderMs = duration;
    if (budgetMs > 0 && duration > budgetMs) this.overBudgetCount += 1;
    return duration;
  }

  recordBatch(): void {
    this.batchedUpdates += 1;
  }

  recordLayoutRead(): void {
    this.layoutReads += 1;
  }

  snapshot(budgetMs: number): WarCopyPerfMetrics {
    const effectiveBudget =
      Number.isFinite(budgetMs) && budgetMs > 0
        ? budgetMs
        : DEFAULT_RENDER_BUDGET_MS;
    const avgRenderMs =
      this.renderCount > 0 ? this.totalRenderMs / this.renderCount : 0;
    return {
      renderCount: this.renderCount,
      lastRenderMs: Number(this.lastRenderMs.toFixed(3)),
      maxRenderMs: Number(this.maxRenderMs.toFixed(3)),
      avgRenderMs: Number(avgRenderMs.toFixed(3)),
      totalRenderMs: Number(this.totalRenderMs.toFixed(3)),
      budgetMs: effectiveBudget,
      withinBudget: this.lastRenderMs <= effectiveBudget,
      overBudgetCount: this.overBudgetCount,
      batchedUpdates: this.batchedUpdates,
      layoutReads: this.layoutReads,
    };
  }

  reset(): void {
    this.renderCount = 0;
    this.lastRenderMs = 0;
    this.maxRenderMs = 0;
    this.totalRenderMs = 0;
    this.overBudgetCount = 0;
    this.batchedUpdates = 0;
    this.layoutReads = 0;
    this.renderStart = undefined;
  }
}

// ---- F02: Large data sets ---------------------------------------------------

export const COPY_SAMPLING_METHODS = [
  'none',
  'uniform',
  'head-tail',
  'window',
] as const;

export type WarCopySamplingMethod = (typeof COPY_SAMPLING_METHODS)[number];

export interface WarCopyDataSummary {
  totalPoints: number;
  keptPoints: number;
  hiddenPoints: number;
  method: WarCopySamplingMethod;
  summarized: boolean;
  summaryText: string;
  windowStart: number;
  windowSize: number;
}

export interface LargeDataOptions {
  maxPoints: number;
  sampling: WarCopySamplingMethod;
  windowing?: boolean;
  windowStart?: number;
}

/**
 * Reduces a large array according to `maxPoints` and `sampling` / `windowing`
 * rules, returning both the kept items and an accessible summary of what was
 * hidden.
 *
 * Accuracy rules:
 * - `none`: keeps all items unless `windowing` is enabled.
 * - `uniform`: picks evenly spaced points including the first and last item.
 * - `head-tail`: preserves the first half and last half of `maxPoints`.
 * - `window`: slices `maxPoints` items starting at `windowStart`.
 */
export function summarizeLargeData<T>(
  items: readonly T[],
  options: LargeDataOptions,
): { items: T[]; summary: WarCopyDataSummary } {
  const totalPoints = items.length;
  const maxPoints =
    Number.isFinite(options.maxPoints) && options.maxPoints > 0
      ? Math.floor(options.maxPoints)
      : 0;
  const method: WarCopySamplingMethod =
    options.windowing && options.sampling === 'none'
      ? 'window'
      : options.sampling;
  const windowStart = Math.max(
    0,
    Math.min(
      totalPoints,
      Number.isFinite(options.windowStart)
        ? Math.floor(options.windowStart ?? 0)
        : 0,
    ),
  );

  if (
    totalPoints === 0 ||
    maxPoints === 0 ||
    totalPoints <= maxPoints ||
    method === 'none'
  ) {
    return {
      items: [...items],
      summary: {
        totalPoints,
        keptPoints: totalPoints,
        hiddenPoints: 0,
        method,
        summarized: false,
        summaryText: '',
        windowStart: 0,
        windowSize: totalPoints,
      },
    };
  }

  let kept: T[];
  if (method === 'window') {
    kept = items.slice(windowStart, windowStart + maxPoints);
  } else if (method === 'head-tail') {
    const head = Math.ceil(maxPoints / 2);
    const tail = Math.floor(maxPoints / 2);
    kept = [
      ...items.slice(0, head),
      ...(tail > 0 ? items.slice(totalPoints - tail) : []),
    ];
  } else {
    // uniform sampling preserving first and last points
    kept = [];
    if (maxPoints === 1) {
      kept.push(items[0]!);
    } else {
      const step = (totalPoints - 1) / (maxPoints - 1);
      for (let i = 0; i < maxPoints; i += 1) {
        const index = Math.min(totalPoints - 1, Math.round(i * step));
        kept.push(items[index]!);
      }
    }
  }

  const keptPoints = kept.length;
  const hiddenPoints = Math.max(0, totalPoints - keptPoints);
  const summaryText = `Showing ${keptPoints} of ${totalPoints} items (${hiddenPoints} hidden via ${method})`;

  return {
    items: kept,
    summary: {
      totalPoints,
      keptPoints,
      hiddenPoints,
      method,
      summarized: hiddenPoints > 0,
      summaryText,
      windowStart: method === 'window' ? windowStart : 0,
      windowSize: keptPoints,
    },
  };
}

/** Summarises a multi-line or very long string using the same accuracy rules. */
export function summarizeLargeText(
  text: string,
  options: LargeDataOptions,
): { text: string; summary: WarCopyDataSummary } {
  if (!text) {
    return {
      text: '',
      summary: {
        totalPoints: 0,
        keptPoints: 0,
        hiddenPoints: 0,
        method: options.sampling,
        summarized: false,
        summaryText: '',
        windowStart: 0,
        windowSize: 0,
      },
    };
  }
  const lines = text.split(/\r?\n/);
  if (lines.length > 1) {
    const { items, summary } = summarizeLargeData(lines, options);
    return { text: items.join('\n'), summary };
  }
  const maxPoints =
    Number.isFinite(options.maxPoints) && options.maxPoints > 0
      ? Math.floor(options.maxPoints)
      : 0;
  const method: WarCopySamplingMethod =
    options.windowing && options.sampling === 'none'
      ? 'window'
      : options.sampling;
  if (maxPoints === 0 || text.length <= maxPoints || method === 'none') {
    return {
      text,
      summary: {
        totalPoints: text.length,
        keptPoints: text.length,
        hiddenPoints: 0,
        method,
        summarized: false,
        summaryText: '',
        windowStart: 0,
        windowSize: text.length,
      },
    };
  }
  const start = Math.max(
    0,
    Math.min(text.length, Math.floor(options.windowStart ?? 0)),
  );
  let out: string;
  if (method === 'window') {
    out = text.slice(start, start + maxPoints);
  } else if (method === 'head-tail') {
    const head = Math.ceil(maxPoints / 2);
    const tail = Math.floor(maxPoints / 2);
    out = `${text.slice(0, head)}${tail > 0 ? text.slice(text.length - tail) : ''}`;
  } else {
    const chars: string[] = [];
    if (maxPoints === 1) {
      chars.push(text[0]!);
    } else {
      const step = (text.length - 1) / (maxPoints - 1);
      for (let i = 0; i < maxPoints; i += 1) {
        chars.push(text[Math.min(text.length - 1, Math.round(i * step))]!);
      }
    }
    out = chars.join('');
  }
  const hiddenPoints = Math.max(0, text.length - out.length);
  return {
    text: out,
    summary: {
      totalPoints: text.length,
      keptPoints: out.length,
      hiddenPoints,
      method,
      summarized: hiddenPoints > 0,
      summaryText: `Showing ${out.length} of ${text.length} characters (${hiddenPoints} hidden via ${method})`,
      windowStart: method === 'window' ? start : 0,
      windowSize: out.length,
    },
  };
}

// ---- F03: Incremental updates -----------------------------------------------

export interface WarCopyUpdatePatch {
  value?: string;
  label?: string;
  hint?: string;
  values?: readonly unknown[];
  rows?: readonly unknown[][];
  loading?: boolean;
  invalid?: boolean;
  partial?: boolean;
}

// ---- F04: Resource tracking and cleanup -------------------------------------

export class CopyResourceRegistry {
  private readonly cleanups = new Set<() => void>();

  track(cleanup: () => void): () => void {
    this.cleanups.add(cleanup);
    return () => {
      if (this.cleanups.delete(cleanup)) {
        cleanup();
      }
    };
  }

  get count(): number {
    return this.cleanups.size;
  }

  disposeAll(): void {
    for (const cleanup of [...this.cleanups]) {
      this.cleanups.delete(cleanup);
      try {
        cleanup();
      } catch {
        // cleanup must never throw during disconnect/destroy
      }
    }
  }
}

// ---- F05 & F09: Shared observers --------------------------------------------

export interface WarCopyObserverStats {
  resizeSubscribers: number;
  intersectionSubscribers: number;
  resizeObserverCount: number;
  intersectionObserverCount: number;
}

export interface WarCopyResizeDetail {
  width: number;
  height: number;
  compact: boolean;
}

type ResizeCallback = (size: { width: number; height: number }) => void;
type IntersectionCallback = (visible: boolean) => void;

class SharedObserverPools {
  private resizeObserver: ResizeObserver | undefined;
  private readonly resizeCallbacks = new Map<Element, ResizeCallback>();

  private intersectionObserver: IntersectionObserver | undefined;
  private readonly intersectionCallbacks = new Map<
    Element,
    IntersectionCallback
  >();

  observeResize(element: Element, callback: ResizeCallback): () => void {
    this.resizeCallbacks.set(element, callback);
    if (!this.resizeObserver && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const cb = this.resizeCallbacks.get(entry.target);
          if (!cb) continue;
          const width = entry.contentRect?.width ?? 0;
          const height = entry.contentRect?.height ?? 0;
          cb({ width, height });
        }
      });
    }
    this.resizeObserver?.observe(element);
    return () => {
      this.resizeCallbacks.delete(element);
      this.resizeObserver?.unobserve(element);
      if (this.resizeCallbacks.size === 0) {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
      }
    };
  }

  observeIntersection(
    element: Element,
    callback: IntersectionCallback,
  ): () => void {
    this.intersectionCallbacks.set(element, callback);
    if (
      !this.intersectionObserver &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const cb = this.intersectionCallbacks.get(entry.target);
          cb?.(entry.isIntersecting);
        }
      });
    } else if (typeof IntersectionObserver === 'undefined') {
      callback(true);
    }
    this.intersectionObserver?.observe(element);
    return () => {
      this.intersectionCallbacks.delete(element);
      this.intersectionObserver?.unobserve(element);
      if (this.intersectionCallbacks.size === 0) {
        this.intersectionObserver?.disconnect();
        this.intersectionObserver = undefined;
      }
    };
  }

  stats(): WarCopyObserverStats {
    return {
      resizeSubscribers: this.resizeCallbacks.size,
      intersectionSubscribers: this.intersectionCallbacks.size,
      resizeObserverCount: this.resizeObserver ? 1 : 0,
      intersectionObserverCount: this.intersectionObserver ? 1 : 0,
    };
  }
}

export const sharedCopyObservers = new SharedObserverPools();

export function getSharedCopyObserverStats(): WarCopyObserverStats {
  return sharedCopyObservers.stats();
}

// ---- F06: Lazy loading of features ------------------------------------------

export type WarCopyFeatureState = 'idle' | 'loading' | 'loaded' | 'fallback';

export interface WarCopyLazyLoadDetail {
  feature: string;
  state: WarCopyFeatureState;
  error?: unknown;
}

export interface WarCopyLazyFeatureResult {
  loaded: boolean;
  fallback: boolean;
  module?: unknown;
  error?: unknown;
}

export class CopyLazyFeatureManager {
  private readonly states = new Map<string, WarCopyFeatureState>();
  private readonly loaded = new Map<string, unknown>();
  private readonly inflight = new Map<
    string,
    Promise<WarCopyLazyFeatureResult>
  >();

  getState(feature: string): WarCopyFeatureState {
    return this.states.get(feature) ?? 'idle';
  }

  getAllStates(): Record<string, WarCopyFeatureState> {
    return Object.fromEntries(this.states.entries());
  }

  async load(
    feature: string,
    loader: (name: string) => Promise<unknown>,
    onStateChange?: (detail: WarCopyLazyLoadDetail) => void,
  ): Promise<WarCopyLazyFeatureResult> {
    if (this.loaded.has(feature)) {
      return {
        loaded: true,
        fallback: false,
        module: this.loaded.get(feature),
      };
    }
    const existing = this.inflight.get(feature);
    if (existing) return existing;

    this.states.set(feature, 'loading');
    onStateChange?.({ feature, state: 'loading' });

    const task = Promise.resolve()
      .then(() => loader(feature))
      .then((mod): WarCopyLazyFeatureResult => {
        this.loaded.set(feature, mod);
        this.states.set(feature, 'loaded');
        onStateChange?.({ feature, state: 'loaded' });
        return { loaded: true, fallback: false, module: mod };
      })
      .catch((error: unknown): WarCopyLazyFeatureResult => {
        this.states.set(feature, 'fallback');
        onStateChange?.({ feature, state: 'fallback', error });
        return { loaded: false, fallback: true, error };
      })
      .finally(() => {
        this.inflight.delete(feature);
      });

    this.inflight.set(feature, task);
    return task;
  }

  reset(): void {
    this.states.clear();
    this.loaded.clear();
    this.inflight.clear();
  }
}

/** Default built-in lazy feature loader for rare optional copy-button features. */
export function defaultLazyFeatureLoader(
  feature: string,
): Promise<{ name: string; ready: boolean }> {
  const known = new Set(['export', 'formatter', 'diagnostics', 'preview-rich']);
  if (!known.has(feature)) {
    return Promise.reject(new Error(`Unknown lazy feature: ${feature}`));
  }
  return Promise.resolve({ name: feature, ready: true });
}

// ---- F07: Error boundaries and recovery -------------------------------------

export interface WarCopyErrorBoundaryState {
  hasError: boolean;
  source: string;
  message: string;
  error?: unknown;
  lastGoodValue: string;
  retryCount: number;
  timestamp: number;
}

export interface WarCopyBoundaryErrorDetail {
  source: string;
  message: string;
  error?: unknown;
  lastGoodValue: string;
  retryCount: number;
}

export function createInitialErrorBoundaryState(): WarCopyErrorBoundaryState {
  return {
    hasError: false,
    source: '',
    message: '',
    lastGoodValue: '',
    retryCount: 0,
    timestamp: 0,
  };
}

// ---- F08: Data state validation ---------------------------------------------

export type WarCopyDataState =
  'ready' | 'empty' | 'loading' | 'partial' | 'invalid';

/**
 * Safely validates arbitrary input without ever throwing on null, undefined,
 * NaN, Infinity or extreme values.
 */
export function validateCopyInput(value: unknown): {
  valid: boolean;
  empty: boolean;
  text: string;
  reason?: string;
} {
  if (value === null || value === undefined) {
    return { valid: true, empty: true, text: '' };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return {
        valid: false,
        empty: false,
        text: '',
        reason: 'Non-finite number',
      };
    }
    return { valid: true, empty: false, text: String(value) };
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return { valid: true, empty: trimmed.length === 0, text: value };
  }
  if (typeof value === 'boolean' || typeof value === 'bigint') {
    return { valid: true, empty: false, text: String(value) };
  }
  try {
    const serialized = JSON.stringify(value);
    if (serialized === undefined) {
      return {
        valid: false,
        empty: false,
        text: '',
        reason: 'Unserializable value',
      };
    }
    return {
      valid: true,
      empty: serialized === '{}' || serialized === '[]',
      text: serialized,
    };
  } catch {
    return {
      valid: false,
      empty: false,
      text: '',
      reason: 'Circular or invalid object',
    };
  }
}

// ---- F10: Test hooks and event log ------------------------------------------

export interface WarCopyEventLogEntry {
  seq: number;
  type: string;
  timestamp: number;
  detail: unknown;
}

export class CopyEventLog {
  private readonly entries: WarCopyEventLogEntry[] = [];
  private seq = 0;

  constructor(private readonly maxEntries = 100) {}

  record(type: string, timestamp: number, detail: unknown): void {
    this.seq += 1;
    this.entries.push({ seq: this.seq, type, timestamp, detail });
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }
  }

  list(): readonly WarCopyEventLogEntry[] {
    return [...this.entries];
  }

  clear(): void {
    this.entries.length = 0;
  }
}

export interface WarCopyStateSnapshot {
  state: 'idle' | 'success' | 'error';
  dataState: WarCopyDataState;
  valueLength: number;
  count: number;
  disabled: boolean;
  softDisabled: boolean;
  loading: boolean;
  invalid: boolean;
  empty: boolean;
  paused: boolean;
  compact: boolean;
  error: string | undefined;
  errorState: WarCopyErrorBoundaryState;
  perf: WarCopyPerfMetrics;
  dataSummary: WarCopyDataSummary | undefined;
  featureStates: Record<string, WarCopyFeatureState>;
  activeResources: number;
}

// ---- F11: Deterministic output and fake time --------------------------------

export interface WarCopyClock {
  now(): number;
  setTimeout(callback: () => void, ms: number): ReturnType<typeof setTimeout>;
  clearTimeout(id: ReturnType<typeof setTimeout>): void;
}

export interface WarCopyFakeClock extends WarCopyClock {
  advance(ms: number): void;
  setTime(ms: number): void;
  pendingCount(): number;
  reset(): void;
}

interface ScheduledTask {
  id: number;
  at: number;
  callback: () => void;
}

/**
 * Deterministic in-memory clock for repeatable tests of feedback lifetimes,
 * tooltip delays, debounce and timestamps across engines and time zones.
 */
export function createCopyFakeClock(
  initialMs = 1_700_000_000_000,
): WarCopyFakeClock {
  let current = initialMs;
  let nextId = 1;
  const tasks = new Map<number, ScheduledTask>();

  const runDue = (): void => {
    while (true) {
      let earliest: ScheduledTask | undefined;
      for (const task of tasks.values()) {
        if (task.at <= current) {
          if (
            !earliest ||
            task.at < earliest.at ||
            (task.at === earliest.at && task.id < earliest.id)
          ) {
            earliest = task;
          }
        }
      }
      if (!earliest) break;
      tasks.delete(earliest.id);
      earliest.callback();
    }
  };

  return {
    now: () => current,
    setTimeout(callback, ms) {
      const id = nextId++;
      const delay = Math.max(0, Number.isFinite(ms) ? ms : 0);
      tasks.set(id, { id, at: current + delay, callback });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    advance(ms) {
      const delta = Math.max(0, Number.isFinite(ms) ? ms : 0);
      current += delta;
      runDue();
    },
    setTime(ms) {
      current = Number.isFinite(ms) ? ms : current;
      runDue();
    },
    pendingCount: () => tasks.size,
    reset() {
      current = initialMs;
      tasks.clear();
    },
  };
}

export const SYSTEM_CLOCK: WarCopyClock = {
  now: () =>
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now(),
  setTimeout: (cb, ms) => globalThis.setTimeout(cb, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id),
};

/** Formats a numeric counter deterministically for a fixed locale. */
export function formatDeterministicCount(
  count: number,
  fixedLocale?: string,
): string {
  if (count > 999) return '999+';
  if (!fixedLocale) return String(count);
  try {
    return new Intl.NumberFormat(fixedLocale, {
      useGrouping: false,
    }).format(count);
  } catch {
    return String(count);
  }
}

/** Formats a UTC ISO-like timestamp deterministically regardless of host timezone. */
export function formatDeterministicTimestamp(
  ms: number,
  fixedLocale?: string,
): string {
  const safeMs = Number.isFinite(ms) ? ms : 0;
  const date = new Date(safeMs);
  if (!fixedLocale) return date.toISOString();
  try {
    return new Intl.DateTimeFormat(fixedLocale, {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

// ---- F12: Visual regression and diagnostics ---------------------------------

export interface WarCopyReferenceState {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly attributes: Readonly<Record<string, string | boolean>>;
  readonly seed: number;
}

/**
 * Curated gallery of reference states for visual regression, theme checks and
 * automated accessibility audits.
 */
export const COPY_BUTTON_REFERENCE_STATES: readonly WarCopyReferenceState[] =
  Object.freeze<readonly WarCopyReferenceState[]>([
    {
      id: 'default',
      label: 'Default',
      description: 'Idle copy button with default label and icon.',
      attributes: { value: 'hello-warui' },
      seed: 101,
    },
    {
      id: 'icon-only',
      label: 'Icon only',
      description: 'Compact icon-only trigger with accessible label.',
      attributes: {
        value: 'hello-warui',
        'icon-only': true,
        label: 'Copy token',
      },
      seed: 102,
    },
    {
      id: 'loading',
      label: 'Loading',
      description: 'Pending async copy with spinner and aria-busy.',
      attributes: { value: 'hello-warui', loading: true },
      seed: 103,
    },
    {
      id: 'disabled',
      label: 'Disabled',
      description: 'Disabled button removed from tab order.',
      attributes: { value: 'hello-warui', disabled: true },
      seed: 104,
    },
    {
      id: 'soft-disabled',
      label: 'Soft disabled',
      description: 'Focusable button that explains why copying is blocked.',
      attributes: {
        value: 'hello-warui',
        'soft-disabled': true,
        'disabled-reason': 'Read-only mode',
        'show-reason': true,
      },
      seed: 105,
    },
    {
      id: 'empty',
      label: 'Empty data',
      description: 'Empty state with guidance on what to do next.',
      attributes: {
        value: '',
        'disable-when-empty': true,
        'empty-content': 'Add text to enable copying',
        'show-reason': true,
      },
      seed: 106,
    },
    {
      id: 'invalid',
      label: 'Invalid data',
      description: 'Invalid value state with recovery guidance.',
      attributes: {
        value: 'bad-input',
        invalid: true,
        'invalid-content': 'Fix the invalid value before copying',
      },
      seed: 107,
    },
    {
      id: 'partial',
      label: 'Partial data',
      description: 'Partial dataset ready with summary notice.',
      attributes: {
        value: 'partial-chunk',
        partial: true,
      },
      seed: 108,
    },
    {
      id: 'compact',
      label: 'Compact container',
      description: 'Narrow container mode hiding secondary detail.',
      attributes: {
        value: 'hello-warui',
        hint: 'Cmd+C',
        'resize-mode': 'compact',
      },
      seed: 109,
    },
    {
      id: 'with-hint-count',
      label: 'Hint and count',
      description: 'Button displaying keyboard hint and copy count.',
      attributes: {
        value: 'hello-warui',
        hint: 'Ctrl+C',
        'show-count': true,
      },
      seed: 110,
    },
    {
      id: 'outlined-pill',
      label: 'Outlined pill',
      description: 'Outlined variant with pill shape.',
      attributes: {
        value: 'hello-warui',
        variant: 'outlined',
        shape: 'pill',
      },
      seed: 111,
    },
    {
      id: 'rtl',
      label: 'Right-to-left',
      description: 'RTL layout direction check.',
      attributes: {
        value: 'hello-warui',
        dir: 'rtl',
        hint: 'Ctrl+C',
      },
      seed: 112,
    },
  ]);

export interface WarCopyDiagnosticsReport {
  readonly localOnly: true;
  readonly generatedAt: number;
  readonly seed: number;
  readonly state: WarCopyStateSnapshot;
  readonly perf: WarCopyPerfMetrics;
  readonly observers: WarCopyObserverStats;
  readonly warnings: readonly string[];
  readonly recentEvents: readonly WarCopyEventLogEntry[];
  readonly referenceStateCount: number;
}

/** Deterministic PRNG (mulberry32) so failing diagnostic seeds can be replayed. */
export function createCopySeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
