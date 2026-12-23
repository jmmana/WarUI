import type { TemplateResult } from 'lit';
import { clampMonth } from './month-year-picker-model-values.js';

export type WarMonthYearPickerTemplateResult = TemplateResult;


export type WarMonthYearPickerMode =
  | 'month'
  | 'year'
  | 'month-year'
  | 'quarter'
  | 'half-year'
  | 'fiscal';


export type WarMonthYearPickerFiscalGranularity = 'month' | 'quarter' | 'half';

export type WarMonthYearPickerFiscalYearNaming = 'end' | 'start';

export type WarMonthYearPickerView = 'month' | 'year' | 'decade' | 'century';

export type WarMonthYearPickerModeSource =
  | 'user'
  | 'api'
  | 'prop'
  | 'config'
  | 'input';

export type WarMonthYearPickerModeSwitchStrategy =
  | 'convert'
  | 'clear'
  | 'keep-pending';

export type WarMonthYearPickerModeSwitcherPosition = 'top' | 'bottom';

export type WarMonthYearPickerQuarterLayout = '2x2' | '1x4';

export type WarMonthYearPickerPartialPeriodPolicy = 'allow' | 'disable';


export interface WarMonthYearPickerPeriodRange {
  start: string;
  end: string;
  inclusive: boolean;
}


export interface WarMonthYearPickerValue {
  mode: WarMonthYearPickerMode;
  month?: number;
  year?: number;
  quarter?: number;
  half?: number;
  fiscalYear?: number;
  fiscalPeriod?: number;
  fiscalGranularity?: WarMonthYearPickerFiscalGranularity;
  start: string | null;
  end: string | null;
  key: string;
}


export type WarMonthYearPickerValueInput =
  | WarMonthYearPickerValue
  | Partial<WarMonthYearPickerValue>
  | string
  | null;


export interface WarMonthYearPickerStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}


export interface WarMonthYearPickerParseContext {
  mode: WarMonthYearPickerMode;
  allowedModes: WarMonthYearPickerMode[];
  viewYear: number;
  fiscalYearStartMonth: number;
  fiscalGranularity: WarMonthYearPickerFiscalGranularity;
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;
  rangeEndInclusive: boolean;
  twoDigitYearPivot: number;
}


export type WarMonthYearPickerParseInputFn = (
  raw: string,
  context: WarMonthYearPickerParseContext,
) => WarMonthYearPickerValue | null;


export type WarMonthYearPickerFiscalYearLabelFormatter = (
  fiscalYear: number,
  calendarStartYear: number,
  calendarEndYear: number,
) => string;


export type WarMonthYearPickerPeriodDisabledFn = (
  value: WarMonthYearPickerValue,
) => boolean;


export type WarMonthYearPickerModeLabels = Partial<
  Record<WarMonthYearPickerMode, string>
>;


export interface WarMonthYearPickerFiscalConfig {
  fiscalYearStartMonth: number;
  fiscalGranularity: WarMonthYearPickerFiscalGranularity;
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;
}


export const ALL_MONTH_YEAR_PICKER_MODES: readonly WarMonthYearPickerMode[] = [
  'month',
  'year',
  'month-year',
  'quarter',
  'half-year',
  'fiscal',
];


export const DEFAULT_MODE_LABELS: Record<WarMonthYearPickerMode, string> = {
  month: 'Month',
  year: 'Year',
  'month-year': 'Month & Year',
  quarter: 'Quarter',
  'half-year': 'Half-Year',
  fiscal: 'Fiscal',
};


export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;


export const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;


export function isPickerMode(value: unknown): value is WarMonthYearPickerMode {
  return (
    typeof value === 'string' &&
    (ALL_MONTH_YEAR_PICKER_MODES as readonly string[]).includes(value)
  );
}


export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}


export function pad4(year: number): string {
  if (year < 0) return `-${String(Math.abs(year)).padStart(4, '0')}`;
  return String(year).padStart(4, '0');
}


export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}


export function toIsoDate(year: number, month: number, day: number): string {
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
}


export function addMonthsToYm(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}


export function computeInclusiveAndExclusiveEnd(
  endYear: number,
  endMonth: number,
  rangeEndInclusive: boolean,
): string {
  if (rangeEndInclusive) {
    return toIsoDate(endYear, endMonth, daysInMonth(endYear, endMonth));
  }
  const next = addMonthsToYm(endYear, endMonth, 1);
  return toIsoDate(next.year, next.month, 1);
}


export function resolveFiscalCalendarYears(
  fiscalYear: number,
  fiscalYearStartMonth: number,
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming,
): { calendarStartYear: number; calendarEndYear: number } {
  const startMonth = clampMonth(fiscalYearStartMonth);
  if (startMonth === 1) {
    return { calendarStartYear: fiscalYear, calendarEndYear: fiscalYear };
  }
  if (fiscalYearNaming === 'start') {
    return { calendarStartYear: fiscalYear, calendarEndYear: fiscalYear + 1 };
  }
  return { calendarStartYear: fiscalYear - 1, calendarEndYear: fiscalYear };
}
