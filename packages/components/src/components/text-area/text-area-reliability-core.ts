import type { WarTextAreaEventSource } from './text-area-helpers.js';


// ---------------------------------------------------------------------------
// F01 — Rendering Cost & Frame Budget
// ---------------------------------------------------------------------------

/** Default documented frame budget in milliseconds (16 ms ~ 60 fps). */
export const DEFAULT_RENDER_BUDGET_MS = 16;

export interface WarTextAreaPerfMetrics {
  readonly renderBudgetMs: number;
  readonly lastRenderMs: number;
  readonly avgRenderMs: number;
  readonly maxRenderMs: number;
  readonly renderCount: number;
  readonly overBudgetCount: number;
  readonly layoutReadCount: number;
  readonly batchedUpdates: number;
  readonly yieldedFrames: number;
  readonly withinBudget: boolean;
}

export interface WarTextAreaPerfTracker {
  lastRenderMs: number;
  totalRenderMs: number;
  maxRenderMs: number;
  renderCount: number;
  overBudgetCount: number;
  layoutReadCount: number;
  batchedUpdates: number;
  yieldedFrames: number;
}

/** Creates an isolated per-instance performance tracker. */
export function createPerfTracker(): WarTextAreaPerfTracker {
  return {
    lastRenderMs: 0,
    totalRenderMs: 0,
    maxRenderMs: 0,
    renderCount: 0,
    overBudgetCount: 0,
    layoutReadCount: 0,
    batchedUpdates: 0,
    yieldedFrames: 0,
  };
}

/** Normalizes a configured frame budget in milliseconds. */
export function normalizeRenderBudget(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) && num > 0 ? num : DEFAULT_RENDER_BUDGET_MS;
}

/** Records one render sample against the active frame budget. */
export function recordRenderSample(
  tracker: WarTextAreaPerfTracker,
  durationMs: number,
  budgetMs: number,
): boolean {
  const safeDuration =
    Number.isFinite(durationMs) && durationMs >= 0 ? durationMs : 0;
  tracker.lastRenderMs = safeDuration;
  tracker.totalRenderMs += safeDuration;
  if (safeDuration > tracker.maxRenderMs) {
    tracker.maxRenderMs = safeDuration;
  }
  tracker.renderCount += 1;
  const over = safeDuration > budgetMs;
  if (over) tracker.overBudgetCount += 1;
  return !over;
}

/** Builds a readonly metrics snapshot from a mutable tracker. */
export function snapshotPerfMetrics(
  tracker: WarTextAreaPerfTracker,
  budgetMs: number,
): WarTextAreaPerfMetrics {
  const effectiveBudget = normalizeRenderBudget(budgetMs);
  const avgRenderMs =
    tracker.renderCount > 0 ? tracker.totalRenderMs / tracker.renderCount : 0;
  return {
    renderBudgetMs: effectiveBudget,
    lastRenderMs: Math.round(tracker.lastRenderMs * 1000) / 1000,
    avgRenderMs: Math.round(avgRenderMs * 1000) / 1000,
    maxRenderMs: Math.round(tracker.maxRenderMs * 1000) / 1000,
    renderCount: tracker.renderCount,
    overBudgetCount: tracker.overBudgetCount,
    layoutReadCount: tracker.layoutReadCount,
    batchedUpdates: tracker.batchedUpdates,
    yieldedFrames: tracker.yieldedFrames,
    withinBudget: tracker.lastRenderMs <= effectiveBudget,
  };
}

// ---------------------------------------------------------------------------
// F02 — Large Data Sets (Aggregation, Sampling & Windowing)
// ---------------------------------------------------------------------------

export type WarTextAreaSamplingMode =
  | 'none'
  | 'head-tail'
  | 'stride'
  | 'summary';

export const DEFAULT_LARGE_DATA_THRESHOLD = 50_000;

export interface WarTextAreaLargeDataSummary {
  readonly totalChars: number;
  readonly totalLines: number;
  readonly shownChars: number;
  readonly shownLines: number;
  readonly hiddenChars: number;
  readonly hiddenLines: number;
  readonly method: WarTextAreaSamplingMode | 'windowing';
  readonly summarized: boolean;
  readonly previewText: string;
  readonly windowStartOffset: number;
  readonly windowEndOffset: number;
  readonly accuracyRule: string;
}

