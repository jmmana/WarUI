/** Pure period maths for quarter, fiscal, rolling-window and valid-range views. */

export interface CalendarFiscalOptions {
  /** Month (1-12) the fiscal year starts in. Default 1. */
  fiscalYearStartMonth?: number;
  /** `endYear` names FY by the year it ends in, `startYear` by the year it starts. */
  fiscalYearNaming?: 'endYear' | 'startYear';
}

export interface CalendarQuarter {
  /** 1-4, relative to the fiscal start month. */
  quarter: number;
  /** Fiscal year label number (see `fiscalYearNaming`). */
  year: number;
  start: Date;
  /** Exclusive. */
  end: Date;
}

const startMonthOf = (o: CalendarFiscalOptions): number => {
  const m = Math.trunc(o.fiscalYearStartMonth ?? 1);
  return m >= 1 && m <= 12 ? m : 1;
};

/** Quarter containing `date`; with the default options this is the calendar quarter. */
export function calendarQuarterOf(date: Date, options: CalendarFiscalOptions = {}): CalendarQuarter {
  const sm = startMonthOf(options) - 1;
  const shifted = (date.getMonth() - sm + 12) % 12;
  const quarter = Math.floor(shifted / 3) + 1;
  const monthsBack = shifted % 3;
  const start = new Date(date.getFullYear(), date.getMonth() - monthsBack, 1);
  const end = new Date(start.getFullYear(), start.getMonth() + 3, 1);
  return { quarter, year: calendarFiscalYearOf(date, options), start, end };
}

/** Fiscal year label number for `date`. */
export function calendarFiscalYearOf(date: Date, options: CalendarFiscalOptions = {}): number {
  const sm = startMonthOf(options);
  const startYear = date.getMonth() + 1 >= sm ? date.getFullYear() : date.getFullYear() - 1;
  if (sm === 1) return startYear;
  return options.fiscalYearNaming === 'startYear' ? startYear : startYear + 1;
}

/** The 12 months of the fiscal year containing `date`; `end` is exclusive. */
export function calendarFiscalYearRange(
  date: Date,
  options: CalendarFiscalOptions = {},
): { start: Date; end: Date } {
  const sm = startMonthOf(options);
  const y = date.getMonth() + 1 >= sm ? date.getFullYear() : date.getFullYear() - 1;
  return { start: new Date(y, sm - 1, 1), end: new Date(y + 1, sm - 1, 1) };
}

/** Title such as `Q3 2025` or `FY2026 Q1`; tokens `{q}`, `{yyyy}`, `{yy}`. */
export function calendarQuarterTitle(
  date: Date,
  format = 'Q{q} {yyyy}',
  options: CalendarFiscalOptions = {},
): string {
  const { quarter, year } = calendarQuarterOf(date, options);
  return format
    .replace('{q}', String(quarter))
    .replace('{yyyy}', String(year))
    .replace('{yy}', String(year % 100).padStart(2, '0'));
}

/** Moves by whole quarters, wrapping years. */
export function calendarShiftQuarter(date: Date, quarters: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + quarters * 3, 1);
}

export type CalendarUnit = 'day' | 'week' | 'month';
export interface CalendarDuration {
  value: number;
  unit: CalendarUnit;
}

function add(date: Date, d: CalendarDuration): Date {
  if (d.unit === 'month') return new Date(date.getFullYear(), date.getMonth() + d.value, date.getDate());
  const days = d.unit === 'week' ? d.value * 7 : d.value;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Snaps a date to the start of its day, week or month (or leaves it with `none`). */
export function calendarAlignDate(
  date: Date,
  alignment: 'none' | 'day' | 'week' | 'month',
  firstDay = 0,
): Date {
  if (alignment === 'none') return new Date(date);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (alignment === 'day') return day;
  if (alignment === 'month') return new Date(date.getFullYear(), date.getMonth(), 1);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - ((day.getDay() - firstDay + 7) % 7));
}

/** Visible range of a rolling window: aligned start plus `duration`; `end` is exclusive. */
export function calendarRollingRange(
  date: Date,
  duration: CalendarDuration,
  alignment: 'none' | 'day' | 'week' | 'month' = 'none',
  firstDay = 0,
): { start: Date; end: Date } {
  const start = calendarAlignDate(date, alignment, firstDay);
  return { start, end: add(start, duration) };
}

/** Next/previous anchor date moving by `increment` (not by the duration). */
export function calendarStepDate(date: Date, increment: CalendarDuration, direction: 1 | -1): Date {
  return add(date, { value: increment.value * direction, unit: increment.unit });
}

export interface CalendarValidRange {
  start?: Date | null;
  /** Exclusive. */
  end?: Date | null;
}

/** True when `date` lies inside the valid range. */
export function calendarInValidRange(date: Date, range: CalendarValidRange): boolean {
  if (range.start && date < range.start) return false;
  if (range.end && date >= range.end) return false;
  return true;
}

/** Whether a navigation step to the period `[start, end)` is allowed (it must overlap the range). */
export function calendarCanNavigate(start: Date, end: Date, range: CalendarValidRange): boolean {
  if (range.start && end <= range.start) return false;
  if (range.end && start >= range.end) return false;
  return true;
}

/** Clamps a date into the valid range (end is exclusive, so the last valid day is used). */
export function calendarClampToRange(date: Date, range: CalendarValidRange): Date {
  if (range.start && date < range.start) return new Date(range.start);
  if (range.end && date >= range.end)
    return new Date(range.end.getFullYear(), range.end.getMonth(), range.end.getDate() - 1);
  return new Date(date);
}
