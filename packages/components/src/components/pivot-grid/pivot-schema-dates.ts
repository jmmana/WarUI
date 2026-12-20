import type { PivotDateHierarchy, PivotDateMember, PivotDateLevel } from './pivot-schema-types.js';

// ---------------------------------------------------------------- dates

const zoneFormatters = new Map<string, Intl.DateTimeFormat>();


/** Calendar parts of `d` in `timeZone`. */
export function zonedParts(
  d: Date,
  timeZone = 'UTC',
): { year: number; month: number; day: number; weekday: number } {
  if (timeZone === 'UTC')
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      weekday: d.getUTCDay(),
    };
  if (timeZone === 'local')
    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: d.getDay(),
    };
  let f = zoneFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    zoneFormatters.set(timeZone, f);
  }
  const p = Object.fromEntries(
    f.formatToParts(d).map((x) => [x.type, Number(x.value)]),
  ) as Record<string, number>;
  const year = p['year'] ?? 1970;
  const month = p['month'] ?? 1;
  const day = p['day'] ?? 1;
  return {
    year,
    month,
    day,
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}


/** ISO 8601 week number and week year. */
export function isoWeek(
  year: number,
  month: number,
  day: number,
): { week: number; weekYear: number } {
  const d = new Date(Date.UTC(year, month - 1, day));
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dow);
  const weekYear = d.getUTCFullYear();
  const start = Date.UTC(weekYear, 0, 1);
  return {
    week: Math.ceil(((d.getTime() - start) / 86400000 + 1) / 7),
    weekYear,
  };
}


/** The member of every level for one date. */
export function dateMember(d: Date, h: PivotDateHierarchy): PivotDateMember {
  const { year, month, day, weekday } = zonedParts(d, h.timeZone);
  const start = h.fiscalYearStartMonth ?? 1;
  const fiscalYear = start > 1 && month < start ? year - 1 : year;
  const offset = (month - start + 12) % 12;
  let week: number;
  if ((h.weekRule ?? 'iso') === 'iso') week = isoWeek(year, month, day).week;
  else {
    const first = new Date(Date.UTC(year, 0, 1)).getUTCDay();
    const dayOfYear = Math.round(
      (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000,
    );
    const ws = h.weekStartDay ?? 0;
    week = Math.floor((dayOfYear + ((first - ws + 7) % 7)) / 7) + 1;
  }
  void weekday;
  return {
    year: fiscalYear,
    quarter: Math.floor(offset / 3) + 1,
    month: offset + 1,
    week,
    day,
  };
}


const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];


/** Key, label and chronological sort value of one level. */
export function dateLevelInfo(
  level: PivotDateLevel,
  m: PivotDateMember,
  h: PivotDateHierarchy,
): { key: string; label: string; sort: number } {
  const start = h.fiscalYearStartMonth ?? 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  const custom = h.memberFormat?.(level, m);
  switch (level) {
    case 'year':
      return {
        key: String(m.year),
        label: custom ?? (start > 1 ? `FY${m.year}` : String(m.year)),
        sort: m.year,
      };
    case 'quarter':
      return {
        key: `Q${m.quarter}`,
        label: custom ?? `Q${m.quarter}`,
        sort: m.quarter,
      };
    case 'month': {
      const cal = (m.month - 1 + start - 1) % 12;
      return {
        key: pad(cal + 1),
        label: custom ?? MONTHS[cal] ?? '',
        sort: m.month,
      };
    }
    case 'week':
      return {
        key: `W${pad(m.week)}`,
        label: custom ?? `W${pad(m.week)}`,
        sort: m.week,
      };
    default:
      return { key: pad(m.day), label: custom ?? pad(m.day), sort: m.day };
  }
}