/** Normalizes the `sampling` attribute/property value. */
export function normalizeSamplingMode(value: unknown): WarTextAreaSamplingMode {
  if (
    value === 'head-tail' ||
    value === 'stride' ||
    value === 'summary' ||
    value === 'none'
  ) {
    return value;
  }
  return 'none';
}

function countLinesFast(text: string): number {
  if (!text) return 0;
  let count = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) count += 1;
  }
  return count;
}

/**
 * Summarises, samples, or windows large text for auxiliary rendering layers
 * (gutter, highlights, previews) while reporting exact hidden counts and rules.
 */
export function summarizeLargeText(
  text: string,
  options: {
    maxPoints?: number;
    sampling?: WarTextAreaSamplingMode;
    windowing?: boolean;
    anchorOffset?: number;
  } = {},
): WarTextAreaLargeDataSummary {
  const safeText = typeof text === 'string' ? text : '';
  const totalChars = safeText.length;
  const totalLines = countLinesFast(safeText);
  const rawMax = options.maxPoints;
  const hasExplicitMax =
    typeof rawMax === 'number' && Number.isFinite(rawMax) && rawMax > 0;
  const limit = hasExplicitMax
    ? Math.max(1, Math.floor(rawMax))
    : DEFAULT_LARGE_DATA_THRESHOLD;

  const requestedSampling = normalizeSamplingMode(options.sampling);
  const useWindowing = Boolean(options.windowing);

  const needsReduction =
    totalChars > limit ||
    (hasExplicitMax && totalLines > limit) ||
    (requestedSampling !== 'none' && totalChars > limit);

  if (totalChars === 0 || (!needsReduction && !useWindowing)) {
    return {
      totalChars,
      totalLines,
      shownChars: totalChars,
      shownLines: totalLines,
      hiddenChars: 0,
      hiddenLines: 0,
      method: useWindowing ? 'windowing' : requestedSampling,
      summarized: false,
      previewText: safeText,
      windowStartOffset: 0,
      windowEndOffset: totalChars,
      accuracyRule:
        'Exact mode: all characters and lines are rendered without reduction.',
    };
  }

  if (useWindowing && totalChars <= limit) {
    return {
      totalChars,
      totalLines,
      shownChars: totalChars,
      shownLines: totalLines,
      hiddenChars: 0,
      hiddenLines: 0,
      method: 'windowing',
      summarized: false,
      previewText: safeText,
      windowStartOffset: 0,
      windowEndOffset: totalChars,
      accuracyRule:
        'Windowing enabled: full dataset fits within maxPoints budget.',
    };
  }

  const effectiveMethod: WarTextAreaSamplingMode | 'windowing' = useWindowing
    ? 'windowing'
    : requestedSampling === 'none'
      ? 'windowing'
      : requestedSampling;

  if (effectiveMethod === 'head-tail') {
    const half = Math.max(1, Math.floor(limit / 2));
    const head = safeText.slice(0, half);
    const tail = safeText.slice(Math.max(half, totalChars - (limit - half)));
    const previewText = `${head}\n…\n${tail}`;
    const shownChars = Math.min(totalChars, limit);
    const shownLines = Math.min(totalLines, countLinesFast(previewText));
    return {
      totalChars,
      totalLines,
      shownChars,
      shownLines,
      hiddenChars: Math.max(0, totalChars - shownChars),
      hiddenLines: Math.max(0, totalLines - shownLines),
      method: 'head-tail',
      summarized: true,
      previewText,
      windowStartOffset: 0,
      windowEndOffset: totalChars,
      accuracyRule:
        'Head-tail sampling preserves the leading and trailing slices up to maxPoints.',
    };
  }

  if (effectiveMethod === 'stride') {
    const step = Math.max(1, Math.ceil(totalChars / limit));
    let out = '';
    for (let i = 0; i < totalChars && out.length < limit; i += step) {
      out += safeText[i] ?? '';
    }
    const shownChars = out.length;
    const shownLines = Math.min(totalLines, countLinesFast(out));
    return {
      totalChars,
      totalLines,
      shownChars,
      shownLines,
      hiddenChars: Math.max(0, totalChars - shownChars),
      hiddenLines: Math.max(0, totalLines - shownLines),
      method: 'stride',
      summarized: true,
      previewText: out,
      windowStartOffset: 0,
      windowEndOffset: totalChars,
      accuracyRule:
        'Uniform stride sampling selects every Nth character to bound DOM work.',
    };
  }

  if (effectiveMethod === 'summary') {
    const sampleSize = Math.min(limit, Math.min(240, totalChars));
    const previewText = safeText.slice(0, sampleSize);
    const shownLines = Math.min(totalLines, countLinesFast(previewText));
    return {
      totalChars,
      totalLines,
      shownChars: sampleSize,
      shownLines,
      hiddenChars: Math.max(0, totalChars - sampleSize),
      hiddenLines: Math.max(0, totalLines - shownLines),
      method: 'summary',
      summarized: true,
      previewText,
      windowStartOffset: 0,
      windowEndOffset: sampleSize,
      accuracyRule:
        'Aggregate summary reports exact total counts while rendering a short excerpt.',
    };
  }

  // Default: windowing centered around anchorOffset
  const anchor = Math.max(
    0,
    Math.min(totalChars, Math.floor(options.anchorOffset ?? 0)),
  );
  const halfWin = Math.floor(limit / 2);
  let start = Math.max(0, anchor - halfWin);
  const end = Math.min(totalChars, start + limit);
  if (end - start < limit) {
    start = Math.max(0, end - limit);
  }
  const slice = safeText.slice(start, end);
  const shownChars = slice.length;
  const shownLines = Math.min(totalLines, countLinesFast(slice));
  return {
    totalChars,
    totalLines,
    shownChars,
    shownLines,
    hiddenChars: Math.max(0, totalChars - shownChars),
    hiddenLines: Math.max(0, totalLines - shownLines),
    method: 'windowing',
    summarized: true,
    previewText: slice,
    windowStartOffset: start,
    windowEndOffset: end,
    accuracyRule:
      'Viewport/caret windowing renders only maxPoints characters around the active position.',
  };
}

