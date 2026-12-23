import { DAY } from './pivot-i18n-dates.js';

/* ------------------------------ fiscal ------------------------------ */

export interface WarPivotGridFiscalCalendar {
  type?: 'standard' | 'retail';
  /** 1-12; the first month of the fiscal year. */
  startMonth?: number;
  /** Label the year by the calendar year in which it starts or ends. */
  yearLabeling?: 'start' | 'end';
  /** Retail: weeks per period in a quarter, such as 4-4-5. */
  pattern?: readonly [number, number, number];
  /** Retail: the fiscal year ends on this weekday (0 = Sunday) nearest or last in `month`. */
  yearEnd?: { month: number; weekday: number; rule?: 'last' | 'nearest' };
  leapWeekRule?: 'append' | 'none';
  periods?: readonly { name: string; weeks: number }[];
}


export function fiscalYearOf(
  date: Date,
  c: WarPivotGridFiscalCalendar = {},
): number {
  const start = c.startMonth ?? 1;
  const m = date.getUTCMonth() + 1;
  const y = date.getUTCFullYear();
  const startsYear = m >= start ? y : y - 1;
  if (start === 1) return y;
  return (c.yearLabeling ?? 'end') === 'start' ? startsYear : startsYear + 1;
}


export function fiscalQuarterOf(
  date: Date,
  c: WarPivotGridFiscalCalendar = {},
): number {
  const start = c.startMonth ?? 1;
  const m = date.getUTCMonth();
  return Math.floor(((m - (start - 1) + 12) % 12) / 3) + 1;
}


/** The last day of the retail fiscal year that ends in `year`. */
export function retailYearEnd(
  year: number,
  c: WarPivotGridFiscalCalendar,
): Date {
  const ye = c.yearEnd ?? { month: 1, weekday: 6, rule: 'last' };
  const month = ye.month - 1;
  const monthEnd = new Date(Date.UTC(year, month + 1, 0));
  if ((ye.rule ?? 'last') === 'last') {
    const back = (monthEnd.getUTCDay() - ye.weekday + 7) % 7;
    return new Date(monthEnd.getTime() - back * DAY);
  }
  const target = new Date(Date.UTC(year, month + 1, 0));
  let best = target;
  for (let i = -3; i <= 3; i++) {
    const d = new Date(target.getTime() + i * DAY);
    if (
      d.getUTCDay() === ye.weekday &&
      Math.abs(i) <= Math.abs((best.getTime() - target.getTime()) / DAY)
    )
      best = d;
  }
  return best;
}


export interface WarPivotGridRetailPosition {
  fiscalYear: number;
  quarter: number;
  period: number;
  week: number;
  leapWeek: boolean;
}


/** Position of a date in a 4-4-5 style calendar (the year ends on its end weekday). */
export function retailPosition(
  date: Date,
  c: WarPivotGridFiscalCalendar,
): WarPivotGridRetailPosition {
  const pattern = c.pattern ?? [4, 4, 5];
  const d = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  let fy = date.getUTCFullYear() + 1;
  while (retailYearEnd(fy - 1, c).getTime() >= d) fy -= 1;
  while (retailYearEnd(fy, c).getTime() < d) fy += 1;
  const prevEnd = retailYearEnd(fy - 1, c).getTime();
  const weeks = Math.round(
    (retailYearEnd(fy, c).getTime() - prevEnd) / DAY / 7,
  );
  const w = Math.floor((d - prevEnd - DAY) / DAY / 7) + 1;
  const perQuarter = pattern[0] + pattern[1] + pattern[2];
  const leap =
    weeks === 53 && w === 53 && (c.leapWeekRule ?? 'append') === 'append';
  const wk = Math.min(w, 52);
  const quarter = leap ? 4 : Math.min(4, Math.floor((wk - 1) / perQuarter) + 1);
  let inQ = leap ? perQuarter + 1 : wk - (quarter - 1) * perQuarter;
  let period = 0;
  for (const len of pattern) {
    period += 1;
    if (inQ <= len) break;
    inQ -= len;
    if (period === 3) break;
  }
  return {
    fiscalYear: fy,
    quarter,
    period: (quarter - 1) * 3 + period,
    week: w,
    leapWeek: leap,
  };
}
