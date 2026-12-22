import {
  instantToWall,
  isValidZone,
  partsToWall,
  resolveZone,
  wallParts,
  wallToInstant,
} from '@warlockcode/warui-core/datetime/zone';

const DAY = 86_400_000;
const MAX_WORK_DAYS = 3660;

/** Longest accepted duration or offset (about 100 years) so arithmetic stays exact. */
export const MAX_SPAN_MS = 3.2e12;

export type WarCountdownRepeat =
  'daily' | 'weekly' | 'monthly' | 'month-end' | 'yearly';
export const REPEAT_RULES: readonly WarCountdownRepeat[] = [
  'daily',
  'weekly',
  'monthly',
  'month-end',
  'yearly',
];

/** Working time supplied by the host. Weekdays are 0 (Sunday) to 6 (Saturday). */
export interface WarCountdownWorkCalendar {
  /** Working weekdays. Defaults to Monday to Friday. */
  days?: readonly number[];
  /** Shifts as `HH:MM-HH:MM` in the calendar zone. Defaults to `09:00-17:00`. */
  shifts?: readonly string[];
  /** Non-working dates as `YYYY-MM-DD`. */
  holidays?: readonly string[];
}

export type WarCountdownTargetValue = string | number | Date;

const ISO =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?\s*(Z|[+-]\d{2}(?::?\d{2})?)?$/i;

/** Resolves a zone name, falling back to the system zone when it is unknown. */
export function safeZone(zone: string | undefined): string {
  const resolved = resolveZone(zone?.trim());
  return isValidZone(resolved) ? resolved : resolveZone(undefined);
}

/**
 * Converts a date, timestamp (ms) or ISO string to an instant. An ISO value without an
 * offset is read as wall-clock time in `zone`. Returns `undefined` when it is invalid.
 * @exception default-path
 */
export function parseTarget(value: unknown, zone?: string): number | undefined {
  if (value instanceof Date) return finite(value.getTime());
  if (typeof value === 'number') return finite(value);
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (/^-?\d+(\.\d+)?$/.test(text)) return finite(Number(text));
  const match = ISO.exec(text);
  if (!match) return undefined;
  const [, y, mo, d, h = '0', mi = '0', s = '0', ms = '0', offset] = match;
  const parts = {
    year: Number(y),
    month: Number(mo),
    day: Number(d),
    hour: Number(h),
    minute: Number(mi),
    second: Number(s),
    millisecond: Number(ms.padEnd(3, '0')),
  };
  const wall = partsToWall(parts);
  if (wall === undefined) return undefined;
  if (offset === undefined) return wallToInstant(wall, safeZone(zone));
  if (offset.toUpperCase() === 'Z') return wall;
  const sign = offset.startsWith('-') ? -1 : 1;
  const digits = offset.slice(1).replace(':', '');
  const hours = Number(digits.slice(0, 2));
  const minutes = Number(digits.slice(2) || '0');
  if (hours > 23 || minutes > 59) return undefined;
  return wall - sign * (hours * 60 + minutes) * 60_000;
}

function finite(value: number): number | undefined {
  return Number.isFinite(value) ? value : undefined;
}

/**
 * Parses a span: a number is milliseconds; a string accepts a unit suffix
 * (`ms`, `s`, `m`, `h`, `d`) and defaults to milliseconds. Negative or invalid
 * values return `undefined`; huge values are capped at {@link MAX_SPAN_MS}.
 * @exception default-path
 */
export function parseSpan(value: unknown, signed = false): number | undefined {
  let ms: number | undefined;
  if (typeof value === 'number') ms = value;
  else if (typeof value === 'string') {
    const match = /^\s*(-?\d+(?:\.\d+)?)\s*(ms|s|m|h|d)?\s*$/i.exec(value);
    if (match) {
      const unit = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: DAY };
      const key = (match[2] ?? 'ms').toLowerCase() as keyof typeof unit;
      ms = Number(match[1]) * unit[key];
    }
  }
  if (ms === undefined || !Number.isFinite(ms)) return undefined;
  if (!signed && ms < 0) return undefined;
  return Math.max(-MAX_SPAN_MS, Math.min(MAX_SPAN_MS, ms));
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * First occurrence of the recurring `target` strictly after `now`. The rule keeps the
 * target's wall-clock time in `zone`, so it survives daylight saving changes.
 */