/** Windows a line list around `anchorLineIndex` when line count exceeds `maxLines`. */
export function windowLineSlice<T>(
  lines: readonly T[],
  maxLines: number,
  anchorLineIndex = 0,
): {
  readonly items: readonly T[];
  readonly startIndex: number;
  readonly endIndex: number;
  readonly total: number;
  readonly windowed: boolean;
} {
  const total = lines.length;
  if (maxLines <= 0 || total <= maxLines) {
    return {
      items: lines,
      startIndex: 0,
      endIndex: total,
      total,
      windowed: false,
    };
  }
  const safeAnchor = Math.max(0, Math.min(total - 1, anchorLineIndex));
  const half = Math.floor(maxLines / 2);
  let startIndex = Math.max(0, safeAnchor - half);
  const endIndex = Math.min(total, startIndex + maxLines);
  if (endIndex - startIndex < maxLines) {
    startIndex = Math.max(0, endIndex - maxLines);
  }
  return {
    items: lines.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    total,
    windowed: true,
  };
}

// ---------------------------------------------------------------------------
// F03 — Incremental Updates & Animation
// ---------------------------------------------------------------------------

export interface WarTextAreaIncrementalUpdate {
  readonly value?: string;
  readonly append?: string;
  readonly start?: number;
  readonly end?: number;
  readonly text?: string;
  readonly source?: WarTextAreaEventSource;
}

export interface WarTextAreaIncrementalDiff {
  readonly start: number;
  readonly end: number;
  readonly inserted: string;
  readonly changed: boolean;
}

/** Computes the minimal changed range between two strings. */
export function computeIncrementalDiff(
  prev: string,
  next: string,
): WarTextAreaIncrementalDiff {
  if (prev === next) {
    return { start: 0, end: 0, inserted: '', changed: false };
  }
  let start = 0;
  const minLen = Math.min(prev.length, next.length);
  while (start < minLen && prev.charCodeAt(start) === next.charCodeAt(start)) {
    start += 1;
  }
  let prevEnd = prev.length;
  let nextEnd = next.length;
  while (
    prevEnd > start &&
    nextEnd > start &&
    prev.charCodeAt(prevEnd - 1) === next.charCodeAt(nextEnd - 1)
  ) {
    prevEnd -= 1;
    nextEnd -= 1;
  }
  return {
    start,
    end: nextEnd,
    inserted: next.slice(start, nextEnd),
    changed: true,
  };
}

