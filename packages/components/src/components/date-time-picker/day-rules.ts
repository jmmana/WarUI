/** Calendar-day constraints. Days are compared as `yyyy-mm-dd`, so time zones cannot shift them. */
export interface WarDateTimePickerDisabledRange {
  start: string;
  end: string;
  reason?: string;
}

export type WarDateTimePickerRuleCode =
  'weekday' | 'date' | 'range' | 'predicate' | 'unavailable';

export interface DayRuleSet {
  weekdays?: readonly number[] | undefined;
  dates?: readonly string[] | undefined;
  ranges?: readonly WarDateTimePickerDisabledRange[] | undefined;
  predicate?: ((date: Date) => boolean | string) | undefined;
  unavailable?: ReadonlySet<string> | undefined;
}

export interface DayProblem {
  code: WarDateTimePickerRuleCode;
  message: string;
}

export const DAY_MS = 86_400_000;

/** The calendar day of a wall time. */
export const isoDay = (wall: number): string =>
  new Date(wall).toISOString().slice(0, 10);

/** Wall time at midnight of `yyyy-mm-dd`, or undefined when it is not a real date. */
export function dayWall(iso: string): number | undefined {
  const wall = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(wall) || isoDay(wall) !== iso ? undefined : wall;
}

export function hasRules(rules: DayRuleSet): boolean {
  return !!(
    rules.weekdays?.length ||
    rules.dates?.length ||
    rules.ranges?.length ||
    rules.predicate ||
    rules.unavailable?.size
  );
}

/** Why a day cannot be chosen, or undefined when it can. */
export function dayProblem(
  wall: number,
  rules: DayRuleSet,
): DayProblem | undefined {
  const iso = isoDay(wall);
  if (rules.weekdays?.includes(new Date(wall).getUTCDay()))
    return { code: 'weekday', message: 'This weekday is not available.' };
  if (rules.dates?.includes(iso))
    return { code: 'date', message: 'This date is not available.' };
  const range = rules.ranges?.find((r) => iso >= r.start && iso <= r.end);
  if (range)
    return {
      code: 'range',
      message: range.reason ?? 'This period is not available.',
    };
  const verdict = rules.predicate?.(new Date(`${iso}T00:00:00Z`));
  if (verdict)
    return {
      code: 'predicate',
      message:
        typeof verdict === 'string' ? verdict : 'This date is not available.',
    };
  if (rules.unavailable?.has(iso))
    return { code: 'unavailable', message: 'This date is fully booked.' };
  return undefined;
}

/** True when every day from `start` to `end` is blocked (month and quarter cells). */
export function spanBlocked(
  start: number,
  end: number,
  rules: DayRuleSet,
): boolean {
  if (!hasRules(rules) || end - start > 400 * DAY_MS) return false;
  for (let wall = start; wall <= end; wall += DAY_MS)
    if (!dayProblem(wall, rules)) return false;
  return true;
}
