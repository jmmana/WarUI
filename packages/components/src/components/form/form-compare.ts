/** When two values are the same for dirty state: built-in and custom comparisons. */
import { devWarn } from '../../base/dev-warn.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { isSameFormData } from './form-data.js';
import type { WarFormComparator } from './form-option-types.js';

type Compare = (first: unknown, second: unknown) => boolean;

/** The day of a date or a date text, or the value itself when it is not one. */
function getDay(value: unknown): unknown {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value))
    return value.slice(0, 10);
  if (!(value instanceof Date)) return value;
  if (Number.isNaN(value.getTime())) return 'Invalid Date';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

const getTrimmed = (value: unknown): unknown =>
  typeof value === 'string' ? value.trim() : value;

/** A number for a number or a numeric text; anything else stays as it is. */
function getNumber(value: unknown): unknown {
  if (typeof value !== 'string' || !value.trim()) return value;
  const number = Number(value);
  return Number.isNaN(number) ? value : number;
}

const COMPARATORS: Readonly<Record<string, Compare>> = {
  dateDay: (first, second) => isSameFormData(getDay(first), getDay(second)),
  trimmed: (first, second) =>
    isSameFormData(getTrimmed(first), getTrimmed(second)),
  numeric: (first, second) =>
    Object.is(getNumber(first), getNumber(second)) ||
    isSameFormData(getNumber(first), getNumber(second)),
};

/** Runs a comparison; one that throws falls back to strict equality. */
function isMatch(
  comparator: WarFormComparator,
  first: unknown,
  second: unknown,
): boolean {
  const compare =
    typeof comparator === 'function' ? comparator : COMPARATORS[comparator];
  try {
    if (compare) return compare(first, second);
    devWarn('war-form', `unknown comparator "${String(comparator)}".`);
  } catch (error) {
    devWarn('war-form', `a comparator threw: ${String(error)}`);
  }
  return Object.is(first, second);
}

const getChildPath = (path: string, key: string, isItem: boolean): string => {
  if (isItem) return `${path}[${key}]`;
  return path ? `${path}.${key}` : key;
};

/** Deep equality where a path may bring its own comparison. */
export function isSameByRules(
  now: unknown,
  start: unknown,
  path: string,
  getComparator: (path: string) => WarFormComparator | undefined,
): boolean {
  const comparator = getComparator(path);
  if (comparator) return isMatch(comparator, now, start);
  const isItem = Array.isArray(now) && Array.isArray(start);
  if (isItem && now.length !== (start as unknown[]).length) return false;
  if (!isItem && !(isPlainObject(now) && isPlainObject(start)))
    return isSameFormData(now, start);
  if (now instanceof Date) return isSameFormData(now, start);
  const [first, second] = [now, start] as Record<string, unknown>[];
  return Object.keys({ ...first, ...second }).every((key) =>
    isSameByRules(
      first![key],
      second![key],
      getChildPath(path, key, isItem),
      getComparator,
    ),
  );
}
