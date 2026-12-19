import type { WarSliderScale, WarSliderScaleFn, WarSliderAxis, WarSliderValueType } from './slider-option-types.js';
import { MS_PER_DAY } from './slider-value-parsing.js';

export interface ComputeTicksOptions {
  ticks: number | boolean | null;
  minorTicks: number;
  min: number;
  max: number;
  step: number;
  scale: WarSliderScale;
  scaleExponent: number;
  scaleFn?: WarSliderScaleFn | null;
  axis: WarSliderAxis;
  type: WarSliderValueType;
  locale: string;
  timeZone: string;
  trackWidth: number;
  formatTick: (raw: number) => string;
  tickFormat?: ((value: number | Date, locale: string) => string) | null;
}


/** Formats a time-of-day axis tick from seconds. */
function formatTimeAxisTick(raw: number, locale: string, tz: string): string {
  const totalSec = Math.max(0, Math.round(raw));
  const d = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: tz,
    }).format(d);
  } catch {
    const h = Math.floor(totalSec / 3600) % 24;
    const m = Math.floor((totalSec % 3600) / 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

}

export function formatAxisTick(
  raw: number,
  axis: WarSliderAxis,
  span: number,
  locale: string,
  timeZone: string,
): string {
  const tz = timeZone || 'UTC';
  if (axis === 'time') return formatTimeAxisTick(raw, locale, tz);

  const d = new Date(raw);
  try {
    if (axis === 'datetime' && span <= MS_PER_DAY * 2) {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: tz,
      }).format(d);
    }
    if (span >= MS_PER_DAY * 365 * 2) {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        timeZone: tz,
      }).format(d);
    }
    if (span >= MS_PER_DAY * 60) {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        year: span >= MS_PER_DAY * 300 ? 'numeric' : undefined,
        timeZone: tz,
      }).format(d);
    }
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      timeZone: tz,
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}


export function generateDateAxisValues(min: number, max: number): number[] {
  const span = max - min;
  if (span <= 0) return [min];

  // Multi-year spans: Jan 1 of each year.
  if (span >= MS_PER_DAY * 365 * 2) {
    return generateYearMarks(min, max);
  }

  // Multi-month spans (>= 60 days): 1st of each month (respects leap days & month lengths).
  if (span >= MS_PER_DAY * 60) {
    return generateMonthMarks(min, max);
  }

  // Multi-week spans (>= 14 days): weekly marks (7 days).
  if (span >= MS_PER_DAY * 14) {
    return generateWeekMarks(min, max);
  }

  // Day-level spans (>= 2 days): daily marks.
  if (span >= MS_PER_DAY * 2) {
    return generateDayMarks(min, max);
  }

  // Sub-2-day spans: 4-hour or 6-hour marks.
  const hourMs = 3_600_000;
  const interval = span > MS_PER_DAY ? hourMs * 6 : hourMs * 4;
  const out: number[] = [];
  for (let ts = min; ts <= max + 1; ts += interval) {
    out.push(Math.min(max, ts));
    if (ts >= max) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}


/** Generates Jan 1 marks for multi-year spans. */
function generateYearMarks(min: number, max: number) {
  const startYear = new Date(min).getUTCFullYear();
  const endYear = new Date(max).getUTCFullYear();
  const yearSpan = Math.max(1, endYear - startYear);
  const stride = yearSpan > 10 ? Math.ceil(yearSpan / 6) : 1;
  const out: number[] = [];
  for (let y = startYear; y <= endYear; y += stride) {
    const ts = Date.UTC(y, 0, 1);
    if (ts >= min && ts <= max) out.push(ts);
  }
  if (out.length === 0 || out[0]! > min) out.unshift(min);
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

/** Generates first-of-month marks for multi-month spans. */
function generateMonthMarks(min: number, max: number) {
  const start = new Date(min);
  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();
  const out: number[] = [];
  let guard = 0;
  while (guard < 48) {
    guard += 1;
    const ts = Date.UTC(year, month, 1);
    if (ts > max) break;
    if (ts >= min) out.push(ts);
    month += 1;
    if (month >= 12) {
      month = 0;
      year += 1;
    }
  }
  if (out.length === 0 || out[0]! > min) out.unshift(min);
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

/** Generates weekly marks for multi-week spans. */
function generateWeekMarks(min: number, max: number) {
  const out: number[] = [];
  const weekMs = MS_PER_DAY * 7;
  for (let ts = min; ts <= max + 1; ts += weekMs) {
    out.push(Math.min(max, ts));
    if (ts >= max) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

/** Generates daily marks for day-level spans. */
function generateDayMarks(min: number, max: number) {
  const out: number[] = [];
  for (let ts = min; ts <= max + 1; ts += MS_PER_DAY) {
    out.push(Math.min(max, ts));
    if (ts >= max) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}

export function generateTimeAxisValues(min: number, max: number): number[] {
  const span = max - min;
  if (span <= 0) return [min];
  let interval = 3600 * 6; // 6h
  if (span <= 3600) interval = 900; // 15m
  else if (span <= 3600 * 3) interval = 1800; // 30m
  else if (span <= 3600 * 8) interval = 3600; // 1h
  else if (span <= 3600 * 16) interval = 3600 * 2; // 2h
  else if (span <= 3600 * 24) interval = 3600 * 4; // 4h

  const out: number[] = [];
  const first = Math.ceil(min / interval) * interval;
  if (first > min) out.push(min);
  for (let v = first; v <= max; v += interval) {
    out.push(v);
    if (out.length > 60) break;
  }
  if (out[out.length - 1]! < max) out.push(max);
  return out;
}
