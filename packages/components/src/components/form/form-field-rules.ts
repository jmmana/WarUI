/** The message of a field's own validity: native constraints in the page's language. */
import type { FormField, FormFieldGroup } from './form-fields.js';
import { getFieldValue } from './form-fields.js';

/** Looks up a localized text, with values for its `{…}` slots. */
export type FormText = (
  key: string,
  values?: Record<string, unknown>,
) => string;

/** Overrides of the built-in messages: one text, or one per rule, by field path. */
export type WarFormMessages = Readonly<
  Record<string, string | Readonly<Record<string, string>>>
>;

const RULES = [
  'valueMissing',
  'badInput',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'customError',
] as const;
type Rule = (typeof RULES)[number];

/** Browsers flag length only after typing, so values set by code are checked here. */
function getLengthRule(element: FormField): Rule | undefined {
  const value = element.value;
  if (typeof value !== 'string' || !value) return undefined;
  const minimum = Number(element.getAttribute('minlength') ?? Number.NaN);
  const maximum = Number(element.getAttribute('maxlength') ?? Number.NaN);
  if (value.length < minimum) return 'tooShort';
  if (maximum >= 0 && value.length > maximum) return 'tooLong';
  return undefined;
}

function getBrokenRule(
  group: FormFieldGroup,
  element: FormField,
  covered: string | undefined,
): Rule | undefined {
  const validity = element.validity;
  const broken =
    validity?.valid === false ? RULES.filter((r) => validity[r]) : [];
  const rule = broken.find((r) => r !== covered);
  if (rule) return rule;
  if (validity?.valid === false && !broken.length) return 'customError';
  // An element without its own validity still honours `required`.
  if (!validity && (element.required || element.hasAttribute('required'))) {
    const value = getFieldValue(group);
    const isBlank =
      value === false || value === '' || value === null || value === undefined;
    if (isBlank || (Array.isArray(value) && !value.length))
      return 'valueMissing';
  }
  return getLengthRule(element);
}

function getRuleKey(element: FormField, rule: Rule): string {
  if (rule === 'typeMismatch')
    return element.type === 'email'
      ? 'formEmail'
      : element.type === 'url'
        ? 'formUrl'
        : 'formInvalid';
  if (rule === 'badInput')
    return element.type === 'number' ? 'formNumber' : 'formInvalid';
  const keys: Partial<Record<Rule, string>> = {
    valueMissing: 'formRequired',
    patternMismatch: 'formPattern',
    tooShort: 'formTooShort',
    tooLong: 'formTooLong',
    rangeUnderflow: 'formMin',
    rangeOverflow: 'formMax',
    stepMismatch: 'formStep',
  };
  return keys[rule] ?? 'formInvalid';
}

/** The message the field's own constraints give, or undefined when it is valid. */
export function getFieldRuleMessage(
  group: FormFieldGroup,
  text: FormText,
  messages: WarFormMessages,
  isDisabledChecked = false,
  covered?: string,
): string | undefined {
  for (const element of group.elements) {
    const isOff = element.matches(':disabled') || element.disabled;
    if (isOff && !isDisabledChecked) continue;
    // The browser does not check a disabled control: only `required` is left.
    const rule = isOff
      ? element.hasAttribute('required') && !element.value
        ? 'valueMissing'
        : undefined
      : getBrokenRule(group, element, covered);
    if (!rule) continue;
    const override = Object.hasOwn(messages, group.path)
      ? messages[group.path]
      : undefined;
    const custom = typeof override === 'string' ? override : override?.[rule];
    const own =
      typeof element.validationMessage === 'string'
        ? element.validationMessage
        : '';
    const isWarField = element.localName.includes('-');
    if (custom === undefined && own && (rule === 'customError' || isWarField))
      return own;
    const values = {
      min: element.getAttribute('min'),
      max: element.getAttribute('max'),
      minlength: element.getAttribute('minlength'),
      maxlength: element.getAttribute('maxlength'),
      hint: element.getAttribute('title') ?? '',
    };
    if (custom !== undefined)
      return custom.replace(/\{(\w+)\}/g, (match, key: string) =>
        Object.hasOwn(values, key)
          ? String(values[key as keyof typeof values])
          : match,
      );
    const message = text(getRuleKey(element, rule), values);
    return rule === 'patternMismatch' && values.hint ? values.hint : message;
  }
  return undefined;
}
