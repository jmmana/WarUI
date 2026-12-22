/** The constraints of one property and the message of the first one broken. */
import type { MessageValues } from '@warlockcode/warui-core';
import type { WarPropertyDescriptor } from './property-grid-types.js';

export type Translate = (key: string, values?: MessageValues) => string;

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

function getNumberMessage(
  value: number,
  { min, max }: WarPropertyDescriptor,
  text: Translate,
): string {
  if (Number.isNaN(value)) return text('propertyGridNotNumber');
  if (min !== undefined && value < min)
    return text('propertyGridMin', { min });
  if (max !== undefined && value > max)
    return text('propertyGridMax', { max });
  return '';
}

function getLengthMessage(
  value: string | readonly unknown[],
  { minLength, maxLength }: WarPropertyDescriptor,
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
    return true;
  }
}

function getRuleMessage(
  value: unknown,
  descriptor: WarPropertyDescriptor,
  text: Translate,
): string {
  if (isEmpty(value))
    return descriptor.required ? text('propertyGridRequired') : '';
  if (typeof value === 'number') return getNumberMessage(value, descriptor, text);
  if (typeof value === 'string') {
    if (descriptor.pattern && !isPatternMatch(value, descriptor.pattern))
      return text('propertyGridPattern');
    return getLengthMessage(value, descriptor, text);
  }
  return Array.isArray(value) ? getLengthMessage(value, descriptor, text) : '';
}

/** The message for an invalid value, or an empty string. */
export function getValueMessage(
  value: unknown,
  descriptor: WarPropertyDescriptor,
  object: object,
  text: Translate,
): string {
  const broken = getRuleMessage(value, descriptor, text);
  if (broken || !descriptor.validate) return broken;
  try {
    return descriptor.validate(value, object) || '';
  } catch {
    return text('propertyGridInvalid');
  }
}