/** Applies a string or structured incremental patch to `current`. */
export function applyIncrementalPatch(
  current: string,
  patch: string | WarTextAreaIncrementalUpdate,
): string {
  if (typeof patch === 'string') return patch;
  if (typeof patch.value === 'string') return patch.value;
  if (typeof patch.append === 'string') return `${current}${patch.append}`;
  if (typeof patch.text === 'string') {
    const start = Math.max(0, Math.min(current.length, patch.start ?? current.length));
    const end = Math.max(start, Math.min(current.length, patch.end ?? start));
    return `${current.slice(0, start)}${patch.text}${current.slice(end)}`;
  }
  return current;
}

// ---------------------------------------------------------------------------
// F05 — Shared Observers & Formatter Cache (Many Instances)
// ---------------------------------------------------------------------------

interface ObserverBucket {
  resizeObserver: ResizeObserver | null;
  resizeCallbacks: Map<Element, (entry?: ResizeObserverEntry) => void>;
  intersectionObserver: IntersectionObserver | null;
  intersectionCallbacks: Map<Element, (visible: boolean) => void>;
}

const bucketsByDoc = new WeakMap<Document, ObserverBucket>();

function getBucket(doc: Document): ObserverBucket {
  let bucket = bucketsByDoc.get(doc);
  if (!bucket) {
    bucket = {
      resizeObserver: null,
      resizeCallbacks: new Map(),
      intersectionObserver: null,
      intersectionCallbacks: new Map(),
    };
    bucketsByDoc.set(doc, bucket);
  }
  return bucket;
}

/** Subscribes an element to the document-shared `ResizeObserver`. */
export function observeSharedResize(
  el: Element,
  callback: (entry?: ResizeObserverEntry) => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') {
    return () => {};
  }
  const doc = el.ownerDocument;
  const bucket = getBucket(doc);
  if (!bucket.resizeObserver) {
    bucket.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cb = bucket.resizeCallbacks.get(entry.target);
        if (cb) cb(entry);
      }
    });
  }
  bucket.resizeCallbacks.set(el, callback);
  bucket.resizeObserver.observe(el);
  return () => {
    bucket.resizeCallbacks.delete(el);
    bucket.resizeObserver?.unobserve(el);
    if (bucket.resizeCallbacks.size === 0) {
      bucket.resizeObserver?.disconnect();
      bucket.resizeObserver = null;
    }
  };
}

/** Subscribes an element to the document-shared `IntersectionObserver`. */
export function observeSharedIntersection(
  el: Element,
  callback: (visible: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    callback(true);
    return () => {};
  }
  const doc = el.ownerDocument;
  const bucket = getBucket(doc);
  if (!bucket.intersectionObserver) {
    bucket.intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const cb = bucket.intersectionCallbacks.get(entry.target);
        if (cb) cb(entry.isIntersecting || entry.intersectionRatio > 0);
      }
    });
  }
  bucket.intersectionCallbacks.set(el, callback);
  bucket.intersectionObserver.observe(el);
  return () => {
    bucket.intersectionCallbacks.delete(el);
    bucket.intersectionObserver?.unobserve(el);
    if (bucket.intersectionCallbacks.size === 0) {
      bucket.intersectionObserver?.disconnect();
      bucket.intersectionObserver = null;
    }
  };
}

export interface WarTextAreaSharedObserverStats {
  readonly resizeObserverCount: number;
  readonly intersectionObserverCount: number;
  readonly observedResizeTargets: number;
  readonly observedIntersectionTargets: number;
  readonly cachedFormatterCount: number;
}

const MAX_FORMATTER_CACHE = 64;
const formatterCache = new Map<string, unknown>();

function rememberFormatter<T>(key: string, create: () => T): T {
  if (formatterCache.has(key)) {
    return formatterCache.get(key) as T;
  }
  if (formatterCache.size >= MAX_FORMATTER_CACHE) {
    const oldest = formatterCache.keys().next().value;
    if (oldest !== undefined) formatterCache.delete(oldest);
  }
  const instance = create();
  formatterCache.set(key, instance);
  return instance;
}

