/** Minimal Intl-based calendar engine. Walls are UTC-based millisecond day instants. */
const DAY = 86_400_000;

export const ENGINE_CALENDARS = [
  'gregory',
  'buddhist',
  'persian',
  'hebrew',
  'islamic',
  'islamic-civil',
  'islamic-umalqura',
  'japanese',
] as const;

export interface CalendarFields {
  year: number;
  month: number;
  day: number;
  /** Stable key of the month (year plus long month name). */
  key: string;
  era: string;
}

const cache = new Map<string, Intl.DateTimeFormat>();

function formatter(
  calendar: string,
  options: Intl.DateTimeFormatOptions,
  locale = 'en',
): Intl.DateTimeFormat {
  const tag = `${locale}-u-ca-${calendar}-nu-latn`;
  const id = `${tag}|${JSON.stringify(options)}`;
  let f = cache.get(id);
  if (!f) {
    f = new Intl.DateTimeFormat(tag, { timeZone: 'UTC', ...options });
    cache.set(id, f);
  }
  return f;
}

/** True when the runtime knows the calendar. */
export function calendarSupported(calendar: string): boolean {
  try {
    return (
      new Intl.DateTimeFormat('en-u-ca-' + calendar).resolvedOptions()
        .calendar !== 'gregory' || calendar === 'gregory'
    );
  } catch {
    return false;
  }
}

/** Calendar fields of a wall instant. */
export function calendarFields(wall: number, calendar: string): CalendarFields {
  const parts = formatter(calendar, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    era: 'short',
  }).formatToParts(wall);
  const get = (type: string): string =>
    parts.find((p) => p.type === type)?.value ?? '';
  const long = formatter(calendar, { month: 'long' }).format(wall);
  const year = Number(get('relatedYear') || get('year'));
  return {
    year,
    month: Number.parseInt(get('month'), 10),
    day: Number(get('day')),
    key: `${year}|${long}`,
    era: get('era'),
  };
}

/** First day of the calendar month containing `wall`. */
export function calendarMonthStart(wall: number, calendar: string): number {
  const day = Math.floor(wall / DAY) * DAY;
  const f = calendarFields(day, calendar);
  return day - (f.day - 1) * DAY;
}

/** Number of days in the calendar month containing `wall`. */
export function calendarMonthLength(wall: number, calendar: string): number {
  const start = calendarMonthStart(wall, calendar);
  const key = calendarFields(start, calendar).key;
  let n = 1;
  while (n < 40 && calendarFields(start + n * DAY, calendar).key === key) n++;
  return n;
}

/** Moves `wall` by whole calendar months, keeping the day when it exists. */
export function shiftCalendarMonth(
  wall: number,
  amount: number,
  calendar: string,
): number {
  const day = calendarFields(wall, calendar).day;
  let start = calendarMonthStart(wall, calendar);
  for (let i = 0; i < Math.abs(amount); i++) {
    start =
      amount > 0
        ? start + calendarMonthLength(start, calendar) * DAY
        : calendarMonthStart(start - DAY, calendar);
  }
  return (
    start + (Math.min(day, calendarMonthLength(start, calendar)) - 1) * DAY
  );
}

export interface EngineCell {
  wall: number;
  year: number;
  month: number;
  day: number;
  outside: boolean;
}

/** Weeks of a calendar month; same cell shape as the Gregorian grid. */
export function calendarMonthGrid(
  wall: number,
  calendar: string,
  weekStartsOn: number,
  fixedWeeks: boolean,
): EngineCell[][] {
  const start = calendarMonthStart(wall, calendar);
  const length = calendarMonthLength(start, calendar);
  const key = calendarFields(start, calendar).key;
  const lead = (new Date(start).getUTCDay() - weekStartsOn + 7) % 7;
  const rows = fixedWeeks ? 6 : Math.ceil((lead + length) / 7);
  const weeks: EngineCell[][] = [];
  for (let r = 0; r < rows; r++) {
    const week: EngineCell[] = [];
    for (let c = 0; c < 7; c++) {
      const w = start + (r * 7 + c - lead) * DAY;
      const f = calendarFields(w, calendar);
      week.push({
        wall: w,
        year: f.year,
        month: f.month,
        day: f.day,
        outside: f.key !== key,
      });
    }
    weeks.push(week);
  }
  return weeks;
}

/** Title such as "Farvardin 1404" for the month holding `wall`. */
export function calendarTitle(
  wall: number,
  calendar: string,
  locale: string,
): string {
  return formatter(
    calendar,
    {
      month: 'long',
      year: 'numeric',
      era: calendar === 'japanese' ? 'short' : undefined,
    },
    locale,
  ).format(wall);
}

/** Year label in the calendar, e.g. 2568 for buddhist 2025. */
export function calendarYearLabel(
  wall: number,
  calendar: string,
  locale: string,
): string {
  return formatter(calendar, { year: 'numeric', era: 'short' }, locale).format(
    wall,
  );
}

export type EngineParse =
  { wall: number } | { reason: 'unparseable' | 'impossible-date' };

/** Parses `y/m/d` typed in the calendar (numeric month); rejects days a month lacks. */
export function parseCalendarDate(text: string, calendar: string): EngineParse {
  const m = /^(\d{1,4})[/.-](\d{1,2})[/.-](\d{1,2})$/.exec(text.trim());
  if (!m) return { reason: 'unparseable' };
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ref = Date.UTC(2025, 2, 21);
  const refYear = calendarFields(ref, calendar).year;
  const guess = Date.UTC(2025 + (y - refYear), 0, 1);
  let found: number | undefined;
  for (let i = -400; i <= 760; i++) {
    const wall = guess + i * DAY;
    const f = calendarFields(wall, calendar);
    if (f.year === y && f.month === mo) {
      const length = calendarMonthLength(wall, calendar);
      if (d < 1 || d > length) return { reason: 'impossible-date' };
      found = calendarMonthStart(wall, calendar) + (d - 1) * DAY;
      break;
    }
  }
  return found === undefined ? { reason: 'impossible-date' } : { wall: found };
}
