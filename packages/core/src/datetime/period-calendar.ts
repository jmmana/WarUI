import { wallParts, partsToWall } from './zone.js';
import { DAY_MS, type PickerMode, type PeriodOptions, type PeriodValue, type WeekNumbering } from './period-views.js';

const utc = (y: number, m0: number, d = 1): number => {
  const date = new Date(0);
  date.setUTCFullYear(y, m0, d);
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime();
};


export const startOfDay = (wall: number): number =>
  Math.floor(wall / DAY_MS) * DAY_MS;

export const dayOfWeek = (wall: number): number => new Date(wall).getUTCDay();


/** Quarter index 0-3 and the start of that quarter, honouring the fiscal year start. */
export function quarterOf(
  wall: number,
  fiscalYearStartMonth = 1,
): { index: number; start: number } {
  const p = wallParts(wall);
  const offset = (p.month - 1 - (fiscalYearStartMonth - 1) + 12) % 12;
  const index = Math.floor(offset / 3);
  const startMonth0 = (fiscalYearStartMonth - 1 + index * 3) % 12;
  const year = startMonth0 > p.month - 1 ? p.year - 1 : p.year;
  return { index, start: utc(year, startMonth0) };
}


/** Fiscal year of a date; `label` picks the calendar year the fiscal year is named after. */
export function fiscalYearOf(
  wall: number,
  fiscalYearStartMonth = 1,
  label: 'start' | 'end' = 'start',
): number {
  const p = wallParts(wall);
  const startYear = p.month >= fiscalYearStartMonth ? p.year : p.year - 1;
  return fiscalYearStartMonth === 1 || label === 'start'
    ? startYear
    : startYear + 1;
}


/** Inclusive `[start, end]` wall milliseconds of the period of `wall` for a mode. */
export function periodBounds(
  mode: PickerMode,
  wall: number,
  options: PeriodOptions = {},
): { start: number; end: number } {
  const p = wallParts(wall);
  const weekStartsOn = options.weekStartsOn ?? 1;
  let start: number;
  let next: number;
  switch (mode) {
    case 'month':
      start = utc(p.year, p.month - 1);
      next = utc(p.year, p.month);
      break;
    case 'quarter': {
      start = quarterOf(wall, options.fiscalYearStartMonth).start;
      const s = wallParts(start);
      next = utc(s.year, s.month - 1 + 3);
      break;
    }
    case 'year':
      start = utc(p.year, 0);
      next = utc(p.year + 1, 0);
      break;
    case 'decade': {
      const first = Math.floor(p.year / 10) * 10;
      start = utc(first, 0);
      next = utc(first + 10, 0);
      break;
    }
    case 'week': {
      start =
        startOfDay(wall) - ((dayOfWeek(wall) - weekStartsOn + 7) % 7) * DAY_MS;
      next = start + 7 * DAY_MS;
      break;
    }
    case 'date':
    case 'datetime':
      start = startOfDay(wall);
      next = start + DAY_MS;
      break;
    case 'time':
      return { start: wall, end: wall };
  }
  return { start, end: next - 1 };
}


/** The wall time a selection stores for a mode and period semantics. */
export function representative(
  mode: PickerMode,
  wall: number,
  periodValue: PeriodValue = 'start',
  options: PeriodOptions = {},
): number {
  if (mode === 'date') return startOfDay(wall);
  if (mode === 'time' || mode === 'datetime') return wall;
  const bounds = periodBounds(mode, wall, options);
  return periodValue === 'end' ? bounds.end : bounds.start;
}


export interface GridCell {
  wall: number;
  year: number;
  month: number;
  day: number;
  outside: boolean;
}


/** The weeks of a month grid, with leading and trailing days from the adjacent months. */
export function monthGrid(
  year: number,
  month: number,
  options: { weekStartsOn?: number; fixedWeeks?: boolean } = {},
): GridCell[][] {
  const weekStartsOn = options.weekStartsOn ?? 1;
  const first = utc(year, month - 1);
  const lead = (dayOfWeek(first) - weekStartsOn + 7) % 7;
  const days = new Date(utc(year, month)).getTime() - first;
  const total = lead + days / DAY_MS;
  const rows = options.fixedWeeks ? 6 : Math.ceil(total / 7);
  const weeks: GridCell[][] = [];
  for (let r = 0; r < rows; r++) {
    const week: GridCell[] = [];
    for (let c = 0; c < 7; c++) {
      const wall = first + (r * 7 + c - lead) * DAY_MS;
      const p = wallParts(wall);
      week.push({
        wall,
        year: p.year,
        month: p.month,
        day: p.day,
        outside: p.month !== month,
      });
    }
    weeks.push(week);
  }
  return weeks;
}


export interface WeekSystem {
  weekStartsOn: number;
  minimalDaysInFirstWeek: number;
}


/** Week systems: ISO (Monday, 4 days), US (Sunday, 1 day). `locale`/`custom` use the given values. */
export function weekSystem(
  numbering: WeekNumbering,
  custom: Partial<WeekSystem> = {},
): WeekSystem {
  if (numbering === 'iso')
    return { weekStartsOn: 1, minimalDaysInFirstWeek: 4 };
  if (numbering === 'us') return { weekStartsOn: 0, minimalDaysInFirstWeek: 1 };
  return {
    weekStartsOn: custom.weekStartsOn ?? 1,
    minimalDaysInFirstWeek: custom.minimalDaysInFirstWeek ?? 1,
  };
}


function firstWeekStart(year: number, system: WeekSystem): number {
  const jan1 = utc(year, 0);
  const lead = (dayOfWeek(jan1) - system.weekStartsOn + 7) % 7;
  const start = jan1 - lead * DAY_MS;
  return 7 - lead < system.minimalDaysInFirstWeek ? start + 7 * DAY_MS : start;
}


/** First day of a numbered week of a week-year. */
export function weekStartOf(
  weekYear: number,
  week: number,
  system: WeekSystem,
): number {
  return firstWeekStart(weekYear, system) + (week - 1) * 7 * DAY_MS;
}


/** Week number and week-year of a date under a week system. */
export function weekNumber(
  wall: number,
  system: WeekSystem,
): { week: number; weekYear: number } {
  const day = startOfDay(wall);
  const year = wallParts(day).year;
  let weekYear = year;
  if (day >= firstWeekStart(year + 1, system)) weekYear = year + 1;
  else if (day < firstWeekStart(year, system)) weekYear = year - 1;
  return {
    week:
      Math.floor((day - firstWeekStart(weekYear, system)) / (7 * DAY_MS)) + 1,
    weekYear,
  };
}


/** Moves a wall time by whole units. Day-of-month is clamped (Jan 31 + 1 month = Feb 29/28). */
export function addUnits(
  wall: number,
  amount: number,
  unit: 'day' | 'week' | 'month' | 'year',
): number {
  if (unit === 'day') return wall + amount * DAY_MS;
  if (unit === 'week') return wall + amount * 7 * DAY_MS;
  const p = wallParts(wall);
  const months = unit === 'year' ? amount * 12 : amount;
  const target = p.year * 12 + (p.month - 1) + months;
  const year = Math.floor(target / 12);
  const month = ((target % 12) + 12) % 12;
  const lastDay = wallParts(utc(year, month + 1) - DAY_MS).day;
  return (
    partsToWall({
      ...p,
      year,
      month: month + 1,
      day: Math.min(p.day, lastDay),
    }) ?? wall
  );
}
