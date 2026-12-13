import type { BusinessOverride, BusinessRange } from './extra-options.js';
import { parseTime } from './time-grid.js';

/** Business-hour ranges per date (CALE-A03-F11, F12). Pure. */

export type MinuteRange = readonly [start: number, end: number];

export interface BusinessSettings {
  businessHours: boolean | BusinessRange | BusinessRange[];
  businessHoursOverrides: readonly BusinessOverride[];
}

const DEFAULT_RANGE: BusinessRange = { daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' };

function toMinutes(range: { startTime: string; endTime: string }): MinuteRange | null {
  const start = parseTime(range.startTime);
  const end = parseTime(range.endTime);
  return start === null || end === null || end <= start ? null : [start, end];
}

function merge(ranges: MinuteRange[]): MinuteRange[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const [start, end] of sorted) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

/** Minutes of `date` (local, `YYYY-MM-DD`) that count as business time; empty when closed. */
export function businessRanges(settings: BusinessSettings, iso: string): MinuteRange[] {
  const override = settings.businessHoursOverrides.find((o) => o.date === iso);
  if (override) {
    if (override.ranges === 'closed') return [];
    return merge(override.ranges.map(toMinutes).filter((r): r is MinuteRange => r !== null));
  }
  if (settings.businessHours === false) return [[0, 1440]];
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const weekday = new Date(y, m - 1, d).getDay();
  const list =
    settings.businessHours === true
      ? [DEFAULT_RANGE]
      : Array.isArray(settings.businessHours)
        ? settings.businessHours
        : [settings.businessHours];
  const out: MinuteRange[] = [];
  for (const range of list) {
    if (!(range.daysOfWeek ?? DEFAULT_RANGE.daysOfWeek ?? []).includes(weekday)) continue;
    const minutes = toMinutes(range);
    if (minutes) out.push(minutes);
  }
  return merge(out);
}

/** Whether `[start, end)` lies entirely inside business time. */
export function insideBusiness(ranges: readonly MinuteRange[], start: number, end: number): boolean {
  return ranges.some(([a, b]) => start >= a && end <= b);
}

export function businessActive(settings: BusinessSettings): boolean {
  return settings.businessHours !== false || settings.businessHoursOverrides.length > 0;
}
