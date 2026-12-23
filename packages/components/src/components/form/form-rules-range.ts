/** The `min` and `max` rules, for numbers and for dates. */
import { parseNumber } from '@warlockcode/warui-core/grid/number-parse';
import { devWarn } from '../../base/dev-warn.js';
import type { WarFormRules } from './form-rule-types.js';
import {
  getRuleSettings,
  isEmptyValue,
  type RuleProblem,
} from './form-rules-text.js';

const PLAIN_NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;
const LOCAL_DATE =
  /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?)?$/;

/** The number of a value, also written as the page's language writes it. */
function parseAmount(value: unknown, locale: string): number {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return Number.NaN;
  const text = value.trim();
  if (PLAIN_NUMBER.test(text)) return Number(text);
  const parsed = parseNumber(text, locale || 'en-US');
  return parsed.ok ? parsed.value : Number.NaN;
}

/** A calendar date in local time, so that no time zone moves the day. */
function parseLocalDate(text: string): Date | undefined {
  const match = LOCAL_DATE.exec(text);
  if (!match) {
    const time = /^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:?\d\d)$/.test(text)
      ? Date.parse(text)
      : Number.NaN;
    return Number.isNaN(time) ? undefined : new Date(time);
  }
  const [year, month, day, hour, minute, second, part] = match
    .slice(1)
    .map((piece) => Number(piece ?? 0));
  const date = new Date(2000, 0, 1, hour, minute, second, part);
  date.setFullYear(year!, month! - 1, day);
  return date.getMonth() === month! - 1 ? date : undefined;
}

/** The point in time of a date, cut to the granularity. */
function parseMoment(
  value: unknown,
  granularity: NonNullable<WarFormRules['range']>['granularity'] = 'day',
): number {
  const date =
    value instanceof Date
      ? new Date(value)
      : typeof value === 'string'
        ? parseLocalDate(value.trim())
        : undefined;
  if (!date) return Number.NaN;
  if (granularity === 'day') return date.setHours(0, 0, 0, 0);
  if (granularity === 'minute') return date.setSeconds(0, 0);
  if (granularity === 'second') return date.setMilliseconds(0);
  return date.getTime();
}

/** The value and message of `min` or `max`, with a function already called. */
export function getBound(rule: unknown): { value?: unknown; message?: string } {
  const settings = getRuleSettings<{ value: unknown; message: string }>(rule);
  const value = 'value' in settings ? settings.value : rule;
  return {
    value: typeof value === 'function' ? (value as () => unknown)() : value,
    ...(settings.message !== undefined && { message: settings.message }),
  };
}

/** `number` or `date`: as told, else as the field or the limits are. */
export function getValueType(
  rules: WarFormRules,
  inputType: unknown,
  bounds: readonly unknown[],
): 'number' | 'date' {
  if (rules.range?.valueType) return rules.range.valueType;
  if (inputType === 'date' || inputType === 'datetime-local') return 'date';
  const isDate = (bound: unknown) =>
    bound instanceof Date ||
    (typeof bound === 'string' && LOCAL_DATE.test(bound));
  return bounds.some(isDate) ? 'date' : 'number';
}

/** Equal within what binary fractions lose: 0.1 + 0.2 is 0.3. */
const isSameNumber = (first: number, second: number): boolean =>
  Math.abs(first - second) <=
  Number.EPSILON * 4 * Math.max(1, Math.abs(first), Math.abs(second));

/** True when `value` is past `limit` in the direction of `sign`. */
function isPast(
  value: number,
  limit: number,
  sign: 1 | -1,
  isOpen: boolean,
): boolean {
  if (Number.isNaN(limit)) return false;
  if (isSameNumber(value, limit)) return isOpen;
  return (value - limit) * sign < 0;
}

/** What `min` and `max` say about a value. */
export function computeRange(
  value: unknown,
  rules: WarFormRules,
  inputType: unknown,
  locale: string,
): RuleProblem | undefined {
  if (rules.min === undefined && rules.max === undefined) return undefined;
  if (isEmptyValue(value)) return undefined;
  const low = getBound(rules.min);
  const high = getBound(rules.max);
  const type = getValueType(rules, inputType, [low.value, high.value]);
  const parse = (input: unknown) =>
    type === 'date'
      ? parseMoment(input, rules.range?.granularity)
      : parseAmount(input, locale);
  const now = parse(value);
  if (Number.isNaN(now))
    return {
      key: 'invalidType',
      text: type === 'date' ? 'formDate' : 'formNumber',
    };
  const min = parse(low.value);
  const max = parse(high.value);
  if (min > max) devWarn('war-form', 'min is greater than max.');
  const isOpen = rules.range?.exclusive === true;
  const isLow = isPast(now, min, 1, isOpen);
  if (!isLow && !isPast(now, max, -1, isOpen)) return undefined;
  const show = (bound: unknown) =>
    bound instanceof Date
      ? bound.toLocaleDateString(locale || undefined)
      : bound;
  const isBetween = !isOpen && !Number.isNaN(min) && !Number.isNaN(max);
  return {
    key: isLow ? 'min' : 'max',
    text: isBetween
      ? 'formBetween'
      : isLow
        ? isOpen
          ? 'formMoreThan'
          : 'formMin'
        : isOpen
          ? 'formLessThan'
          : 'formMax',
    params: { min: show(low.value), max: show(high.value), actual: value },
    message: (isLow ? low : high).message,
  };
}
