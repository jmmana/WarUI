/** The built-in rules of `validation`: pure, from a value to what it breaks. */
import { devWarn } from '../../base/dev-warn.js';
import { type WarPropertyValidation } from './validation-rule-types.js';

const TAG = 'war-property-grid';

/** A broken rule, before it has words. */
export interface Broken {
  readonly ruleId: string;
  /** Text key; the rule id picks the author's message. */
  readonly key: string;
  readonly params?: Readonly<Record<string, unknown>>;
}

/** True when the rules take `value` as not filled in. */
export function isEmptyValue(
  value: unknown,
  { emptyValues }: Pick<WarPropertyValidation, 'emptyValues'>,
): boolean {
  const kinds: readonly string[] = emptyValues ?? ['null', 'undefined', ''];
  if (value === null) return true;
  if (value === undefined) return true;
  if (value === '') return true;
  if (Array.isArray(value)) return kinds.includes('[]') && !value.length;
  return (
    typeof value === 'string' && kinds.includes('whitespace') && !value.trim()
  );
}

/** The length of a text in code units or graphemes, or of a collection. */
export function computeLength(
  value: unknown,
  mode?: string,
): number | undefined {
  if (typeof value === 'string') {
    if (mode !== 'graphemes') return value.length;
    return [...new Intl.Segmenter().segment(value)].length;
  }
  if (Array.isArray(value)) return value.length;
  return value instanceof Set || value instanceof Map ? value.size : undefined;
}

/** `2026-01-31` is that day here, not midnight of another time zone. */
function getComparable(value: unknown, bound: unknown): unknown {
  if (!(bound instanceof Date) || value instanceof Date) return value;
  const day = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(value));
  if (!day) return new Date(value as string);
  return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]));
}

/** Dates are read by their day when both sit at midnight UTC or local. */
const getOrder = (value: unknown, bound: unknown): number =>
  Number(value instanceof Date ? value.getTime() : value) -
  Number(bound instanceof Date ? bound.getTime() : bound);

function getRange(value: unknown, rules: WarPropertyValidation): Broken[] {
  const { min, max, compare, epsilon = 0 } = rules;
  if (min === undefined && max === undefined) return [];
  if (typeof value === 'number' && Number.isNaN(value))
    return [{ ruleId: 'type', key: 'NotNumber' }];
  if (min !== undefined && max !== undefined && getOrder(min, max) > 0)
    devWarn(
      TAG,
      `validation.min ${String(min)} is greater than max ${String(max)}.`,
    );
  const found: Broken[] = [];
  const check = (
    bound: unknown,
    side: 'min' | 'max',
    isExclusive?: boolean,
  ) => {
    if (bound === undefined) return;
    const actual = getComparable(value, bound);
    const order = compare
      ? compare(actual as never, bound as never)
      : getOrder(actual, bound);
    if (Number.isNaN(order))
      return found.push({ ruleId: 'type', key: 'NotNumber' });
    const past = side === 'min' ? -order : order;
    if (isExclusive ? past < -epsilon : past <= epsilon) return;
    const name = isExclusive
      ? side === 'min'
        ? 'More'
        : 'Less'
      : side === 'min'
        ? 'Min'
        : 'Max';
    found.push({
      ruleId: side,
      key: name,
      params: { [side]: bound, actual: value },
    });
  };
  check(min, 'min', rules.exclusiveMin);
  check(max, 'max', rules.exclusiveMax);
  return found;
}

const bad = new Set<string>();

/** The expression of a rule without the flags that keep a position. */
export function createPattern(
  pattern: string | RegExp,
  flags?: string,
): RegExp | undefined {
  const source = typeof pattern === 'string' ? pattern : pattern.source;
  const own = flags ?? (typeof pattern === 'string' ? '' : pattern.flags);
  try {
    return new RegExp(source, own.replace(/[gy]/g, ''));
  } catch (error) {
    const id = `/${source}/${own}`;
    if (!bad.has(id))
      devWarn(
        TAG,
        `validation.pattern ${id} is not valid: ${String(error)}`,
        true,
      );
    bad.add(id);
    return undefined;
  }
}

function getLength(value: unknown, rules: WarPropertyValidation): Broken[] {
  const { minLength: min, maxLength: max, lengthMode } = rules;
  if (min !== undefined && max !== undefined && min > max)
    devWarn(
      TAG,
      `validation.minLength ${min} is greater than maxLength ${max}.`,
    );
  const actual = computeLength(value, lengthMode);
  if (actual === undefined) return [];
  const kind = typeof value === 'string' ? 'Chars' : 'Items';
  const found: Broken[] = [];
  if (min !== undefined && actual < min)
    found.push({
      ruleId: 'minLength',
      key: `Min${kind}`,
      params: { min, actual },
    });
  if (max !== undefined && actual > max)
    found.push({
      ruleId: 'maxLength',
      key: `Max${kind}`,
      params: { max, actual },
    });
  return found;
}

/** Positions of the items that repeat another, by value or by `key`. */
export function computeRepeats(
  value: unknown,
  key: boolean | string,
): number[] {
  if (!Array.isArray(value) || !key) return [];
  const seen = new Map<unknown, number[]>();
  value.forEach((item: unknown, index) => {
    const id =
      typeof key === 'string' ? (item as Record<string, unknown>)?.[key] : item;
    if (id === undefined || id === '') return;
    seen.set(id, [...(seen.get(id) ?? []), index]);
  });
  return [...seen.values()].filter((list) => list.length > 1).flat();
}

/** Every built-in rule that `value` breaks, in the order they are declared. */
export function computeBroken(
  value: unknown,
  rules: WarPropertyValidation,
  isRequired: boolean,
): Broken[] {
  const isEmpty = isEmptyValue(value, rules);
  if (isRequired && isEmpty) return [{ ruleId: 'required', key: 'Required' }];
  // Collections are still counted: no items breaks `minLength`.
  if (Array.isArray(value))
    return [
      ...getLength(value, rules),
      ...(computeRepeats(value, rules.unique ?? false).length
        ? [{ ruleId: 'unique', key: 'Unique' }]
        : []),
    ];
  if (isEmpty) return [];
  const found = [...getRange(value, rules)];
  // The length guard runs before the expression, which may backtrack.
  const length = getLength(value, rules);
  if (typeof value === 'string' && rules.pattern !== undefined) {
    const tooLong = length.some((one) => one.ruleId === 'maxLength');
    const pattern = createPattern(rules.pattern, rules.patternFlags);
    if (!tooLong && pattern && !pattern.test(value))
      found.push({ ruleId: 'pattern', key: 'Pattern' });
  }
  return [...found, ...length];
}
