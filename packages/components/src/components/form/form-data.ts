/** Copies and compares form values. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

const isRecord = (value: unknown): value is Record<string, unknown> => {
  if (!isPlainObject(value)) return false;
  const prototype = Object.getPrototypeOf(value) as object | null;
  return prototype === null || Object.getPrototypeOf(prototype) === null;
};

/**
 * A deep copy of plain objects and arrays, without unsafe keys. Dates are
 * copied; files and other objects are kept as they are.
 */
export function createFormCopy<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item: unknown) => createFormCopy(item)) as T;
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (!isRecord(value)) return value;
  const copy: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value))
    if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype')
      copy[key] = createFormCopy(item);
  return copy as T;
}

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** Deep equality for dirty checks: `''`, null and undefined are all "empty". */
export function isSameFormData(first: unknown, second: unknown): boolean {
  if (Object.is(first, second)) return true;
  if (isEmpty(first) && isEmpty(second)) return true;
  if (Array.isArray(first) && Array.isArray(second))
    return (
      first.length === second.length &&
      first.every((item, position) => isSameFormData(item, second[position]))
    );
  if (first instanceof Date && second instanceof Date)
    return first.getTime() === second.getTime();
  if (!isRecord(first) || !isRecord(second)) return false;
  const keys = new Set([...Object.keys(first), ...Object.keys(second)]);
  return [...keys].every((key) => isSameFormData(first[key], second[key]));
}