/** Returns a shared cached `Intl.NumberFormat` instance. */
export function getSharedNumberFormatter(
  locale: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `num:${locale}:${options ? JSON.stringify(options) : ''}`;
  return rememberFormatter(
    key,
    () => new Intl.NumberFormat(locale, options),
  );
}

/** Returns a shared cached `Intl.PluralRules` instance. */
export function getSharedPluralRules(
  locale: string,
  options?: Intl.PluralRulesOptions,
): Intl.PluralRules {
  const key = `pl:${locale}:${options ? JSON.stringify(options) : ''}`;
  return rememberFormatter(
    key,
    () => new Intl.PluralRules(locale, options),
  );
}

/** Reports active shared observer counts for a `Document`. */
export function getSharedObserverStats(
  doc: Document = globalThis.document,
): WarTextAreaSharedObserverStats {
  const bucket = doc ? bucketsByDoc.get(doc) : undefined;
  return {
    resizeObserverCount: bucket?.resizeObserver ? 1 : 0,
    intersectionObserverCount: bucket?.intersectionObserver ? 1 : 0,
    observedResizeTargets: bucket?.resizeCallbacks.size ?? 0,
    observedIntersectionTargets: bucket?.intersectionCallbacks.size ?? 0,
    cachedFormatterCount: formatterCache.size,
  };
}

// ---------------------------------------------------------------------------
// F06 — Lazy Feature Loading
// ---------------------------------------------------------------------------

export type WarTextAreaLazyFeature =
  | 'editing'
  | 'collaboration'
  | 'import-export'
  | 'diagnostics';

export interface WarTextAreaLazyFeatureStatus {
  readonly feature: WarTextAreaLazyFeature;
  readonly status: 'idle' | 'loading' | 'loaded' | 'error';
  readonly error?: string;
}

/** Loads an optional heavy feature module via dynamic `import()`. */
export async function loadTextAreaFeatureModule(
  feature: WarTextAreaLazyFeature,
  customLoader?: (feature: string) => Promise<unknown>,
): Promise<unknown> {
  if (typeof customLoader === 'function') {
    return customLoader(feature);
  }
  switch (feature) {
    case 'editing':
      return import('./text-area-editing-helpers.js');
    case 'collaboration':
      return import('./text-area-collaboration-helpers.js');
    case 'import-export':
      return import('./text-area-i18n-helpers.js');
    case 'diagnostics':
      return import('./text-area-reliability-helpers.js');
  }
}

// ---------------------------------------------------------------------------
// F07 — Error Boundaries & Recovery
// ---------------------------------------------------------------------------

export interface WarTextAreaErrorBoundaryState {
  readonly hasError: boolean;
  readonly source: string;
  readonly message: string;
  readonly recoverable: boolean;
  readonly timestamp: number;
  readonly lastGoodValue: string;
  readonly retryCount: number;
}

/** Formats an unknown thrown value into a safe user-facing message. */
export function formatBoundaryError(err: unknown): string {
  if (err instanceof Error && err.message.trim()) return err.message.trim();
  if (typeof err === 'string' && err.trim()) return err.trim();
  return 'Unexpected component error';
}

// ---------------------------------------------------------------------------
// F08 — Safe Input Sanitization
// ---------------------------------------------------------------------------

/** Safely normalizes arbitrary external `value` assignments without throwing. */
export function sanitizeTextAreaValueInput(raw: unknown): {
  value: string;
  invalidReason: string | null;
} {
  if (raw === null || raw === undefined) {
    return { value: '', invalidReason: null };
  }
  if (typeof raw === 'string') {
    return { value: raw, invalidReason: null };
  }
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      return { value: '', invalidReason: 'Non-finite numeric value' };
    }
    return { value: String(raw), invalidReason: null };
  }
  return {
    value: '',
    invalidReason: 'Unsupported non-string value',
  };
}

