const DAY = 86_400_000;
const formatters = new Map<string, Intl.DateTimeFormat>();

/** Broken-down wall-clock time. `month` is 1-12. */
export interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
}

export type OverlapPolicy = 'earlier' | 'later';

/** Resolves `'local'` or an empty zone to the system IANA zone. */
export function resolveZone(zone: string | undefined): string {
  if (zone === undefined || zone === '' || zone === 'local')
    return new Intl.DateTimeFormat().resolvedOptions().timeZone;
  return zone;
}

export function isValidZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

function formatter(zone: string): Intl.DateTimeFormat {
  let f = formatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(zone, f);
  }
  return f;
}

/** Offset of `zone` at an instant, in ms, as `wall - instant`. */
export function offsetAt(instant: number, zone: string): number {
  if (zone === 'UTC') return 0;
  const get = new Map<string, number>();
  for (const part of formatter(zone).formatToParts(new Date(instant)))
    get.set(part.type, Number(part.value));
  const wall = Date.UTC(
    get.get('year') ?? 1970,
    (get.get('month') ?? 1) - 1,
    get.get('day') ?? 1,
    (get.get('hour') ?? 0) % 24,
    get.get('minute') ?? 0,
    get.get('second') ?? 0,
  );
  const seconds = instant - (((instant % 1000) + 1000) % 1000);
  return wall - seconds;
}

/** Wall-clock milliseconds (a UTC-encoded local time) of an instant in a zone. */
export function instantToWall(instant: number, zone: string): number {
  return instant + offsetAt(instant, zone);
}

/**
 * Converts wall-clock time to an instant. A time inside a DST gap moves forward by the gap
 * length; a time that occurs twice takes the earlier or later occurrence per `overlap`.
 */
export function wallToInstant(
  wall: number,
  zone: string,
  overlap: OverlapPolicy = 'earlier',
): number {
  if (zone === 'UTC') return wall;
  const before = offsetAt(wall - DAY, zone);
  const after = offsetAt(wall + DAY, zone);
  const valid: number[] = [];
  for (const offset of new Set([before, after])) {
    const t = wall - offset;
    if (offsetAt(t, zone) === offset) valid.push(t);
  }
  if (valid.length === 0) return wall - before;
  valid.sort((a, b) => a - b);
  return (overlap === 'earlier' ? valid[0] : valid.at(-1)) ?? wall - before;
}

export function wallParts(wall: number): WallParts {
  const d = new Date(wall);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    millisecond: d.getUTCMilliseconds(),
  };
}

/** Builds wall milliseconds; `undefined` when the calendar date does not exist (e.g. Feb 30). */
export function partsToWall(p: Partial<WallParts>): number | undefined {
  const year = p.year ?? 1970;
  const month = p.month ?? 1;
  const day = p.day ?? 1;
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  d.setUTCHours(p.hour ?? 0, p.minute ?? 0, p.second ?? 0, p.millisecond ?? 0);
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day ||
    (p.hour ?? 0) > 23 ||
    (p.minute ?? 0) > 59 ||
    (p.second ?? 0) > 59
  )
    return undefined;
  return d.getTime();
}
