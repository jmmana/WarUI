/** What differs between the values and where they started, in the same shape. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { isSameFormData } from './form-data.js';
import type { FormLists } from './form-list-keys.js';

export interface FormDiffOptions {
  lists: FormLists;
  /** What a changed value becomes in the answer. */
  leaf: (value: unknown) => unknown;
  /** A changed list is given whole instead of item by item. */
  isWholeList: boolean;
  /** A list of plain values is also compared item by item. */
  isEveryList?: boolean;
  /** Equality with the comparisons of the fields. */
  isSame?: (now: unknown, start: unknown, path: string) => boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  isPlainObject(value) && !(value instanceof Date);

const isItemList = (value: unknown): value is unknown[] =>
  Array.isArray(value) &&
  value.some((item) => isObject(item) || Array.isArray(item));

function getListDiff(
  now: readonly unknown[],
  start: readonly unknown[],
  path: string,
  options: FormDiffOptions,
): unknown {
  if (options.isWholeList) return options.leaf(now);
  const keys = options.lists.get(path);
  const result: unknown[] = [];
  now.forEach((item, index) => {
    const from = keys ? keys.start.indexOf(keys.now[index]!) : index;
    const found =
      from < 0 || from >= start.length
        ? options.leaf(item)
        : getFormDiff(item, start[from], `${path}[${index}]`, options);
    if (found !== undefined) result[index] = found;
  });
  // Only reordered or shortened: the list itself is what changed.
  return result.length ? result : options.leaf(now);
}

/** The changed part of `now`, or undefined when nothing changed. */
export function getFormDiff(
  now: unknown,
  start: unknown,
  path: string,
  options: FormDiffOptions,
): unknown {
  if ((options.isSame ?? isSameFormData)(now, start, path)) return undefined;
  if (
    Array.isArray(now) &&
    (options.isEveryList || isItemList(now) || options.lists.has(path))
  )
    return getListDiff(now, Array.isArray(start) ? start : [], path, options);
  if (!isObject(now) || !isObject(start)) return options.leaf(now);
  const entries = Object.keys({ ...start, ...now }).flatMap((key) => {
    const next = path ? `${path}.${key}` : key;
    const found = getFormDiff(now[key], start[key], next, options);
    return found === undefined ? [] : [[key, found] as const];
  });
  return Object.fromEntries(entries);
}
