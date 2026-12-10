import { DAY_MS, dayWall, isoDay } from './day-rules.js';
import type { WarDateTimePickerRange } from './range-selection.js';

export interface WarDateTimePickerPreset {
  id: string;
  label?: string;
  /** Presets with the same group are listed under one heading. */
  group?: string;
  description?: string;
  /** Relative expression such as `last:7:day`; see `resolveExpression`. */
  expression?: string;
  /** Computes the range from the reference day, each time it is asked. */
  resolve?: (today: string) => { start: string; end: string };
  /** Hides the preset; `when` is evaluated each time against today. */
  hidden?: boolean;
  disabled?: boolean;
  when?: (today: string) => boolean;
  /** Single key that applies the preset while the preset list has focus. */
  key?: string;
}

export interface PresetContext {
  today: string;
  weekStartsOn: number;
  fiscalStart: number;
  includeToday: boolean;
}

const wall = (day: string): number => dayWall(day) ?? 0;
const ymd = (year: number, month: number, day: number): string =>
  isoDay(Date.UTC(year, month, day));

/**
 * `today`, `yesterday`, `tomorrow`, `this:week|month|quarter|year`,
 * `previous:week|month|quarter|year`, `todate:month|quarter|year`,
 * `fiscal:quarter|year` and `last:N:day|week|month|year`.
 */
export function resolveExpression(
  expression: string,
  context: PresetContext,
): { start: string; end: string } | undefined {
  const now = wall(context.today);
  const date = new Date(now);
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const shift = (days: number): string => isoDay(now + days * DAY_MS);
  const one = (day: string) => ({ start: day, end: day });
  const [head, a, b] = expression.split(':');
  if (head === 'today') return one(context.today);
  if (head === 'yesterday') return one(shift(-1));
  if (head === 'tomorrow') return one(shift(1));
  const fiscal = context.fiscalStart - 1;
  const period = (unit: string, back: number) => {
    if (unit === 'week') {
      const offset = (date.getUTCDay() - context.weekStartsOn + 7) % 7;
      const start = now - (offset + back * 7) * DAY_MS;
      return { start: isoDay(start), end: isoDay(start + 6 * DAY_MS) };
    }
    const size = unit === 'month' ? 1 : unit === 'quarter' ? 3 : 12;
    const first = Math.floor(m / size) * size - back * size;
    return { start: ymd(y, first, 1), end: ymd(y, first + size, 0) };
  };
  if (head === 'this' && a) return period(a, 0);
  if (head === 'previous' && a) return period(a, 1);
  if (head === 'todate' && a)
    return { start: period(a, 0).start, end: context.today };
  if (head === 'fiscal') {
    const size = a === 'quarter' ? 3 : 12;
    const first = fiscal + Math.floor(((m - fiscal + 12) % 12) / size) * size;
    const year = m < fiscal ? y - 1 : y;
    return { start: ymd(year, first, 1), end: ymd(year, first + size, 0) };
  }
  const count = Number(a);
  if (head !== 'last' || !Number.isInteger(count) || count < 1 || !b)
    return undefined;
  const end = context.includeToday ? now : now - DAY_MS;
  const last = new Date(end);
  const start =
    b === 'day' || b === 'week'
      ? end - (count * (b === 'week' ? 7 : 1) - 1) * DAY_MS
      : Date.UTC(
          last.getUTCFullYear() - (b === 'year' ? count : 0),
          last.getUTCMonth() - (b === 'month' ? count : 0),
          last.getUTCDate() + 1,
        );
  return { start: isoDay(start), end: isoDay(end) };
}

export function resolvePreset(
  preset: WarDateTimePickerPreset,
  context: PresetContext,
): { start: string; end: string } | undefined {
  if (preset.resolve) return preset.resolve(context.today);
  return resolveExpression(preset.expression ?? preset.id, context);
}

/** Accepts preset objects or bare expressions. */
export function toPresets(
  list: readonly (string | WarDateTimePickerPreset)[],
): WarDateTimePickerPreset[] {
  return list.map((item) =>
    typeof item === 'string' ? { id: item, expression: item } : item,
  );
}

export function sameRange(
  a: WarDateTimePickerRange | undefined,
  b: { start: string; end: string },
): boolean {
  return a?.start === b.start && a.end === b.end;
}
