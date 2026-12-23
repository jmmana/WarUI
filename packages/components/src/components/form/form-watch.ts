/** `watch()`: one callback for a path, several, a subtree or a `*` pattern. */
import { devWarn } from '../../base/dev-warn.js';
import { shallowEqual } from '../data-list/perf-cache.js';
import type { FormController } from './form-controller.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import type { WarFormWatchOptions } from './form-option-types.js';
import {
  formatFormPath,
  getFormPathValue,
  parseFormPath,
} from './form-path.js';

export type WatchListener = (result: unknown, previous: unknown) => void;

/** The paths of the values a pattern stands for now; `*` is one key. */
function getMatchedPaths(source: unknown, pattern: string): string[] {
  const keys = parseFormPath(pattern);
  if (!keys || keys.includes('**')) {
    devWarn('war-form', `"${pattern}" cannot be watched.`);
    return [];
  }
  let found: { path: string[]; value: unknown }[] = [
    { path: [], value: source },
  ];
  for (const key of keys)
    found = found.flatMap(({ path, value }) => {
      if (typeof value !== 'object' || value === null)
        return key === '*' ? [] : [{ path: [...path, key], value: undefined }];
      const next = key === '*' ? Object.keys(value) : [key];
      return next.map((name) => ({
        path: [...path, name],
        value: Object.hasOwn(value, name)
          ? (value as Record<string, unknown>)[name]
          : undefined,
      }));
    });
  return found.map(({ path }) => formatFormPath(path));
}

const isSameResult = (
  first: unknown,
  second: unknown,
  equality: NonNullable<WarFormWatchOptions['equality']>,
): boolean => {
  if (typeof equality === 'function') return equality(first, second);
  if (equality === 'deep') return isSameFormData(first, second);
  if (equality === 'shallow') return shallowEqual(first, second);
  return Object.is(first, second);
};

/** What the matched paths hold: with `exact`, the very objects. */
function getWatched(
  form: FormController,
  patterns: readonly string[],
  exact: boolean | undefined,
): Map<string, unknown> {
  const { current } = form.values;
  return new Map(
    patterns
      .flatMap((pattern) => getMatchedPaths(current, pattern))
      .map((path) => {
        const value = getFormPathValue(current, path);
        return [path, exact ? value : createFormCopy(value)];
      }),
  );
}

/** True when both runs matched the same paths with the same values. */
const isUnchanged = (
  old: Map<string, unknown>,
  next: Map<string, unknown>,
  exact: boolean | undefined,
): boolean =>
  old.size === next.size &&
  [...next].every(
    ([path, value]) =>
      old.has(path) &&
      (exact || typeof value !== 'object'
        ? Object.is(old.get(path), value)
        : isSameFormData(old.get(path), value)),
  );

/** Hears of the values the patterns match; returns how to stop. */
export function createFormWatch(
  form: FormController,
  target: string | readonly string[],
  listener: WatchListener,
  {
    paths,
    exact,
    compute,
    equality = 'reference',
    immediate,
  }: WarFormWatchOptions = {},
): () => void {
  const patterns = paths ?? (typeof target === 'string' ? [target] : target);
  const read = () => getWatched(form, patterns, exact);
  const createResult = (found: Map<string, unknown>): unknown => {
    const values = createFormCopy(Object.fromEntries(found));
    return compute ? compute(values) : values;
  };
  let held = read();
  let result = createResult(held);
  if (immediate) listener(result, undefined);
  return form.watchers.add(() => {
    const found = read();
    if (isUnchanged(held, found, exact)) return;
    held = found;
    const next = createResult(found);
    if (isSameResult(result, next, equality)) return;
    const previous = result;
    result = next;
    listener(next, previous);
  });
}
