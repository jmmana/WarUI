import { safeLocale } from './pivot-i18n-texts.js';

/* ------------------------------- dates ------------------------------ */

export type WarPivotGridDateGrouping =
  | 'year'
  | 'quarter'
  | 'month'
  | 'week'
  | 'day'
  | 'weekday'
  | 'fiscalYear'
  | 'fiscalQuarter';


export function dateGroupLabel(
  date: Date,
  grouping: WarPivotGridDateGrouping,
  locale: string | undefined,
  o: {
    timeZone?: string;
    dateFormatOptions?: Intl.DateTimeFormatOptions;
    weekLabel?: (n: number) => string;
  } = {},
): string {
  const loc = safeLocale(locale ?? 'en');
  const tz = o.timeZone ?? 'UTC';
  const fmt = (opts: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(loc, {
      timeZone: tz,
      ...opts,
      ...o.dateFormatOptions,
    }).format(date);
  switch (grouping) {
    case 'year':
      return fmt({ year: 'numeric' });
    case 'month':
      return fmt({ month: 'long' });
    case 'day':
      return fmt({ day: 'numeric', month: 'short' });
    case 'weekday':
      return fmt({ weekday: 'long' });
    case 'quarter':
      return `Q${Math.floor(new Date(date.toLocaleString('en-US', { timeZone: tz })).getMonth() / 3) + 1}`;
    default:
      return fmt({ year: 'numeric', month: 'short' });
  }
}


/** Month names of a locale, January first. */
export function monthNames(
  locale: string | undefined,
  width: 'long' | 'short' = 'long',
): string[] {
  const f = new Intl.DateTimeFormat(safeLocale(locale ?? 'en'), {
    month: width,
    timeZone: 'UTC',
  });
  return Array.from({ length: 12 }, (_u, m) =>
    f.format(new Date(Date.UTC(2021, m, 15))),
  );
}


/** First day of the week of a locale: 1 = Monday .. 7 = Sunday. */
export function localeWeekStart(locale: string | undefined): number {
  try {
    const l = new Intl.Locale(safeLocale(locale ?? 'en')) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info) return info.firstDay;
  } catch {
    /* fall through */
  }
  const region = (locale ?? 'en').split('-')[1]?.toUpperCase();
  return ['US', 'CA', 'MX', 'BR', 'JP', 'IL', 'AU', 'IN'].includes(
    region ?? '',
  ) || !region
    ? 7
    : 1;
}


export const DAY = 86_400_000;


/** Week number: ISO (Monday, week 1 holds Jan 4) or US (Sunday, week 1 holds Jan 1). */
export function weekNumber(
  date: Date,
  weekStart: number,
  numbering: 'iso' | 'us' | 'locale' = 'locale',
): number {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const iso =
    numbering === 'iso' || (numbering === 'locale' && weekStart === 1);
  if (iso) {
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const y0 = Date.UTC(d.getUTCFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - y0) / DAY + 1) / 7);
  }
  const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const offset =
    weekStart === 7 ? jan1.getUTCDay() : (jan1.getUTCDay() + 6) % 7;
  const dayOfYear = Math.floor((d.getTime() - jan1.getTime()) / DAY);
  return Math.floor((dayOfYear + offset) / 7) + 1;
}


/** Start of the week containing the date. */
export function weekStartDate(date: Date, weekStart: number): Date {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = d.getUTCDay() || 7;
  const back = (day - weekStart + 7) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d;
}
