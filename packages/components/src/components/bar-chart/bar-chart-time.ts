/** Time and duration value scales: calendar ticks in a time zone and labels. */
export type TimeInterval = 'hour' | 'day' | 'week' | 'month' | 'year';

/** Date, epoch milliseconds or ISO string to epoch milliseconds, or NaN. */
export function toMs(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const text = value.trim();
    if (/^\d+$/.test(text) && text.length > 8) return Number(text);
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00Z` : text;
    return Date.parse(iso);
  }
  return NaN;
}

const cache = new Map<string, Intl.DateTimeFormat>();
function parts(
  ms: number,
  zone: string,
): { y: number; m: number; d: number; h: number; min: number } {
  let fmt = cache.get(zone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: zone === 'local' ? undefined : zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    cache.set(zone, fmt);
  }
  const out: Record<string, number> = {};
  for (const p of fmt.formatToParts(ms))
    if (p.type !== 'literal') out[p.type] = Number(p.value);
  return {
    y: out.year!,
    m: out.month! - 1,
    d: out.day!,
    h: out.hour!,
    min: out.minute!,
  };
}

/** Instant of local wall time y-m-d h:00 in `zone`. */
export function fromLocal(
  y: number,
  m: number,
  d: number,
  h: number,
  zone: string,
): number {
  const wall = Date.UTC(y, m, d, h);
  let guess = wall;
  for (let i = 0; i < 3; i++) {
    const p = parts(guess, zone);
    const seen = Date.UTC(p.y, p.m, p.d, p.h, p.min);
    guess += wall - seen;
  }
  return guess;
}

const HOUR = 3_600_000;
const SPANS: [TimeInterval, number][] = [
  ['hour', HOUR],
  ['day', 24 * HOUR],
  ['week', 7 * 24 * HOUR],
  ['month', 30 * 24 * HOUR],
  ['year', 365 * 24 * HOUR],
];

export function pickInterval(
  min: number,
  max: number,
  count: number,
): TimeInterval {
  const span = Math.max(1, max - min);
  for (const [name, size] of SPANS) if (span / size <= count * 1.5) return name;
  return 'year';
}

/** Ticks on calendar boundaries of `zone`; DST changes never duplicate or skip a day. */
export function timeTicks(
  min: number,
  max: number,
  count: number,
  zone = 'UTC',
  interval: TimeInterval | 'auto' = 'auto',
): number[] {
  const unit = interval === 'auto' ? pickInterval(min, max, count) : interval;
  const first = parts(min, zone);
  const out: number[] = [];
  let y = first.y;
  let m = first.m;
  let d = first.d;
  let h = first.h;
  if (unit === 'month') d = 1;
  if (unit === 'year') {
    m = 0;
    d = 1;
  }
  if (unit !== 'hour') h = 0;
  if (unit === 'week') {
    const dow = new Date(Date.UTC(y, m, d)).getUTCDay();
    d -= (dow + 6) % 7;
  }
  for (let guard = 0; guard < 2000; guard++) {
    const at = fromLocal(y, m, d, h, zone);
    if (at > max) break;
    if (at >= min) out.push(at);
    if (unit === 'hour') h += 1;
    else if (unit === 'day') d += 1;
    else if (unit === 'week') d += 7;
    else if (unit === 'month') m += 1;
    else y += 1;
  }
  return out;
}

export function formatTime(ms: number, zone = 'UTC', pattern?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: zone === 'local' ? undefined : zone,
  };
  if (pattern === 'time')
    Object.assign(options, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  else if (pattern === 'datetime')
    Object.assign(options, { dateStyle: 'medium', timeStyle: 'short' });
  else
    Object.assign(options, { year: 'numeric', month: 'short', day: 'numeric' });
  return new Intl.DateTimeFormat('en-US', options).format(ms);
}

/** `1h`, `1h 30m`, `45s`, `2d 3h`: the largest sensible units. */
export function formatDuration(ms: number): string {
  const negative = ms < 0;
  let rest = Math.round(Math.abs(ms) / 1000);
  if (rest === 0) return '0s';
  const units: [string, number][] = [
    ['d', 86400],
    ['h', 3600],
    ['m', 60],
    ['s', 1],
  ];
  const out: string[] = [];
  for (const [label, size] of units) {
    const n = Math.floor(rest / size);
    rest -= n * size;
    if (n) out.push(`${n}${label}`);
    if (out.length === 2) break;
  }
  return (negative ? '-' : '') + out.join(' ');
}

const STEPS = [
  1,
  5,
  10,
  15,
  30,
  60,
  300,
  600,
  900,
  1800,
  3600,
  3 * 3600,
  6 * 3600,
  12 * 3600,
  86400,
  7 * 86400,
];

/** Ticks at round durations: seconds, minutes, hours and days. */
export function durationTicks(
  min: number,
  max: number,
  count: number,
): number[] {
  const wanted = (max - min) / 1000 / Math.max(1, count);
  const step =
    (STEPS.find((s) => s >= wanted) ?? Math.ceil(wanted / 86400) * 86400) *
    1000;
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) out.push(t);
  return out;
}
