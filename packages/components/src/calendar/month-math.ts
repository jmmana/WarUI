/**
 * Pure date helpers for the WarCalendar month view (CALE-A02-F07..F09, issue #242).
 *
 * Everything works on local calendar dates. Week arithmetic is done on whole
 * UTC day numbers so daylight-saving changes never shift a week boundary.
 */

export type DateInput = Date | string | number;

export type WeekNumberRule = 'iso' | 'locale' | 'custom';

const DAY_MS = 86_400_000;

const pad = (value: number, size: number): string =>
  String(value).padStart(size, '0');

/** `YYYY-MM-DD` of the local calendar date. */
export function formatIsoDate(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** `YYYY-MM` of the local calendar month, e.g. for `?month=2025-03`. */
export function formatIsoMonth(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}`;
}

function parseIsoString(text: string): Date {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(text);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = match[3] === undefined ? 1 : Number(match[3]);
    const date = new Date(year, month, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return new Date(Number.NaN);
    }
    return date;
  }
  return new Date(text);
}

/**
 * Converts a Date, an ISO string (`YYYY-MM`, `YYYY-MM-DD` or a full ISO
 * date-time) or a millisecond timestamp into a new Date.
 */
export function toDate(input: DateInput): Date {
  let result: Date;
  if (input instanceof Date) result = new Date(input.getTime());
  else if (typeof input === 'number') result = new Date(input);
  else if (typeof input === 'string') result = parseIsoString(input.trim());
  else {
    throw new TypeError(
      'WarMonthView: a date must be a Date, an ISO string or a timestamp.',
    );
  }
  if (Number.isNaN(result.getTime())) {
    throw new RangeError(`WarMonthView: "${String(input)}" is not a valid date.`);
  }
  return result;
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/** The first day of the month that contains `date`. */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Moves a first-of-month date by whole calendar months. */
export function addMonths(monthStart: Date, amount: number): Date {
  return new Date(monthStart.getFullYear(), monthStart.getMonth() + amount, 1);
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** First visible day of a month grid; `firstDay` is 0 (Sunday) to 6 (Saturday). */
export function monthGridStart(monthStart: Date, firstDay: number): Date {
  const first = startOfMonth(monthStart);
  const lead = (first.getDay() - firstDay + 7) % 7;
  return addDays(first, -lead);
}

/** Number of week rows needed to show the month. */
export function weeksInMonth(monthStart: Date, firstDay: number): number {
  const first = startOfMonth(monthStart);
  const lead = (first.getDay() - firstDay + 7) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return Math.ceil((lead + days) / 7);
}

function dayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS,
  );
}

const dayOfWeekOf = (day: number): number => (((day + 4) % 7) + 7) % 7;

function firstWeekStart(
  year: number,
  firstDay: number,
  minimalDays: number,
): number {
  const jan1 = Math.floor(Date.UTC(year, 0, 1) / DAY_MS);
  const lead = (dayOfWeekOf(jan1) - firstDay + 7) % 7;
  const start = jan1 - lead;
  return 7 - lead < minimalDays ? start + 7 : start;
}

/**
 * Week number of the week that contains `date`. Weeks start on `firstDay`;
 * week 1 is the first week with at least `minimalDays` days in the new year.
 */
export function weekOfYear(
  date: Date,
  firstDay: number,
  minimalDays: number,
): number {
  const day = dayNumber(date);
  const year = date.getFullYear();
  let weekYear = year;
  if (day >= firstWeekStart(year + 1, firstDay, minimalDays)) weekYear = year + 1;
  else if (day < firstWeekStart(year, firstDay, minimalDays)) weekYear = year - 1;
  return (
    Math.floor((day - firstWeekStart(weekYear, firstDay, minimalDays)) / 7) + 1
  );
}

/** ISO-8601 week number (weeks start on Monday, week 1 holds the first Thursday). */
export function isoWeekNumber(date: Date): number {
  return weekOfYear(date, 1, 4);
}

/** Minimal days in the first week for a locale; falls back to 1 when unknown. */
export function localeMinimalDays(locale?: string): number {
  try {
    const intlLocale = new Intl.Locale(locale ?? 'en') as unknown as {
      getWeekInfo?: () => { minimalDays?: number };
      weekInfo?: { minimalDays?: number };
    };
    const info =
      typeof intlLocale.getWeekInfo === 'function'
        ? intlLocale.getWeekInfo()
        : intlLocale.weekInfo;
    const minimalDays = info?.minimalDays;
    if (typeof minimalDays === 'number' && Number.isInteger(minimalDays)) {
      return minimalDays;
    }
  } catch {
    // Unsupported or invalid locale: use the fallback below.
  }
  return 1;
}

export interface WeekNumberOptions {
  rule: WeekNumberRule;
  /** 0 = Sunday … 6 = Saturday. */
  firstDay: number;
  locale?: string;
  /** Used by the `custom` rule. Receives the row's first day. */
  calculation?: ((rowStart: Date) => number | string) | null;
}

/**
 * Week number shown for a grid row that starts on `rowStart`.
 *
 * - `iso`: the ISO-8601 week of the row's Thursday.
 * - `locale`: the week of the row's first day, with weeks starting on
 *   `firstDay` and the locale's minimal days in the first week.
 * - `custom`: the value returned by `calculation`; without one, `iso` is used.
 */
export function weekNumberForRow(
  rowStart: Date,
  options: WeekNumberOptions,
): number | string {
  if (options.rule === 'custom' && options.calculation) {
    return options.calculation(new Date(rowStart.getTime()));
  }
  if (options.rule === 'locale') {
    return weekOfYear(
      rowStart,
      options.firstDay,
      localeMinimalDays(options.locale),
    );
  }
  const thursday = addDays(rowStart, (4 - rowStart.getDay() + 7) % 7);
  return isoWeekNumber(thursday);
}