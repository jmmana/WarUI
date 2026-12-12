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
export function calendarWeekdayOrder(firstDay: number): number[] {
  const order = Array.from({ length: 7 }, (_, i) => (firstDay + i) % 7);
  return order;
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

function zoneParts(date: Date, timeZone: string): Record<string, string> {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(date)) p[x.type] = x.value;
  return p;
}

/** True when `timeZone` is a valid IANA identifier. */
export function calendarIsValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Offset of a zone from UTC at an instant, in minutes. */
export function calendarZoneOffsetMinutes(instant: Date, timeZone: string): number {
  const p = zoneParts(instant, timeZone);
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60_000);
}

/** Wall-clock `YYYY-MM-DDTHH:mm` of an instant in a zone. */
export function calendarInstantToWall(instant: Date, timeZone: string): string {
  const p = zoneParts(instant, timeZone);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Accessible label for the time axis header, such as `Times shown in Europe/London, UTC+1`. */
export function calendarZoneAxisLabel(timeZone: string, instant: Date): string {
  const off = calendarZoneOffsetMinutes(instant, timeZone);
  const sign = off < 0 ? '-' : '+';
  const abs = Math.abs(off);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `Times shown in ${timeZone}, UTC${sign}${String(h)}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** Validates a requested display zone; invalid ids keep the previous zone and report a warning. */
export function calendarSetDisplayZone(previous: string, next: string): { zone: string; changed: boolean; warning?: string } {
  if (!calendarIsValidTimeZone(next)) return { zone: previous, changed: false, warning: `Unknown time zone ${next}` };
  return { zone: next, changed: next !== previous };
}

export interface CalendarZonedEvent {
  start: Date;
  end: Date;
  startTimeZone?: string;
  endTimeZone?: string;
}

export interface CalendarEventZoneView {
  startWall: string;
  endWall: string;
  /** Real elapsed minutes, never the wall-clock difference. */
  durationMinutes: number;
  /** Secondary label such as `10:00 Asia/Tokyo`, or null when the zones match the display zone. */
  originalLabel: string | null;
  /** Set when an event zone is unknown; the display zone is used instead. */
  invalidZone: boolean;
}

/** Renders an event in the display zone while keeping its source zones for tooltips and labels. */
export function calendarEventZoneView(event: CalendarZonedEvent, displayZone: string, defaultEventZone?: string): CalendarEventZoneView {
  const pick = (z: string | undefined): string => z ?? defaultEventZone ?? displayZone;
  const sz = pick(event.startTimeZone);
  const ez = pick(event.endTimeZone ?? event.startTimeZone);
  const invalidZone = !calendarIsValidTimeZone(sz) || !calendarIsValidTimeZone(ez);
  const okS = calendarIsValidTimeZone(sz) ? sz : displayZone;
  const labelZone = okS !== displayZone ? okS : null;
  const originalLabel = invalidZone || labelZone === null ? null : `${calendarInstantToWall(event.start, labelZone).slice(11)} ${labelZone}`;
  return {
    startWall: calendarInstantToWall(event.start, displayZone),
    endWall: calendarInstantToWall(event.end, displayZone),
    durationMinutes: Math.round((event.end.getTime() - event.start.getTime()) / 60_000),
    originalLabel,
    invalidZone,
  };
}

/** Accessible name addition: display time first, then the original zone time when it differs. */
export function calendarEventZoneAria(view: CalendarEventZoneView): string {
  return view.originalLabel === null ? view.startWall.slice(11) : `${view.startWall.slice(11)}, originally ${view.originalLabel}`;
}