/** Safely validates a numeric constraint such as `maxPoints` or `rows`. */
export function sanitizeNumericConstraint(raw: unknown): {
  value: number | undefined;
  invalidReason: string | null;
} {
  if (raw === null || raw === undefined || raw === '') {
    return { value: undefined, invalidReason: null };
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    return { value: undefined, invalidReason: 'Invalid negative or NaN limit' };
  }
  return { value: num, invalidReason: null };
}

// ---------------------------------------------------------------------------
// F09 — Resize & Container Responsiveness
// ---------------------------------------------------------------------------

export type WarTextAreaResizeMode = 'auto' | 'observer' | 'compact' | 'none';
export type WarTextAreaContainerTier = 'compact' | 'medium' | 'full';

export interface WarTextAreaContainerSize {
  readonly width: number;
  readonly height: number;
  readonly tier: WarTextAreaContainerTier;
  readonly hidden: boolean;
}

export const DEFAULT_COMPACT_WIDTH_PX = 280;
export const DEFAULT_MEDIUM_WIDTH_PX = 480;

/** Normalizes `resizeMode` attribute/property values. */
export function normalizeResizeMode(value: unknown): WarTextAreaResizeMode {
  if (
    value === 'auto' ||
    value === 'observer' ||
    value === 'compact' ||
    value === 'none'
  ) {
    return value;
  }
  return 'auto';
}

/** Parses `minSize` strings such as `'280'`, `'280px'`, or `'280px 120px'`. */
export function parseMinSizeConstraint(minSize: string | undefined): {
  minWidthPx: number;
  minHeightPx: number;
} {
  const raw = (minSize ?? '').trim();
  if (!raw) {
    return { minWidthPx: DEFAULT_COMPACT_WIDTH_PX, minHeightPx: 0 };
  }
  const parts = raw.split(/[\sx,]+/i).filter(Boolean);
  const parsePx = (token: string | undefined, fallback: number): number => {
    if (!token) return fallback;
    const n = Number.parseFloat(token);
    if (!Number.isFinite(n) || n < 0) return fallback;
    if (token.toLowerCase().endsWith('rem')) return n * 16;
    return n;
  };
  return {
    minWidthPx: parsePx(parts[0], DEFAULT_COMPACT_WIDTH_PX),
    minHeightPx: parsePx(parts[1], 0),
  };
}

/** Maps a container width to a responsive layout tier. */
export function resolveContainerTier(
  width: number,
  minWidthPx = DEFAULT_COMPACT_WIDTH_PX,
): WarTextAreaContainerTier {
  if (width <= 0) return 'compact';
  const compactThreshold = Math.max(120, minWidthPx);
  if (width < compactThreshold) return 'compact';
  if (width < Math.max(compactThreshold + 120, DEFAULT_MEDIUM_WIDTH_PX)) {
    return 'medium';
  }
  return 'full';
}

// ---------------------------------------------------------------------------
// F10 — Test Hooks & Event Log
// ---------------------------------------------------------------------------

export const MAX_EVENT_LOG_ENTRIES = 50;

export interface WarTextAreaEventLogEntry {
  readonly seq: number;
  readonly name: string;
  readonly detail: unknown;
  readonly timestamp: number;
}

// ---------------------------------------------------------------------------
// F11 — Deterministic Output & Engine Differences
// ---------------------------------------------------------------------------

export const WAR_TEXT_AREA_ENGINE_NOTES: readonly string[] = /* @__PURE__ */ Object.freeze([
  'Grapheme counting uses Intl.Segmenter when available and falls back to Unicode code-point iteration in older JS engines.',
  'Date and number punctuation can vary slightly across ICU versions unless fixedLocale and explicit timeZone are provided.',
  'Animation and debounce tests should inject clock() or fake timers and set motion="reduce" for deterministic completion.',
]);

// ---------------------------------------------------------------------------
// F12 — Reference States & Local Diagnostics
// ---------------------------------------------------------------------------

export interface WarTextAreaReferenceStateSpec {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly attributes: Readonly<Record<string, string | boolean>>;
  readonly value?: string;
}

