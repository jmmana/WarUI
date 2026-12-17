import { resizeObserversCreated, intersectionObserversCreated } from './slider-shared-observers.js';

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
