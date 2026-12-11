/** 52/53-week fiscal calendars: year ends, week counts and 4-4-5 style periods. Pure wall-time (UTC) maths. */
export type FiscalEndRule = 'last' | 'nearest';
export type FiscalPeriodPattern = '4-4-5' | '4-5-4' | '5-4-4';

export interface FiscalCalendar {
  endMonth: number; // 1-12
  endWeekday: number; // 0 = Sunday
  rule: FiscalEndRule;
}

export interface FiscalPeriod {
  period: number;
  start: number;
  end: number;
  weeks: number;
}

export interface FiscalYear {
  year: number;
  start: number;
  end: number;
  weeks: number;
}

const DAY = 86400000;

/** Last day (wall ms) of the fiscal year named by the calendar year it ends in. */
export function fiscalYearEnd(year: number, c: FiscalCalendar): number {
  const monthEnd = Date.UTC(year, c.endMonth, 0);
  const back = (new Date(monthEnd).getUTCDay() - c.endWeekday + 7) % 7;
  const last = monthEnd - back * DAY;
  if (c.rule === 'last') return last;
  const next = last + 7 * DAY;
  return monthEnd - last <= next - monthEnd ? last : next;
}

export function fiscalYearOf(year: number, c: FiscalCalendar): FiscalYear {
  const end = fiscalYearEnd(year, c);
  const start = fiscalYearEnd(year - 1, c) + DAY;
  return {
    year,
    start,
    end,
    weeks: Math.round((end + DAY - start) / (7 * DAY)),
  };
}

/** The fiscal year holding a wall time. */
export function fiscalYearFor(wall: number, c: FiscalCalendar): FiscalYear {
  const y = new Date(wall).getUTCFullYear();
  for (const year of [y, y + 1, y - 1]) {
    const f = fiscalYearOf(year, c);
    if (wall >= f.start && wall <= f.end) return f;
  }
  return fiscalYearOf(y, c);
}

/** Twelve periods per year; the 53rd week joins the last period. */
export function fiscalPeriods(
  year: FiscalYear,
  pattern: FiscalPeriodPattern,
): FiscalPeriod[] {
  const quarter = pattern.split('-').map(Number);
  const lengths = [...quarter, ...quarter, ...quarter, ...quarter];
  lengths[11] = (lengths[11] as number) + (year.weeks - 52);
  let start = year.start;
  return lengths.map((weeks, i) => {
    const end = start + weeks * 7 * DAY - DAY;
    const p = { period: i + 1, start, end, weeks };
    start = end + DAY;
    return p;
  });
}
