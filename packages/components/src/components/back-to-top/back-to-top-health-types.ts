
/** Methods that summarise counts or section sets above `maxPoints`. */
export const BACK_TO_TOP_SAMPLING_METHODS = [
  'cap',
  'compact',
  'round',
  'window',
] as const;

/** Modes for container resize observation. */
export const BACK_TO_TOP_RESIZE_MODES = ['none', 'observe', 'adapt'] as const;

export type WarBackToTopSampling = (typeof BACK_TO_TOP_SAMPLING_METHODS)[number];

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
