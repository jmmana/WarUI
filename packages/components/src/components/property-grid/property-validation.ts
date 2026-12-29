/** The constraints of one property and the message of the first one broken. */
import type { WarPropertyValidationResult } from './property-descriptor-types.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { devWarn } from '../../base/dev-warn.js';
import { formatScalar } from './property-infer.js';
import { getChoices, type EffectiveDescriptor } from './constraints.js';

export type Translate = (key: string, values?: MessageValues) => string;

const FORMATS = {
  email: /^[^@\s]+@[^@\s]+$/,
  uri: /^[a-z][a-z\d+.-]*:\S*$/i,
};

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

function getNumberMessage(
  value: number,
  {
    min,
    max,
    step,
    exactStep,
    exclusiveMin,
    exclusiveMax,
  }: EffectiveDescriptor,
  text: Translate,
): string {
  if (Number.isNaN(value)) return text('propertyGridNotNumber');
  if (exactStep) {
    // Rounding error of decimal steps such as 0.1 is not a broken step.
    const steps = (value - (min ?? 0)) / step!;
    if (Math.abs(steps - Math.round(steps)) > 1e-8)
      return text('propertyGridStep', { step: step! });
  }
  if (exclusiveMin !== undefined && value <= exclusiveMin)
    return text('propertyGridMoreThan', { min: exclusiveMin });
  if (exclusiveMax !== undefined && value >= exclusiveMax)
    return text('propertyGridLessThan', { max: exclusiveMax });
  if (min !== undefined && value < min) return text('propertyGridMin', { min });
  if (max !== undefined && value > max) return text('propertyGridMax', { max });
  return '';
}

function getLengthMessage(
  value: string | readonly unknown[],
  { minLength, maxLength }: EffectiveDescriptor,
  text: Translate,
): string {
  if (minLength !== undefined && value.length < minLength)
    return text('propertyGridMinLength', { min: minLength });
  if (maxLength !== undefined && value.length > maxLength)
    return text('propertyGridMaxLength', { max: maxLength });
  return '';
}

/** True when the whole text matches; a broken expression matches everything. */
function isPatternMatch(value: string, pattern: string): boolean {
  try {
    return new RegExp(`^(?:${pattern})$`, 'u').test(value);
  } catch {
    devWarn('war-property-grid', `The pattern "${pattern}" is not valid.`);
    return true;
  }
}

/** A value that the `options` do not offer. */
function getChoiceMessage(
  value: unknown,
  descriptor: EffectiveDescriptor,
  text: Translate,
): string {
  if (!descriptor.options || descriptor.allowCustomValue) return '';
  if (typeof value === 'object') return '';
  const offered = getChoices(descriptor).some((c) => Object.is(c.value, value));
  return offered ? '' : text('propertyGridNotOption');
}

function getRuleMessage(
  value: unknown,
  descriptor: EffectiveDescriptor,
  text: Translate,
): string {
  if (isEmpty(value))
    return descriptor.required ? text('propertyGridRequired') : '';
  const unknown = getChoiceMessage(value, descriptor, text);
  if (unknown) return unknown;
  if (typeof value === 'number')
    return getNumberMessage(value, descriptor, text);
  if (typeof value === 'string') {
    if (descriptor.pattern && !isPatternMatch(value, descriptor.pattern))
      return text('propertyGridPattern');
    const { format } = descriptor;
    if (format && !FORMATS[format].test(value))
      return text(format === 'email' ? 'propertyGridEmail' : 'propertyGridUri');
    return getLengthMessage(value, descriptor, text);
  }
  return Array.isArray(value) ? getLengthMessage(value, descriptor, text) : '';
}

/** The schema keyword each built-in message belongs to. */
const KEYWORDS: Readonly<Record<string, string>> = Object.fromEntries(
  'Required:required Min:minimum Max:maximum Pattern:pattern MinLength:minLength MaxLength:maxLength NotOption:enum Step:multipleOf MoreThan:exclusiveMinimum LessThan:exclusiveMaximum Email:format Uri:format'
    .split(' ')
    .map((pair) => pair.split(':'))
    .map(([name, keyword]) => [`propertyGrid${name!}`, keyword!]),
);

/** `text`, with the words the descriptor has for a rule. */
function getWorded(
  { constraints }: EffectiveDescriptor,
  text: Translate,
): Translate {
  const own = constraints?.messages;
  if (!own) return text;
  return (key, values) => {
    const found = own[KEYWORDS[key]!];
    if (found === undefined) return text(key, values);
    return found.replace(/\{(\w+)\}/g, (_, name: string) =>
      formatScalar(values?.[name]),
    );
  };
}

/** The author's own message, with its placeholders filled. */
function formatMessage(
  value: unknown,
  { constraints, min, max }: EffectiveDescriptor,
  label: string,
): string | undefined {
  const values: Record<string, unknown> = {
    label,
    min,
    max,
    value: formatScalar(value),
  };
  return constraints?.message?.replace(
    /\{(label|min|max|value)\}/g,
    (_, name: string) => formatScalar(values[name]),
  );
}

/** What a validator returned, as a list. */
const formatResults = (
  found: ReturnType<NonNullable<EffectiveDescriptor['validate']>>,
): readonly WarPropertyValidationResult[] =>
  [found || []]
    .flat()
    .map((one) => (typeof one === 'string' ? { message: one } : one))
    // A keyed message has no text here: the row message translates it.
    .filter((one) => 'message' in one);

/** All the validator of a property says, warnings included. */
export function getValidationResults(
  { validate }: Pick<EffectiveDescriptor, 'validate'>,
  value: unknown,
  object: object,
): readonly WarPropertyValidationResult[] {
  try {
    return formatResults(validate?.(value, object));
  } catch {
    // The row already says the value is not valid.
    return [];
  }
}

/** The message for an invalid value, or an empty string. */
export function getValueMessage(
  value: unknown,
  descriptor: EffectiveDescriptor,
  object: object,
  text: Translate,
  label = '',
): string {
  const broken = getRuleMessage(value, descriptor, getWorded(descriptor, text));
  if (broken) return formatMessage(value, descriptor, label) ?? broken;
  if (!descriptor.validate) return '';
  try {
    const found = descriptor.validate(value, object);
    // A `{ key, params }` is a message to translate, not a result.
    if (found && typeof found === 'object' && 'key' in found)
      return text(found.key, found.params);
    if (typeof found === 'string' && found)
      devWarn('war-property-grid', 'A validator returned a literal message.');
    const results = formatResults(found);
    return results.find((one) => one.severity !== 'warning')?.message ?? '';
  } catch {
    return text('propertyGridInvalid');
  }
}
