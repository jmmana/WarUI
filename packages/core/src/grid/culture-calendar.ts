export interface WarGridCultureCalendar {
  readonly locale: string;
  /** 0 = Sunday ... 6 = Saturday. */
  readonly firstDayOfWeek: number;
  readonly weekendDays: readonly number[];
  readonly monthNames: readonly string[];
  readonly weekdayNames: readonly string[];
  readonly calendar: string;
  readonly numberingSystem: string;
}

export interface WarGridCultureCalendarOptions {
  readonly firstDayOfWeek?: number;
  readonly weekendDays?: readonly number[];
  readonly calendar?: string;
  readonly numberingSystem?: string;
}

/** Locale data for a date picker, from Intl with explicit overrides. */
export function getCultureCalendar(
  locale: string,
  overrides: WarGridCultureCalendarOptions = {},
): WarGridCultureCalendar {
  const loc = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number; weekend: number[] };
    weekInfo?: { firstDay: number; weekend: number[] };
  };
  const info = loc.getWeekInfo?.() ?? loc.weekInfo;
  // Intl weekInfo uses 1 = Monday ... 7 = Sunday; convert to 0 = Sunday.
  const toDay = (d: number) => d % 7;
  const fmt = new Intl.DateTimeFormat(locale, {
    calendar: overrides.calendar,
    numberingSystem: overrides.numberingSystem,
    month: 'long',
  });
  const resolved = fmt.resolvedOptions();
  const month = (m: number) => fmt.format(new Date(Date.UTC(2021, m, 15)));
  const wd = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    timeZone: 'UTC',
  });
  return {
    locale,
    firstDayOfWeek: overrides.firstDayOfWeek ?? toDay(info?.firstDay ?? 7),
    weekendDays: overrides.weekendDays ?? (info?.weekend ?? [6, 7]).map(toDay),
    monthNames: Array.from({ length: 12 }, (_, i) => month(i)),
    // 2021-01-03 is a Sunday.
    weekdayNames: Array.from({ length: 7 }, (_, i) =>
      wd.format(new Date(Date.UTC(2021, 0, 3 + i))),
    ),
    calendar: resolved.calendar,
    numberingSystem: resolved.numberingSystem,
  };
}

/** Whether a date can be picked given min, max and disabled dates (yyyy-mm-dd compared by day). */
export function isDateSelectable(
  date: Date,
  rules: { minDate?: Date; maxDate?: Date; disabledDates?: readonly Date[] },
): boolean {
  const day = (d: Date) => Math.floor(d.getTime() / 86_400_000);
  const t = day(date);
  if (rules.minDate && t < day(rules.minDate)) return false;
  if (rules.maxDate && t > day(rules.maxDate)) return false;
  return !rules.disabledDates?.some((d) => day(d) === t);
}
