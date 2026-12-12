/** Pure helpers for time zones, working time, week numbering and availability (A14). */

const WEEK_START_BY_REGION: Readonly<Record<string, number>> = {
  US: 0, CA: 0, MX: 0, BR: 0, JP: 0, IL: 0, IN: 0, AU: 1, DE: 1, FR: 1, GB: 1, ES: 1, IT: 1, EG: 6, SA: 6, AE: 6, IR: 6,
};

export interface CalendarWeekStartResult {
  /** 0 (Sunday) to 6 (Saturday). */
  day: number;
  source: 'option' | 'locale';
  /** Set when an invalid option was rejected. */
  warning?: string;
}

/** Resolves the first weekday: an explicit option wins, otherwise the locale default applies. */
export function calendarResolveWeekStart(locale: string, firstDayOfWeek?: number | null): CalendarWeekStartResult {
  let warning: string | undefined;
  if (firstDayOfWeek !== undefined && firstDayOfWeek !== null) {
    if (Number.isInteger(firstDayOfWeek) && firstDayOfWeek >= 0 && firstDayOfWeek <= 6) return { day: firstDayOfWeek, source: 'option' };
    warning = `firstDayOfWeek ${String(firstDayOfWeek)} is outside 0-6; using the locale default`;
  }
  let region: string | undefined;
  try {
    region = new Intl.Locale(locale).maximize().region;
  } catch {
    region = undefined;
  }
  const day = (region !== undefined ? WEEK_START_BY_REGION[region] : undefined) ?? 0;
  return warning === undefined ? { day, source: 'locale' } : { day, source: 'locale', warning };
}

/** Weekday numbers (0 Sunday) in column order for a first day. */
export function calendarWeekdayOrder(firstDay: number, rtl = false): number[] {
  const order = Array.from({ length: 7 }, (_, i) => (firstDay + i) % 7);
  return rtl ? order : order;
}

/** First day of the week containing `date`, plus the 7-day visible range. */
export function calendarWeekRange(date: Date, firstDay: number): { start: Date; end: Date } {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() - firstDay + 7) % 7));
  return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7) };
}

/** Leading days from the previous month needed before day 1 of a month. */
export function calendarLeadingDays(year: number, month: number, firstDay: number): number {
  return (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
}
