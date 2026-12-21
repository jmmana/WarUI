import type { WarPivotGridPeriodUnit, WarPivotGridFilter } from './pivot-filter-types.js';

// -------------------------------------------------------------------- dates

const DAY = 86_400_000;


function getDay(d: Date, timeZone?: string): number {
  if (!timeZone) return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(n('year'), n('month') - 1, n('day'));
}


const parseFilterDate = (v: Date | string | undefined): Date | undefined =>
  v === undefined ? undefined : v instanceof Date ? v : new Date(v);


/** First and last calendar day (UTC midnight ms) of the period `shift` away. */
export function getPeriodRange(
  day: number,
  unit: WarPivotGridPeriodUnit,
  shift: number,
  fiscalStart = 1,
  weekStart = 0,
): [number, number] {
  const d = new Date(day);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  switch (unit) {
    case 'day':
      return [day + shift * DAY, day + shift * DAY];
    case 'week': {
      const dow = (d.getUTCDay() - weekStart + 7) % 7;
      const start = day - dow * DAY + shift * 7 * DAY;
      return [start, start + 6 * DAY];
    }
    case 'month': {
      const s = Date.UTC(y, m + shift, 1);
      return [s, Date.UTC(y, m + shift + 1, 0)];
    }
    case 'quarter': {
      const fy = fiscalStart - 1;
      const offset = (m - fy + 12) % 12;
      const qStart = m - (offset % 3) + shift * 3;
      return [Date.UTC(y, qStart, 1), Date.UTC(y, qStart + 3, 0)];
    }
    case 'year': {
      const fy = fiscalStart - 1;
      const startYear = m >= fy ? y : y - 1;
      return [
        Date.UTC(startYear + shift, fy, 1),
        Date.UTC(startYear + shift + 1, fy, 0),
      ];
    }
  }
}


/** Tells whether a date value matches a date filter. */
export function isDateMatch(
  f: Extract<WarPivotGridFilter, { type: 'date' }>,
  value: unknown,
  now: Date = new Date(),
): boolean {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return false;
  const d = getDay(value, f.timeZone);
  const op = f.operator ?? (f.relative ? 'relative' : 'between');
  if (op === 'relative' && f.relative) {
    const ref = getDay(parseFilterDate(f.referenceDate) ?? now, f.timeZone);
    const { unit, direction } = f.relative;
    const n = Math.max(1, f.relative.count ?? 1);
    const fy = f.fiscalYearStartMonth ?? 1;
    const ws = f.weekStartDay ?? 0;
    const cur = getPeriodRange(ref, unit, 0, fy, ws);
    if (direction === 'this') return d >= cur[0] && d <= cur[1];
    if (direction === 'last') {
      const first = getPeriodRange(ref, unit, -n, fy, ws)[0];
      const last = f.relative.includeCurrent
        ? cur[1]
        : getPeriodRange(ref, unit, -1, fy, ws)[1];
      return d >= first && d <= last;
    }
    const first = f.relative.includeCurrent
      ? cur[0]
      : getPeriodRange(ref, unit, 1, fy, ws)[0];
    const last = getPeriodRange(ref, unit, n, fy, ws)[1];
    return d >= first && d <= last;
  }
  const from = parseFilterDate(f.from);
  const to = parseFilterDate(f.to);
  const lo = from ? getDay(from, f.timeZone) : undefined;
  const hi = to ? getDay(to, f.timeZone) : undefined;
  if (op === 'before') return hi !== undefined && d < hi;
  if (op === 'after') return lo !== undefined && d > lo;
  if (op === 'equals') return lo !== undefined && d === lo;
  return (lo === undefined || d >= lo) && (hi === undefined || d <= hi);
}
