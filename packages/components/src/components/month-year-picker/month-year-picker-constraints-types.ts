import type { WarMonthYearPickerView, WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';

export type WarMonthYearPickerConstraintCode =
  | 'invalidConfig'
  | 'beforeMin'
  | 'afterMax'
  | 'past'
  | 'future'
  | 'yearDisabled'
  | 'blackout'
  | 'disabled'
  | 'readOnly';


export type WarMonthYearPickerConstraintSource =
  | 'invalidConfig'
  | 'minMax'
  | 'pastFuture'
  | 'yearDisabled'
  | 'blackout'
  | 'callback'
  | 'readOnly';


export type WarMonthYearPickerCellState =
  | 'available'
  | 'out-of-range'
  | 'blackout'
  | 'disabled'
  | 'read-only'
  | 'invalid-selected';


export type WarMonthYearPickerDisabledFocusMode = 'focusable' | 'skip';


export type WarMonthYearPickerOutOfRangeBehavior =
  | 'reject'
  | 'clamp'
  | 'keepInvalid';


export type WarMonthYearPickerDependencyPolicy =
  | 'markInvalid'
  | 'clear'
  | 'shift';


export type WarMonthYearPickerReconcilePolicy = 'markInvalid' | 'clear';


export interface WarMonthYearPickerConstraintReason {
  source: WarMonthYearPickerConstraintSource;
  code: WarMonthYearPickerConstraintCode;
  text: string;
}


export interface WarMonthYearPickerPeriodState {
  disabled: boolean;
  readOnly: boolean;
  state: WarMonthYearPickerCellState;
  reasons: WarMonthYearPickerConstraintReason[];
  winningReason: string | null;
  winningCode: WarMonthYearPickerConstraintCode | null;
}


export interface WarMonthYearPickerValidationResult {
  valid: boolean;
  code: WarMonthYearPickerConstraintCode | 'valueMissing' | null;
  reason: string | null;
}


export interface WarMonthYearPickerCallbackResult {
  disabled: boolean;
  reason?: string;
}


export interface WarMonthYearPickerConstraintCallbackContext {
  view: WarMonthYearPickerView;
  min: string | null;
  max: string | null;
  constraintContext: unknown;
}


export type WarMonthYearPickerMonthDisabledFn = (
  period: { year: number; month: number },
  ctx: WarMonthYearPickerConstraintCallbackContext,
) => boolean | WarMonthYearPickerCallbackResult;


export type WarMonthYearPickerYearDisabledFn = (
  year: number,
  ctx: WarMonthYearPickerConstraintCallbackContext,
) => boolean | WarMonthYearPickerCallbackResult;


export type WarMonthYearPickerMonthReadOnlyFn = (
  period: { year: number; month: number },
  ctx: WarMonthYearPickerConstraintCallbackContext,
) => boolean | { readOnly: boolean; reason?: string };


export interface WarMonthYearPickerBlackoutRange {
  from?: string;
  to?: string;
  label?: string;
}


export type WarMonthYearPickerBlackoutEntry =
  | string
  | { year: number; month: number; label?: string }
  | WarMonthYearPickerBlackoutRange;


export interface WarMonthYearPickerBlackoutRule {
  months?: number[];
  everyNMonths?: number;
  label?: string;
}


export type WarMonthYearPickerRenderReasonFn = (
  state: WarMonthYearPickerPeriodState,
  period: { year: number; month?: number },
) => string | WarMonthYearPickerTemplateResult;


export interface WarMonthYearPickerLocaleText {
  disabledPast?: string;
  disabledFuture?: string;
  outOfRange?: string;
  beforeMin?: string;
  afterMax?: string;
  blackout?: string;
  readOnly?: string;
  noMonthsAvailable?: string;
  availabilitySummary?: string;
  /** Summary text per plural category of the available count, with the same placeholders. */
  availabilitySummaryForms?: Partial<Record<Intl.LDMLPluralRule, string>>;
  invalidConfig?: string;
  /** Has a `{year}` placeholder. */
  yearDisabled?: string;
  unavailable?: string;
  /** Has `{label}` and `{period}` placeholders. */
  beforeLinked?: string;
  /** Has `{label}` and `{period}` placeholders. */
  afterLinked?: string;
  loadingAvailability?: string;
  availabilityLoaded?: string;
  retry?: string;
  /** Has a `{period}` placeholder. */
  selectedUnavailable?: string;
}

export type WarMonthYearPickerDisabledReason =
  | string
  | ((period: { year: number; month: number }) => string | null | undefined);

export type WarMonthYearPickerErrorText =
  | string
  | ((error: { code: WarMonthYearPickerValidationResult['code']; reason: string }) => string);

export interface WarMonthYearPickerReadOnlyActivation {
  year: number;
  month?: number;
  key: string;
  reason: string;
}

export interface WarMonthYearPickerConstraintsChange {
  added: string[];
  removed: string[];
}

export interface WarMonthYearPickerAvailabilityError {
  year: number;
  error: unknown;
  message: string;
}


export type WarMonthYearPickerAvailabilityLoader = (
  year: number,
  signal: AbortSignal,
) => Promise<number[] | Record<number, boolean | string>>;


export interface WarMonthYearPickerLinkedField {
  value: string | null;
  label?: string;
}


export const MYP_DEFAULT_REASON_PRECEDENCE: readonly WarMonthYearPickerConstraintSource[] = [
  'invalidConfig',
  'minMax',
  'pastFuture',
  'yearDisabled',
  'blackout',
  'callback',
  'readOnly',
];


export function mypYmToIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}


export function mypParseYm(raw: string | null | undefined): { year: number; month: number } | null {
  if (!raw || typeof raw !== 'string') return null;
  const m = /^(\d{4})-(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return null;
  }
  return { year, month };
}
