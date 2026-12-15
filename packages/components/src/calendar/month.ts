import { weekNumber, weekSystem } from '@warlockcode/warui-core/datetime/period';

/** Pure month-view helpers for WarCalendar: week order, week numbers, hidden days, keyboard moves. DOM-free. */

export type DayHeaderFormat = 'narrow' | 'short' | 'long';
export type WeekNumberRule = 'iso' | 'locale' | 'custom';
export type NowInput =
  Date | number | string | (() => Date | number | string) | null;

const DAY_MS = 86_400_000;

export const wallOf = (date: Date): number =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());

/** Resolves a locale tag, falling back to `en-US` for unknown tags. */
export function resolveLocale(locale: string | null | undefined): string {
  if (!locale) return new Intl.DateTimeFormat().resolvedOptions().locale;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([locale])[0] ?? 'en-US';
  } catch {
    return 'en-US';
  }
}

interface WeekInfo {
  firstDay?: number;
  minimalDays?: number;
}

function weekInfo(locale: string): WeekInfo {
  const l = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => WeekInfo;
    weekInfo?: WeekInfo;
  };
  return l.getWeekInfo?.() ?? l.weekInfo ?? {};
}

/** First weekday (0 = Sunday) of the locale; an explicit value wins and is clamped to 0-6. */
export function resolveFirstDay(
  firstDay: number | null,
  locale: string,
): number {
  if (firstDay !== null) return Math.min(6, Math.max(0, Math.trunc(firstDay)));
  const first = weekInfo(locale).firstDay; // 1 = Monday ... 7 = Sunday
  return first === undefined ? 0 : first % 7;
}

/** Weekday numbers (0 = Sunday) in column order, minus the hidden ones. */
export function columnDays(
  firstDay: number,
  hidden: readonly number[],
): number[] {
  const out: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    const day = (firstDay + i) % 7;
    if (!hidden.includes(day)) out.push(day);
  }
  return out;
}

/** The full set of hidden weekdays; weekends are added when `weekendsVisible` is false (never all seven). */
export function effectiveHidden(
  hiddenDays: readonly number[],
  weekendsVisible: boolean,
  weekendDays: readonly number[],
): number[] {
  const set = new Set(hiddenDays);
  if (!weekendsVisible) for (const d of weekendDays) set.add(d);
  return set.size >= 7 ? [...hiddenDays] : [...set];
}

export interface WeekNumberSettings {
  rule: WeekNumberRule;
  custom: ((start: Date) => string | number) | null;
  prefix: string;
  locale: string;
  firstDay: number;
}

/** Week number of a grid row given the row's first day (hidden columns included). */
export function rowWeekNumber(rowStart: Date, s: WeekNumberSettings): string {
  if (s.rule === 'custom' && s.custom)
    return String(s.custom(new Date(rowStart)));
  const wall = wallOf(rowStart);
  if (s.rule === 'iso') {
    // The ISO week of a row is the week that holds its Thursday.
    const offset = (4 - new Date(wall).getUTCDay() + 7) % 7;
    return `${s.prefix}${weekNumber(wall + offset * DAY_MS, weekSystem('iso')).week}`;
  }
  const sys = weekSystem('custom', {
    weekStartsOn: s.firstDay,
    minimalDaysInFirstWeek: weekInfo(s.locale).minimalDays ?? 1,
  });
  return `${s.prefix}${weekNumber(wall, sys).week}`;
}

/** Converts a `now` option into a Date (functions are called each time). */
export function resolveNow(now: NowInput): Date {
  const raw = typeof now === 'function' ? now() : now;
  if (raw === null || raw === undefined) return new Date();
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** Parses a Date, ISO `YYYY-MM-DD` string (as local) or timestamp. Returns null when invalid. */
export function parseDateInput(input: Date | string | number): Date | null {
  if (typeof input === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(input);
  return Number.isNaN(d.getTime())
    ? null
    : new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export interface KeyMove {
  readonly key: string;
  readonly ctrl?: boolean;
  readonly shift?: boolean;
  readonly rtl: boolean;
  readonly firstDay: number;
  readonly hidden: readonly number[];
  readonly yearJump: boolean;
}

export function addMonths(d: Date, n: number): Date {
  const target = d.getFullYear() * 12 + d.getMonth() + n;
  const y = Math.floor(target / 12);
  const m = ((target % 12) + 12) % 12;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), last));
}

const addDays = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Moves over visible weekdays only. */
function stepVisible(d: Date, steps: number, hidden: readonly number[]): Date {
  const dir = steps < 0 ? -1 : 1;
  let left = Math.abs(steps);
  let cur = d;
  for (let guard = 0; left > 0 && guard < 1000; guard += 1) {
    cur = addDays(cur, dir);
    if (!hidden.includes(cur.getDay())) left -= 1;
  }
  return cur;
}

/** Target of a keyboard move in the month grid, or null when the key is not handled. */
export function keyboardTarget(from: Date, m: KeyMove): Date | null {
  const left = m.rtl ? 1 : -1;
  switch (m.key) {
    case 'ArrowLeft':
      return stepVisible(from, left, m.hidden);
    case 'ArrowRight':
      return stepVisible(from, -left, m.hidden);
    case 'ArrowUp':
      return addDays(from, -7);
    case 'ArrowDown':
      return addDays(from, 7);
    case 'Home': {
      if (m.ctrl) return new Date(from.getFullYear(), from.getMonth(), 1);
      let d = from;
      while ((d.getDay() - m.firstDay + 7) % 7 !== 0) d = addDays(d, -1);
      while (m.hidden.includes(d.getDay())) d = addDays(d, 1);
      return d;
    }
    case 'End': {
      if (m.ctrl) return new Date(from.getFullYear(), from.getMonth() + 1, 0);
      let d = from;
      while ((d.getDay() - m.firstDay + 7) % 7 !== 6) d = addDays(d, 1);
      while (m.hidden.includes(d.getDay())) d = addDays(d, -1);
      return d;
    }
    case 'PageUp':
      return addMonths(from, m.shift && m.yearJump ? -12 : -1);
    case 'PageDown':
      return addMonths(from, m.shift && m.yearJump ? 12 : 1);
    default:
      return null;
  }
}
