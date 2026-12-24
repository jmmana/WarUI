/** A sheet has no time zone: its date cells hold the wall clock the view shows. */

/** A formatter for each named zone; null for a name the platform does not know. */
const clocks = new Map<string, Intl.DateTimeFormat | null>();

function getClock(timeZone: string): Intl.DateTimeFormat | null {
  let clock = clocks.get(timeZone);
  if (clock !== undefined) return clock;
  try {
    clock = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
  } catch {
    clock = null;
  }
  clocks.set(timeZone, clock);
  return clock;
}

/** The milliseconds of a UTC date with these figures; also before the year 100. */
function getUtcTime(year: number, month: number, day: number, hour: number, minute: number, second: number, ms: number): number {
  const wall = new Date(0);
  wall.setUTCFullYear(year, month, day);
  wall.setUTCHours(hour, minute, second, ms);
  return wall.getTime();
}

/**
 * The wall clock of an instant in a zone, as the milliseconds a UTC date with the
 * same figures has. Without a zone, or with an unknown one, the machine's.
 */
export function getWallTime(date: Date, timeZone?: string): number {
  if (timeZone === 'UTC') return date.getTime();
  const clock = timeZone ? getClock(timeZone) : null;
  if (!clock)
    return getUtcTime(
      date.getFullYear(), date.getMonth(), date.getDate(),
      date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds(),
    );
  const parts: Record<string, number> = {};
  for (const { type, value } of clock.formatToParts(date)) parts[type] = Number(value);
  return getUtcTime(parts.year!, parts.month! - 1, parts.day!, parts.hour!, parts.minute!, parts.second!, date.getUTCMilliseconds());
}

/** 1 March 1900: before it, spreadsheets count the days one off. */
const FIRST_DATE = Date.UTC(1900, 2, 1);

/** The day number a wall clock has in a sheet, or its text before March 1900. */
export function getSheetDate(wall: number): number | string {
  if (wall >= FIRST_DATE) return wall / 86_400_000 + 25_569;
  const text = new Date(wall).toISOString().slice(0, -1);
  return text.endsWith('T00:00:00.000') ? text.slice(0, 10) : text;
}
