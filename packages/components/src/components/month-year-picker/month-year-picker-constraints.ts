import type {
  WarMonthYearPickerTemplateResult,
  WarMonthYearPickerView,
} from './month-year-picker-model.js';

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

export function mypResolveNowInTimeZone(
  refDate: Date | string | null | undefined,
  timeZone: string | null | undefined,
  fallbackNow: Date,
): { year: number; month: number } {
  let base = fallbackNow;
  if (refDate instanceof Date && !Number.isNaN(refDate.getTime())) {
    base = refDate;
  } else if (typeof refDate === 'string' && refDate.trim()) {
    const ym = mypParseYm(refDate);
    if (ym) {
      return ym;
    }
    const parsed = new Date(refDate);
    if (!Number.isNaN(parsed.getTime())) {
      base = parsed;
    }
  }

  if (timeZone && timeZone.trim()) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timeZone.trim(),
        year: 'numeric',
        month: '2-digit',
      }).formatToParts(base);
      const yr = Number(parts.find((p) => p.type === 'year')?.value);
      const mo = Number(parts.find((p) => p.type === 'month')?.value);
      if (Number.isInteger(yr) && Number.isInteger(mo) && mo >= 1 && mo <= 12) {
        return { year: yr, month: mo };
      }
    } catch {
      console.warn(
        `[war-month-year-picker] Invalid timeZone "${timeZone}"; falling back to local time zone.`,
      );
    }
  }

  return { year: base.getFullYear(), month: base.getMonth() + 1 };
}

export interface CompiledBlackouts {
  exact: Map<string, string>;
  ranges: Array<{ fromIdx: number | null; toIdx: number | null; label: string }>;
}

export function mypCompileBlackouts(
  entries: WarMonthYearPickerBlackoutEntry[] | null | undefined,
  defaultLabel: string,
): CompiledBlackouts {
  const exact = new Map<string, string>();
  const ranges: Array<{ fromIdx: number | null; toIdx: number | null; label: string }> = [];
  if (!entries || entries.length === 0) return { exact, ranges };

  for (const entry of entries) {
    if (typeof entry === 'string') {
      const parsed = mypParseYm(entry);
      if (!parsed) {
        console.warn(`[war-month-year-picker] Ignoring invalid blackout entry "${entry}".`);
        continue;
      }
      const key = `${String(parsed.year).padStart(4, '0')}-${String(parsed.month).padStart(2, '0')}`;
      if (!exact.has(key)) exact.set(key, defaultLabel);
    } else if ('year' in entry && 'month' in entry) {
      if (
        !Number.isInteger(entry.year) ||
        !Number.isInteger(entry.month) ||
        entry.month < 1 ||
        entry.month > 12
      ) {
        console.warn('[war-month-year-picker] Ignoring invalid blackout object entry.');
        continue;
      }
      const key = `${String(entry.year).padStart(4, '0')}-${String(entry.month).padStart(2, '0')}`;
      if (!exact.has(key)) exact.set(key, entry.label ?? defaultLabel);
    } else {
      const fromP = entry.from ? mypParseYm(entry.from) : null;
      const toP = entry.to ? mypParseYm(entry.to) : null;
      if ((entry.from && !fromP) || (entry.to && !toP) || (!fromP && !toP)) {
        console.warn('[war-month-year-picker] Ignoring invalid blackout range entry.');
        continue;
      }
      const fromIdx = fromP ? mypYmToIndex(fromP.year, fromP.month) : null;
      const toIdx = toP ? mypYmToIndex(toP.year, toP.month) : null;
      if (fromIdx !== null && toIdx !== null && fromIdx > toIdx) {
        console.warn('[war-month-year-picker] Ignoring blackout range where from > to.');
        continue;
      }
      ranges.push({ fromIdx, toIdx, label: entry.label ?? defaultLabel });
    }
  }

  return { exact, ranges };
}

export function mypMatchBlackout(
  year: number,
  month: number,
  compiled: CompiledBlackouts,
  rules: WarMonthYearPickerBlackoutRule[] | null | undefined,
  defaultLabel: string,
): string | null {
  const key = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
  const exactLabel = compiled.exact.get(key);
  if (exactLabel !== undefined) return exactLabel;

  const idx = mypYmToIndex(year, month);
  for (const r of compiled.ranges) {
    const afterFrom = r.fromIdx === null || idx >= r.fromIdx;
    const beforeTo = r.toIdx === null || idx <= r.toIdx;
    if (afterFrom && beforeTo) return r.label;
  }

  if (rules) {
    for (const rule of rules) {
      if (rule.months && rule.months.includes(month)) {
        return rule.label ?? defaultLabel;
      }
      if (
        rule.everyNMonths &&
        Number.isInteger(rule.everyNMonths) &&
        rule.everyNMonths > 0 &&
        (month - 1) % rule.everyNMonths === 0
      ) {
        return rule.label ?? defaultLabel;
      }
    }
  }
  return null;
}

export function mypResolveReasonPrecedence(
  custom: WarMonthYearPickerConstraintSource[] | null | undefined,
): WarMonthYearPickerConstraintSource[] {
  if (!custom || custom.length === 0) {
    return [...MYP_DEFAULT_REASON_PRECEDENCE];
  }
  const validSet = new Set<string>(MYP_DEFAULT_REASON_PRECEDENCE);
  const out: WarMonthYearPickerConstraintSource[] = [];
  for (const k of custom) {
    if (!validSet.has(k)) {
      console.warn(`[war-month-year-picker] Unknown reasonPrecedence key "${String(k)}"; ignoring.`);
      continue;
    }
    if (!out.includes(k)) out.push(k);
  }
  for (const def of MYP_DEFAULT_REASON_PRECEDENCE) {
    if (!out.includes(def)) out.push(def);
  }
  return out;
}

export function mypFormatAvailabilitySummary(
  year: number,
  available: number,
  total: number,
  localeText?: WarMonthYearPickerLocaleText | null,
): string {
  if (available === 0) {
    const tpl = localeText?.noMonthsAvailable ?? 'No months available in {year}';
    return tpl.replace('{year}', String(year));
  }
  const tpl =
    localeText?.availabilitySummary ??
    '{year}: {available} of {total} months available';
  return tpl
    .replace('{year}', String(year))
    .replace('{available}', String(available))
    .replace('{total}', String(total));
}
