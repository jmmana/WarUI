/** Week conventions for date facets. Days use the Intl numbering: 1 = Monday .. 7 = Sunday. */
export type WeekDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface WeekInfo {
  firstDay: number;
  weekend: number[];
  minimalDays: number;
}

/** Pack fallback when Intl week info is unavailable. */
const SUNDAY_FIRST = new Set([
  'US',
  'CA',
  'MX',
  'BR',
  'JP',
  'IL',
  'IN',
  'AU',
  'KR',
  'ZA',
  'PH',
  'TW',
  'HK',
]);
const SATURDAY_FIRST = new Set([
  'EG',
  'SA',
  'AE',
  'IR',
  'AF',
  'DZ',
  'IQ',
  'JO',
  'KW',
  'LY',
  'OM',
  'QA',
  'SD',
  'SY',
]);

export function weekInfo(locale: string): WeekInfo {
  let intl: Intl.Locale;
  try {
    intl = new Intl.Locale(locale);
  } catch {
    return { firstDay: 1, weekend: [6, 7], minimalDays: 4 };
  }
  const maximized = intl.maximize();
  const holder = maximized as Intl.Locale & {
    getWeekInfo?: () => WeekInfo;
    weekInfo?: WeekInfo;
  };
  const info = holder.getWeekInfo?.() ?? holder.weekInfo;
  if (info)
    return {
      firstDay: info.firstDay,
      weekend: info.weekend ?? [6, 7],
      minimalDays: info.minimalDays ?? 4,
    };
  const region = maximized.region ?? '';
  const firstDay = SUNDAY_FIRST.has(region)
    ? 7
    : SATURDAY_FIRST.has(region)
      ? 6
      : 1;
  const weekend =
    region === 'IL' || SATURDAY_FIRST.has(region) ? [5, 6] : [6, 7];
  return { firstDay, weekend, minimalDays: firstDay === 1 ? 4 : 1 };
}

/** Resolution order: explicit override, then Intl week info, then Monday. */
export function resolveFirstDay(
  locale: string,
  override?: 'auto' | number,
): WeekDay {
  if (typeof override === 'number' && override >= 1 && override <= 7)
    return override as WeekDay;
  return (weekInfo(locale).firstDay || 1) as WeekDay;
}

export const resolveWeekend = (locale: string, override?: number[]): number[] =>
  override ?? weekInfo(locale).weekend;

/** Weekday names starting at the first day, from Intl in the requested width. */
export function weekdayNames(
  locale: string,
  first: WeekDay,
  style: 'narrow' | 'short' | 'long' = 'short',
): string[] {
  const format = new Intl.DateTimeFormat(locale, {
    weekday: style,
    timeZone: 'UTC',
  });
  // 2024-01-01 is a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    format.format(new Date(Date.UTC(2024, 0, 1 + ((first - 1 + i) % 7)))),
  );
}

const parse = (key: string): Date => new Date(`${key}T00:00:00Z`);
const iso = (date: Date): string => date.toISOString().slice(0, 10);
const isoDay = (date: Date): number => date.getUTCDay() || 7;

/** First and last day key of the week containing `key`. */
export function weekBounds(
  key: string,
  first: WeekDay,
): { from: string; to: string } {
  const date = parse(key);
  const back = (isoDay(date) - first + 7) % 7;
  const from = new Date(date);
  from.setUTCDate(date.getUTCDate() - back);
  const to = new Date(from);
  to.setUTCDate(from.getUTCDate() + 6);
  return { from: iso(from), to: iso(to) };
}

/** ISO 8601 (Monday start, week 1 holds Jan 4) or locale rule (first day and minimal days). */
export function weekNumber(
  key: string,
  rule: 'iso' | { firstDay: WeekDay; minimalDays: number } = 'iso',
): number {
  const date = parse(key);
  if (rule === 'iso') {
    const thursday = new Date(date);
    thursday.setUTCDate(date.getUTCDate() + 4 - isoDay(date));
    const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
    return Math.ceil(((thursday.getTime() - yearStart) / 86400000 + 1) / 7);
  }
  const yearOf = (d: Date): number => d.getUTCFullYear();
  const startOfWeek1 = (year: number): Date => {
    const jan1 = new Date(Date.UTC(year, 0, 1));
    const offset = (isoDay(jan1) - rule.firstDay + 7) % 7;
    const start = new Date(jan1);
    start.setUTCDate(1 - offset);
    // Week 1 needs minimalDays days in the new year.
    if (7 - offset < rule.minimalDays) start.setUTCDate(start.getUTCDate() + 7);
    return start;
  };
  let year = yearOf(date);
  if (date < startOfWeek1(year)) year -= 1;
  else if (date >= startOfWeek1(year + 1)) year += 1;
  return (
    Math.floor(
      (date.getTime() - startOfWeek1(year).getTime()) / (7 * 86400000),
    ) + 1
  );
}

