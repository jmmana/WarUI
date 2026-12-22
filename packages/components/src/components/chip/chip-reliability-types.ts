/** Types and constants shared by the chip reliability helpers. */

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
  'ready' | 'empty' | 'loading' | 'partial' | 'invalid' | 'error';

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
