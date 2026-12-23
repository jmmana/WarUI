import type { WarDateTimePickerRange } from './range-selection.js';

export type WarDateTimePickerTimePrecision =
  'hour' | 'minute' | 'second' | 'millisecond';
export interface WarDateTimePickerRangeTimes {
  start: string;
  end: string;
}
export type WarDateTimePickerTimeViolation =
  | 'time-order'
  | 'min-time'
  | 'max-time'
  | 'min-duration'
  | 'max-duration'
  | 'disabled-time';

export interface RangeTimeRules {
  precision: WarDateTimePickerTimePrecision;
  steps: { hour: number; minute: number; second: number };
  minTime?: string | undefined;
  maxTime?: string | undefined;
  minDuration?: number | undefined;
  maxDuration?: number | undefined;
  overnight?: boolean | undefined;
  disabled?: ((time: string, edge: 'start' | 'end') => boolean) | undefined;
}

const DAY_MIN = 1440;

/** Milliseconds since midnight for `HH:mm[:ss[.SSS]]`; NaN when malformed. */
export function timeMs(time: string): number {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(
    time.trim(),
  );
  if (!m) return NaN;
  const [h, mi, s = '0', ms = '0'] = [m[1]!, m[2]!, m[3], m[4]];
  if (+h > 24 || +mi > 59 || +s > 59) return NaN;
  return ((+h * 60 + +mi) * 60 + +s) * 1000 + +ms.padEnd(3, '0');
}

export function formatTimeMs(
  value: number,
  precision: WarDateTimePickerTimePrecision,
): string {
  const t = Math.max(0, Math.min(value, DAY_MIN * 60_000 - 1));
  const p = (n: number, w = 2) => String(Math.floor(n)).padStart(w, '0');
  const base = `${p(t / 3_600_000)}:${p((t / 60_000) % 60)}`;
  if (precision === 'hour') return `${p(t / 3_600_000)}:00`;
  if (precision === 'minute') return base;
  const sec = `${base}:${p((t / 1000) % 60)}`;
  return precision === 'second' ? sec : `${sec}.${p(t % 1000, 3)}`;
}

/** Drops finer units than the precision and snaps to the step of the finest unit. */
export function normalizeTime(
  time: string,
  rules: Pick<RangeTimeRules, 'precision' | 'steps'>,
): string {
  const t = timeMs(time);
  if (Number.isNaN(t)) return time;
  const unit =
    rules.precision === 'hour'
      ? 3_600_000 * rules.steps.hour
      : rules.precision === 'minute'
        ? 60_000 * rules.steps.minute
        : rules.precision === 'second'
          ? 1000 * rules.steps.second
          : 1;
  return formatTimeMs(Math.round(t / unit) * unit, rules.precision);
}

/** Length of the range in minutes, counting the end time on the end day. */
export function rangeMinutes(
  range: WarDateTimePickerRange,
  times: WarDateTimePickerRangeTimes,
): number | undefined {
  if (!range.start) return undefined;
  const day = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const end = range.end ?? range.start;
  const ms =
    day(end) - day(range.start) + timeMs(times.end) - timeMs(times.start);
  return Number.isNaN(ms) ? undefined : ms / 60_000;
}

export function timeViolation(
  range: WarDateTimePickerRange,
  times: WarDateTimePickerRangeTimes,
  rules: RangeTimeRules,
  only?: 'start' | 'end',
): WarDateTimePickerTimeViolation | undefined {
  for (const edge of only ? [only] : (['start', 'end'] as const)) {
    const t = timeMs(times[edge]);
    if (rules.minTime && t < timeMs(rules.minTime)) return 'min-time';
    if (rules.maxTime && t > timeMs(rules.maxTime)) return 'max-time';
    if (rules.disabled?.(times[edge], edge)) return 'disabled-time';
  }
  const minutes = rangeMinutes(range, times);
  if (minutes === undefined) return undefined;
  if (
    minutes < 0 &&
    !(rules.overnight && range.start === (range.end ?? range.start))
  )
    return 'time-order';
  const len = minutes < 0 ? minutes + DAY_MIN : minutes;
  if (rules.minDuration !== undefined && len < rules.minDuration)
    return 'min-duration';
  if (rules.maxDuration !== undefined && len > rules.maxDuration)
    return 'max-duration';
  return undefined;
}

export function durationText(minutes: number): string {
  const m = Math.abs(Math.round(minutes));
  const d = Math.floor(m / DAY_MIN);
  const h = Math.floor((m % DAY_MIN) / 60);
  return (
    [d ? `${d}d` : '', h ? `${h}h` : '', m % 60 ? `${m % 60}m` : '']
      .filter(Boolean)
      .join(' ') || '0m'
  );
}

/** Local date-time strings for both ends; all-day spans the whole days. */
export function rangeDateTimes(
  range: WarDateTimePickerRange,
  times: WarDateTimePickerRangeTimes,
  allDay: boolean,
  exclusiveEnd: boolean,
): { start: string | null; end: string | null } {
  const addDay = (d: string) =>
    new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000)
      .toISOString()
      .slice(0, 10);
  const startDay = range.start;
  const endDay = range.end ?? range.start;
  const start = startDay
    ? `${startDay}T${allDay ? '00:00' : times.start}`
    : null;
  if (!endDay) return { start, end: null };
  if (allDay)
    return {
      start,
      end: exclusiveEnd ? `${addDay(endDay)}T00:00` : `${endDay}T23:59:59.999`,
    };
  return { start, end: times.end ? `${endDay}T${times.end}` : null };
}

/** The UTC instant of a local date-time in an IANA zone; null when the time falls in a DST gap and gaps are rejected. */
export function zonedInstant(
  local: string,
  zone: string,
  gap: 'forward' | 'reject' = 'forward',
): number | null {
  const wall = Date.parse(
    `${local.slice(0, 19)}${local.length === 16 ? ':00' : ''}Z`,
  );
  if (Number.isNaN(wall)) return null;
  const offsetAt = (t: number): number => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(t);
    const g = (k: string) => Number(parts.find((p) => p.type === k)?.value);
    return (
      Date.UTC(
        g('year'),
        g('month') - 1,
        g('day'),
        g('hour'),
        g('minute'),
        g('second'),
      ) -
      Math.floor(t / 1000) * 1000
    );
  };
  let t = wall - offsetAt(wall);
  t = wall - offsetAt(t);
  const back = t + offsetAt(t);
  if (back !== wall && gap === 'reject') return null;
  return t;
}
