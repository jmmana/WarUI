/** Copies and compares form values. */
import {
  createCopy,
  createSnapshot,
  isBlockedKey,
  isEqual,
} from '../../base/object-path.js';

/** An object literal or one without a prototype: read whole by its keys. */
export const isPlainData = (
  value: unknown,
): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return false;
  const prototype = Object.getPrototypeOf(value) as object | null;
  return prototype === null || Object.getPrototypeOf(prototype) === null;
};

/** One level of a copy: plain objects lose the unsafe keys. */
const createFormNode = (node: object): object =>
  isPlainData(node)
    ? Object.fromEntries(
        Object.entries(node).filter(([key]) => !isBlockedKey(key)),
      )
    : createCopy(node);

/**
 * A deep copy of plain objects and arrays, without unsafe keys. Dates are
 * copied; files and other objects are kept as they are.
 */
export const createFormCopy = <T>(value: T): T =>
  createSnapshot(value, isPlainData, createFormNode);

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** Deep equality for dirty checks: `''`, null and undefined are all "empty". */
export const isSameFormData = (first: unknown, second: unknown): boolean =>
  isEqual(first, second, isPlainData, isEmpty);
