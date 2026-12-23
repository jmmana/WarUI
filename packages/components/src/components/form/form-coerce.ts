/** Coercion shortcuts: trim, empty values, numbers and dates, both ways. */
import type { FormField } from './form-fields.js';
import type { WarFormFieldOptions } from './form-option-types.js';

const DATE = /^(\d{4})-(\d\d)-(\d\d)$/;

/** True for the native controls whose text stands for a number. */
const isNumeric = (element: FormField): boolean =>
  element.tagName === 'INPUT' &&
  (element.type === 'number' || element.type === 'range');

/** `yyyy-mm-dd` as local midnight; an invalid Date when it is not one. */
function parseLocalDate(text: string): Date {
  const [, year, month, day] = DATE.exec(text) ?? [];
  return new Date(Number(year), Number(month) - 1, Number(day));
}

/** A Date as the text a date input shows. */
export function formatLocalDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface Coerced {
  value: unknown;
  /** The text is not a number or a date: the value is NaN or an invalid Date. */
  isInvalid?: boolean;
}

/**
 * What a field shows, coerced by its rule: trim, then `emptyAs`, then number or
 * date. `isNumberStart` keeps a number field that started as a number a number.
 */
export function coerceFieldValue(
  raw: unknown,
  element: FormField,
  rule: WarFormFieldOptions | undefined,
  isNumberStart: boolean,
): Coerced {
  const isBad = element.validity?.badInput === true;
  const isNumber = rule?.valueAsNumber || (isNumberStart && isNumeric(element));
  if (typeof raw !== 'string') return { value: raw };
  const text = rule?.trim ? raw.trim() : raw;
  const isEmpty = !isBad && text.trim() === '';
  if (isEmpty && rule && Object.hasOwn(rule, 'emptyAs'))
    return { value: rule.emptyAs };
  if (isNumber) {
    if (isEmpty) return { value: null };
    const value = isBad ? Number.NaN : Number(text);
    return { value, isInvalid: Number.isNaN(value) };
  }
  if (rule?.valueAsDate) {
    if (isEmpty) return { value: null };
    const value = parseLocalDate(text);
    return { value, isInvalid: Number.isNaN(value.getTime()) };
  }
  return { value: text };
}
