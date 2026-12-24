/** What the rules show before any error: required, limits and hints. */
import { setMark } from './form-access.js';
import { getActiveRules } from './form-conditions.js';
import type { FormController } from './form-controller.js';
import type { FormField, FormFieldGroup } from './form-fields.js';
import { getFormPathValue } from './form-path.js';
import type { WarFormRules } from './form-rule-types.js';
import { getBound, getValueType } from './form-rules-range.js';
import {
  getLengthLimit,
  getPattern,
  measureLength,
} from './form-rules-text.js';
import { renderHint } from './form-hints.js';

/** The limits this set on an element, so that it can change and take them back. */
const limits = new WeakMap<Element, Map<string, string>>();

/** Sets an attribute to a limit of the rules, leaving the page's own. */
function setLimit(
  element: Element,
  name: string,
  value: string | undefined,
): void {
  let own = limits.get(element);
  if (!own) limits.set(element, (own = new Map<string, string>()));
  const now = element.getAttribute(name);
  if (now !== null && now !== own.get(name)) return;
  if (value === undefined) {
    if (own.delete(name)) element.removeAttribute(name);
    return;
  }
  own.set(name, value);
  element.setAttribute(name, value);
}

/** A limit as the `min` and `max` attributes are written. */
function formatLimit(value: unknown): string | undefined {
  if (typeof value === 'number' || typeof value === 'string')
    return String(value);
  if (!(value instanceof Date)) return undefined;
  const two = (part: number) => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${two(value.getMonth() + 1)}-${two(value.getDate())}`;
}

/** `min` and `max` on the fields that take them. */
function renderLimits(element: FormField, rules: WarFormRules): void {
  const isCustom = element.localName.includes('-');
  const isLimited = isCustom
    ? 'min' in element
    : element.type === 'number' ||
      element.type === 'date' ||
      element.type === 'range';
  if (!isLimited) return;
  const low = getBound(rules.min).value;
  const high = getBound(rules.max).value;
  const type = getValueType(rules, element.type, [low, high]);
  // A native date input takes only dates, a number input only numbers.
  if (!isCustom && (type === 'date') !== (element.type === 'date')) return;
  setLimit(element, 'min', formatLimit(low));
  setLimit(element, 'max', formatLimit(high));
}

/** The count of a length rule, as `12 / 500`. */
function getCount(
  form: FormController,
  path: string,
  rules: WarFormRules,
): string {
  const min = getLengthLimit(rules.minLength);
  const max = getLengthLimit(rules.maxLength);
  if (rules.length?.showCount === false) return '';
  if (min === undefined && max === undefined) return '';
  const value = getFormPathValue(form.values.current, path);
  if (Array.isArray(value)) return '';
  const actual = measureLength(value, rules);
  const key = max === undefined ? 'formCountMin' : 'formCount';
  return form.text(key, { actual, min, max });
}

/** The pattern's description and the count, beside the field. */
export function renderRuleHint(
  form: FormController,
  group: FormFieldGroup,
): void {
  const rules = getActiveRules(form, group.path);
  const description = (rules && getPattern(rules)?.description) || '';
  const count = rules ? getCount(form, group.path, rules) : '';
  renderHint(group, description, count);
}

/** Puts on the elements what their rules say, and takes it off when they stop. */
export function renderRuleMarks(
  form: FormController,
  group: FormFieldGroup,
): void {
  const rules = getActiveRules(form, group.path);
  const isRequired = !!rules?.required || rules?.required === '';
  for (const element of group.elements) {
    const isCustom = element.localName.includes('-');
    // A WarUI field passes `required` on to the control inside it.
    if (isCustom) setMark(element, 'required', isRequired);
    else setMark(element, 'aria-required', isRequired);
    renderLimits(element, rules ?? {});
  }
  renderRuleHint(form, group);
}
