/** Wall-clock time in a time zone, from `Intl` alone. A wall time is written as the UTC millisecond that reads the same. */

export const DAY = 86_400_000;

const formats = new Map<string, Intl.DateTimeFormat>();

function getZoneFormat(zone: string): Intl.DateTimeFormat {
  let format = formats.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formats.set(zone, format);
  }
  return format;
}

/** True when the runtime knows the zone; `local` and `UTC` always are. */
export function isKnownZone(zone: string): boolean {
  if (zone === 'UTC' || zone === 'local') return true;
  try {
    getZoneFormat(zone);
    return true;
  } catch {
    return false;
  }
}

/** The wall time the zone shows at an instant. */
export function getWallTime(instant: number, zone: string): number {
  if (zone === 'UTC') return instant;
  if (zone === 'local')
    return instant - new Date(instant).getTimezoneOffset() * 60_000;
  const read: Record<string, number> = {};
  for (const part of getZoneFormat(zone).formatToParts(instant))
    read[part.type] = Number(part.value);
  const date = new Date(0);
  date.setUTCFullYear(read.year!, read.month! - 1, read.day);
  date.setUTCHours(read.hour! % 24, read.minute, read.second, 0);
  // The parts stop at seconds.
  return date.getTime() + (((instant % 1000) + 1000) % 1000);
}

/** Milliseconds the zone is ahead of UTC at an instant. */
export function getZoneOffset(instant: number, zone: string): number {
  return getWallTime(instant, zone) - instant;
}

/** The instants that read as `wall`: none when the clock jumps over it, two when it repeats. */
export function getInstants(wall: number, zone: string): number[] {
  const offsets = new Set([
    getZoneOffset(wall - DAY, zone),
    getZoneOffset(wall + DAY, zone),
  ]);
  return [...offsets]
    .filter((offset) => getZoneOffset(wall - offset, zone) === offset)
    .map((offset) => wall - offset)
    .sort((a, b) => a - b);
}

/** The first instant at `wall`, or the first one after it when the clock jumps over it. */
export function getFirstInstant(wall: number, zone: string): number {
  const [first] = getInstants(wall, zone);
  if (first !== undefined) return first;
  let low = wall - getZoneOffset(wall + DAY, zone) - 1;
  let high = wall - getZoneOffset(wall - DAY, zone) + 1;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (getWallTime(middle, zone) < wall) low = middle;
    else high = middle;
  }
  return high;
}
