/** A sheet has no time zone: its date cells hold the wall clock the view shows. */

const clocks = new Map<string, Intl.DateTimeFormat>();

function getClock(timeZone?: string): Intl.DateTimeFormat {
  // Not kept without a zone: the machine's own may change.
  const kept = timeZone ? clocks.get(timeZone) : undefined;
  if (kept) return kept;
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  if (timeZone) clocks.set(timeZone, clock);
  return clock;
}

/**
 * The wall clock of an instant in a zone, as the milliseconds a UTC date with the
 * same figures has. Without a zone, or with an unknown one, the machine's.
 */
export function getWallTime(date: Date, timeZone?: string): number {
  if (timeZone === 'UTC') return date.getTime();
  let clock: Intl.DateTimeFormat;
  try {
    clock = getClock(timeZone);
  } catch {
    clock = getClock();
  }
  const parts: Record<string, number> = {};
  for (const { type, value } of clock.formatToParts(date)) parts[type] = Number(value);
  const wall = new Date(0);
  wall.setUTCFullYear(parts.year!, parts.month! - 1, parts.day);
  wall.setUTCHours(parts.hour!, parts.minute, parts.second, date.getUTCMilliseconds());
  return wall.getTime();
}

/** 1 March 1900: before it, spreadsheets count the days one off. */
const FIRST_DATE = Date.UTC(1900, 2, 1);

/** The day number a wall clock has in a sheet, or its text before March 1900. */
export function getSheetDate(wall: number): number | string {
  if (wall >= FIRST_DATE) return wall / 86_400_000 + 25_569;
  const text = new Date(wall).toISOString().slice(0, -1);
  return text.endsWith('T00:00:00.000') ? text.slice(0, 10) : text;
}