/** Month as rows of seven day keys, padded from neighbouring months. */
export function calendarMonthGrid(
  year: number,
  month: number,
  first: WeekDay,
): string[][] {
  const start = weekBounds(iso(new Date(Date.UTC(year, month, 1))), first).from;
  const rows: string[][] = [];
  const cursor = parse(start);
  do {
    rows.push(
      Array.from({ length: 7 }, () => {
        const key = iso(cursor);
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        return key;
      }),
    );
  } while (
    cursor.getUTCMonth() === month ||
    (cursor.getUTCMonth() === (month + 1) % 12 && rows.length < 4)
  );
  return rows;
}

const warnedCalendars = new Set<string>();

/** Supported calendar or gregory, with a dev warning once per unsupported id. */
export function resolveCalendar(calendar: string | undefined): string {
  if (!calendar || calendar === 'gregory') return 'gregory';
  const supported = (
    Intl as unknown as { supportedValuesOf?: (k: string) => string[] }
  ).supportedValuesOf?.('calendar');
  if (supported && !supported.includes(calendar)) {
    if (!warnedCalendars.has(calendar)) {
      warnedCalendars.add(calendar);
      console.warn(
        `WarDataView: calendar "${calendar}" is unsupported, using gregory.`,
      );
    }
    return 'gregory';
  }
  return calendar;
}

/** Calendar year, month (1-based within that year's month order) and day of an ISO day key. */
export function calendarParts(
  key: string,
  locale: string,
  calendar: string,
): { year: number; month: number; day: number; monthName: string } {
  const cal = resolveCalendar(calendar);
  const parts = new Intl.DateTimeFormat(`${locale}-u-ca-${cal}-nu-latn`, {
    calendar: cal,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(parse(key));
  const pick = (type: string): number =>
    Number(parts.find((p) => p.type === type)?.value ?? NaN);
  const monthName = new Intl.DateTimeFormat(locale, {
    calendar: cal,
    month: 'long',
    timeZone: 'UTC',
  }).format(parse(key));
  return {
    year: pick('year') || pick('relatedYear'),
    month: pick('month'),
    day: pick('day'),
    monthName,
  };
}

/** ISO day keys of the calendar month containing `key`; lengths vary per calendar. */
export function calendarMonthDays(
  key: string,
  locale: string,
  calendar: string,
): string[] {
  const target = calendarParts(key, locale, calendar);
  const days: string[] = [];
  const probe = parse(key);
  probe.setUTCDate(probe.getUTCDate() - (target.day - 1));
  for (let i = 0; i < 40; i++) {
    const current = iso(probe);
    const parts = calendarParts(current, locale, calendar);
    if (parts.month !== target.month || parts.year !== target.year) break;
    days.push(current);
    probe.setUTCDate(probe.getUTCDate() + 1);
  }
  return days;
}

/** ISO key of the first day of the next (or previous) calendar month. */
export function shiftCalendarMonth(
  key: string,
  delta: 1 | -1,
  locale: string,
  calendar: string,
): string {
  const days = calendarMonthDays(key, locale, calendar);
  const edge = parse(delta > 0 ? days.at(-1)! : days[0]!);
  edge.setUTCDate(edge.getUTCDate() + delta);
  return calendarMonthDays(iso(edge), locale, calendar)[0]!;
}

/** Facet filter values are always ISO 8601 day keys; this formats one for display. */
export const displayDate = (
  key: string,
  locale: string,
  calendar: string,
): string =>
  new Intl.DateTimeFormat(locale, {
    calendar: resolveCalendar(calendar),
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(parse(key));
