/** The `required`, length and pattern rules. */
import { devWarn } from '../../base/dev-warn.js';
import type { WarFormMessage, WarFormRules } from './form-rule-types.js';

/** What a broken rule says, before its message is written. */
export interface RuleProblem {
  key: string;
  /** The text of the built-in message. */
  text: string;
  params?: Record<string, unknown>;
  message?: WarFormMessage | undefined;
}

/** The settings of a rule written as a value or as `{ value, message }`. */
export function getRuleSettings<T extends object>(rule: unknown): Partial<T> {
  const isPlain =
    typeof rule === 'object' &&
    rule !== null &&
    Object.getPrototypeOf(rule) === Object.prototype;
  return isPlain ? rule : {};
}

/** True when there is nothing in the value; 0 and false are something. */
export function isEmptyValue(value: unknown, isTrimmed = false): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return !value.length;
  return isTrimmed && typeof value === 'string' && !value.trim();
}

/** What the `required` rule says about a value. */
export function computeRequired(
  value: unknown,
  rules: WarFormRules,
  isCheckbox: boolean,
): RuleProblem | undefined {
  const rule = rules.required;
  if (!rule && rule !== '') return undefined;
  const settings = getRuleSettings<{
    trimWhitespace: boolean;
    message: WarFormMessage;
  }>(rule);
  const isUnticked = isCheckbox && value === false;
  if (!isUnticked && !isEmptyValue(value, settings.trimWhitespace))
    return undefined;
  const message = typeof rule === 'string' ? rule : settings.message;
  return { key: 'required', text: 'formRequired', message };
}

let segmenter: Intl.Segmenter | undefined;

/** The length of a text or a list, as `countMode` says. */
export function measureLength(value: unknown, rules: WarFormRules): number {
  if (Array.isArray(value)) return value.length;
  const text = isEmptyValue(value) ? '' : String(value);
  if (rules.length?.countMode !== 'graphemes') return text.length;
  segmenter ??= new Intl.Segmenter();
  return [...segmenter.segment(text)].length;
}

/** The number of `minLength` or `maxLength`. */
export function getLengthLimit(rule: unknown): number | undefined {
  const value =
    typeof rule === 'number'
      ? rule
      : getRuleSettings<{ value: number }>(rule).value;
  return typeof value === 'number' ? value : undefined;
}

/** What `minLength` and `maxLength` say about a value. */
export function computeLength(
  value: unknown,
  rules: WarFormRules,
): RuleProblem | undefined {
  const min = getLengthLimit(rules.minLength);
  const max = getLengthLimit(rules.maxLength);
  if (min === undefined && max === undefined) return undefined;
  if (min !== undefined && max !== undefined && min > max)
    devWarn('war-form', `minLength ${min} is greater than maxLength ${max}.`);
  if (isEmptyValue(value) && rules.length?.skipEmpty !== false)
    return undefined;
  const actual = measureLength(value, rules);
  const isShort = min !== undefined && actual < min;
  if (!isShort && !(max !== undefined && actual > max)) return undefined;
  const rule = isShort ? rules.minLength : rules.maxLength;
  const list = Array.isArray(value) ? 'Items' : 'Length';
  return {
    key: isShort ? 'minLength' : 'maxLength',
    text: isShort ? `formShort${list}` : `formLong${list}`,
    params: { min, max, actual },
    message: getRuleSettings<{ message: WarFormMessage }>(rule).message,
  };
}

interface Pattern {
  regex: RegExp | string;
  description: string;
  fullMatch: boolean;
  message: WarFormMessage;
}

/** The settings of `pattern`, however it was written. */
export function getPattern(rules: WarFormRules): Partial<Pattern> | undefined {
  const rule = rules.pattern;
  if (rule === undefined) return undefined;
  return typeof rule === 'string' || rule instanceof RegExp
    ? { regex: rule }
    : rule;
}

/** The regex to run, without the flags that remember a position. */
function createRegex(
  regex: RegExp | string,
  isFull: boolean,
): RegExp | undefined {
  const source = typeof regex === 'string' ? regex : regex.source;
  const flags =
    typeof regex === 'string' ? 'u' : regex.flags.replace(/[gy]/g, '');
  try {
    return new RegExp(
      isFull ? `^(?:${source})$` : source,
      // With `m`, `^` and `$` would match one line of the value.
      isFull ? flags.replace('m', '') : flags,
    );
  } catch {
    console.error(`[war-form] "${source}" is not a valid regular expression.`);
    return undefined;
  }
}

/** What the `pattern` rule says about a value. */
export function computePattern(
  value: unknown,
  rules: WarFormRules,
): RuleProblem | undefined {
  const pattern = getPattern(rules);
  if (!pattern?.regex || isEmptyValue(value)) return undefined;
  const regex = createRegex(pattern.regex, pattern.fullMatch !== false);
  if (!regex || regex.test(String(value))) return undefined;
  const { description, message } = pattern;
  return {
    key: 'pattern',
    text: description ? 'formPatternAs' : 'formPattern',
    params: { description },
    message,
  };
}