export function nextOccurrence(
  target: number,
  rule: WarCountdownRepeat,
  now: number,
  zone: string,
): number {
  if (now < target) return target;
  const tw = instantToWall(target, zone);
  const nw = instantToWall(now, zone);
  const t = wallParts(tw);
  const nowParts = wallParts(nw);
  const timeOfDay = tw - Date.UTC(t.year, t.month - 1, t.day);
  const at = (year: number, month: number, day: number): number =>
    Date.UTC(year, month - 1, day) + timeOfDay;
  const toInstant = (wall: number): number => wallToInstant(wall, zone);
  let wall: number;
  if (rule === 'daily' || rule === 'weekly') {
    const step = rule === 'daily' ? DAY : 7 * DAY;
    wall = tw + Math.floor((nw - tw) / step) * step;
    while (toInstant(wall) <= now) wall += step;
    return toInstant(wall);
  }
  for (let i = 0; i < 5000; i++) {
    let year = nowParts.year;
    let month = nowParts.month;
    if (rule === 'yearly') {
      year += i;
      month = t.month;
    } else {
      month += i;
      year += Math.floor((month - 1) / 12);
      month = ((month - 1) % 12) + 1;
    }
    const last = daysInMonth(year, month);
    const day = rule === 'month-end' ? last : Math.min(t.day, last);
    wall = at(year, month, day);
    const instant = toInstant(wall);
    if (instant > now) return instant;
  }
  return target;
}

function minutesOfDay(text: string): number | undefined {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
  if (!match) return undefined;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return Number(match[2]) < 60 && minutes <= 1440 ? minutes : undefined;
}

function shiftsOf(calendar: WarCountdownWorkCalendar): [number, number][] {
  const shifts: [number, number][] = [];
  for (const text of calendar.shifts ?? ['09:00-17:00']) {
    const [from, to] = String(text).split('-');
    const a = minutesOfDay(from ?? '');
    const b = minutesOfDay(to ?? '');
    if (a !== undefined && b !== undefined && b > a)
      shifts.push([a * 60_000, b * 60_000]);
  }
  return shifts.length ? shifts : [[9 * 3_600_000, 17 * 3_600_000]];
}

/** Working milliseconds between two instants under the calendar (capped at ten years). */
export function workingMs(
  from: number,
  to: number,
  calendar: WarCountdownWorkCalendar,
  zone: string,
): number {
  if (!(to > from)) return 0;
  const start = instantToWall(from, zone);
  const end = instantToWall(to, zone);
  const days = new Set(
    (calendar.days ?? [1, 2, 3, 4, 5]).filter((day) => day >= 0 && day <= 6),
  );
  const holidays = new Set(calendar.holidays ?? []);
  const shifts = shiftsOf(calendar);
  let total = 0;
  let day = Math.floor(start / DAY) * DAY;
  for (let i = 0; day < end && i < MAX_WORK_DAYS; i++, day += DAY) {
    const date = new Date(day);
    if (!days.has(date.getUTCDay())) continue;
    if (holidays.has(date.toISOString().slice(0, 10))) continue;
    for (const [a, b] of shifts) {
      const overlap = Math.min(day + b, end) - Math.max(day + a, start);
      if (overlap > 0) total += overlap;
    }
  }
  return total;
}

export interface WarCountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Whole seconds shown, rounded up for a countdown and down for elapsed time. */
  total: number;
}

/** Split time, run by the default mount. @exception default-path */
export function splitTime(
  ms: number,
  direction: 'down' | 'up',
): WarCountdownParts {
  const safe = Math.max(0, ms);
  const total = Math.floor(
    direction === 'down' ? Math.ceil(safe / 1000) : safe / 1000,
  );
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
    total,
  };
}

/** Format parts, run by the default mount. @exception default-path */
export function formatParts(parts: WarCountdownParts): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  const clock = `${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`;
  return parts.days > 0 ? `${parts.days}d ${clock}` : clock;
}

/** Parses `announce-at` thresholds (seconds, comma separated) into a sorted list. @exception default-path */
export function parseThresholds(value: unknown): number[] {
  const items = Array.isArray(value)
    ? value
    : (typeof value === 'string' ? value : '').split(',');
  const seconds = items
    .map((item) =>
      parseSpan(
        typeof item === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(item)
          ? `${item}s`
          : item,
      ),
    )
    .filter((n): n is number => n !== undefined)
    .map((ms) => Math.round(ms / 1000));
  return [...new Set(seconds)].sort((a, b) => b - a);
}

/**
 * Smallest threshold crossed when the shown seconds move from `previous` to `current`
 * (downwards for a countdown, upwards for elapsed time).
 */
export function crossedThreshold(
  thresholds: readonly number[],
  previous: number,
  current: number,
  direction: 'down' | 'up',
): number | undefined {
  const crossed = thresholds.filter((t) =>
    direction === 'down'
      ? previous > t && current <= t
      : t > 0 && previous < t && current >= t,
  );
  if (!crossed.length) return undefined;
  return direction === 'down' ? Math.min(...crossed) : Math.max(...crossed);
}

/** Spoken form such as "2 hours, 5 minutes" in the given locale. */
export function spokenDuration(
  parts: WarCountdownParts,
  locale: string,
): string {
  const units = [
    ['day', parts.days],
    ['hour', parts.hours],
    ['minute', parts.minutes],
    ['second', parts.seconds],
  ] as const;
  const shown = units.filter(([, n]) => n > 0).slice(0, 2);
  if (!shown.length) shown.push(['second', 0] as never);
  const items = shown.map(([unit, n]) =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit,
      unitDisplay: 'long',
    }).format(n),
  );
  return new Intl.ListFormat(locale, { type: 'unit', style: 'long' }).format(
    items,
  );
}