const REFERENCE_STATE_SPECS: readonly WarTextAreaReferenceStateSpec[] = [
    {
      id: 'default',
      label: 'Default',
      description: 'Resting outlined field with label and placeholder.',
      attributes: {
        label: 'Notes',
        placeholder: 'Enter notes…',
        variant: 'outlined',
      },
      value: '',
    },
    {
      id: 'filled',
      label: 'Filled',
      description: 'Field populated with multi-line text and counter.',
      attributes: {
        label: 'Notes',
        'show-count': true,
      },
      value: 'Line one\nLine two with details.',
    },
    {
      id: 'disabled',
      label: 'Disabled',
      description: 'Non-interactive disabled field with reason.',
      attributes: {
        label: 'Notes',
        disabled: true,
        'disabled-reason': 'Locked for review',
      },
      value: 'Locked content',
    },
    {
      id: 'readonly',
      label: 'Read only',
      description: 'Focusable non-editable field.',
      attributes: {
        label: 'Summary',
        readonly: true,
      },
      value: 'Read-only summary text',
    },
    {
      id: 'error',
      label: 'Validation error',
      description: 'Field displaying an explicit validation error.',
      attributes: {
        label: 'Description',
        error: 'Description is required',
      },
      value: '',
    },
    {
      id: 'warning',
      label: 'Warning',
      description: 'Field with non-blocking warning guidance.',
      attributes: {
        label: 'Description',
        warn: 'Approaching recommended length',
      },
      value: 'Draft text',
    },
    {
      id: 'success',
      label: 'Success',
      description: 'Field showing valid confirmation feedback.',
      attributes: {
        label: 'Description',
        success: 'Looks good',
      },
      value: 'Verified entry',
    },
    {
      id: 'loading',
      label: 'Loading',
      description: 'Async loading state with status announcement.',
      attributes: {
        label: 'Description',
        loading: true,
      },
      value: '',
    },
    {
      id: 'empty',
      label: 'Empty state',
      description: 'Designed empty state with guidance message.',
      attributes: {
        label: 'Description',
        'empty-message': 'No content yet. Start typing below.',
      },
      value: '',
    },
    {
      id: 'partial',
      label: 'Partial data',
      description: 'Partial data notice while remaining chunks load.',
      attributes: {
        label: 'Transcript',
        partial: true,
      },
      value: 'First segment received…',
    },
    {
      id: 'invalid-data',
      label: 'Invalid data',
      description: 'Invalid data state with recovery guidance.',
      attributes: {
        label: 'Payload',
        invalid: true,
        'invalid-message': 'Payload contains invalid values.',
      },
      value: 'NaN',
    },
    {
      id: 'compact',
      label: 'Compact container',
      description: 'Compact responsive tier for narrow containers.',
      attributes: {
        label: 'Compact note',
        'resize-mode': 'compact',
        'show-count': true,
      },
      value: 'Compact text',
    },
    {
      id: 'rtl',
      label: 'RTL layout',
      description: 'Right-to-left directional layout.',
      attributes: {
        label: 'ملاحظات',
        dir: 'rtl',
        lang: 'ar',
      },
      value: 'نص تجريبي',
    },
    {
      id: 'high-contrast',
      label: 'High contrast',
      description: 'High-contrast theme with forced colors preview.',
      attributes: {
        label: 'Accessible note',
        theme: 'high-contrast',
        'forced-colors': true,
      },
      value: 'High contrast content',
    },
  ];

export const WAR_TEXT_AREA_REFERENCE_STATES: readonly WarTextAreaReferenceStateSpec[] =
  Object.freeze(REFERENCE_STATE_SPECS);

export interface WarTextAreaDiagnosticSeed {
  readonly value: string;
  readonly locale: string;
  readonly fixedLocale: string;
  readonly pattern: string;
  readonly stateId?: string;
  readonly timestamp: number;
}

export interface WarTextAreaDiagnosticsReport {
  readonly perf: WarTextAreaPerfMetrics;
  readonly warnings: readonly string[];
  readonly activeStates: readonly string[];
  readonly referenceStateCount: number;
  readonly resources: {
    readonly listeners: number;
    readonly timers: number;
    readonly observers: number;
    readonly cachedFormatters: number;
    readonly activeInstances: number;
  };
  readonly errorState: WarTextAreaErrorBoundaryState;
  readonly dataSummary: WarTextAreaLargeDataSummary;
  readonly eventLog: readonly WarTextAreaEventLogEntry[];
  readonly seed: WarTextAreaDiagnosticSeed;
}