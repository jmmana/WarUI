/** Turns the error shapes of servers and rules into messages by path. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { formatFormPath, parseCanonicalPath } from './form-path.js';
import { resolveFieldPath } from './form-server-paths.js';
import type { WarFormErrorInput, WarFormErrors } from './form-types.js';

/** Adds a message to a path, once. */
export function setFormError(
  errors: WarFormErrors,
  path: string,
  message: string,
): void {
  const list = Object.hasOwn(errors, path)
    ? errors[path]!
    : (errors[path] = []);
  if (!list.includes(message)) list.push(message);
}

/** The canonical path of an issue path; an unsafe or empty one belongs to the form. */
export function resolveIssuePath(path: unknown): string {
  if (typeof path === 'string') return resolveFieldPath(path);
  const text = Array.isArray(path)
    ? formatFormPath(
        path.map((part: unknown) =>
          typeof part === 'object' && part !== null && 'key' in part
            ? part.key
            : part,
        ),
      )
    : '';
  return (text && parseCanonicalPath(text)) || '';
}

/** Messages by canonical path from a map or a list of issues. */
export function parseFormErrors(input: unknown): WarFormErrors {
  const errors: WarFormErrors = {};
  if (Array.isArray(input)) {
    for (const issue of input as Extract<
      WarFormErrorInput,
      readonly unknown[]
    >) {
      if (typeof issue?.message !== 'string') continue;
      const path = resolveIssuePath(issue.path ?? issue.field ?? issue.name);
      setFormError(errors, path, issue.message);
    }
  } else if (isPlainObject(input)) {
    for (const [key, value] of Object.entries(input)) {
      const path = resolveIssuePath(key);
      for (const message of Array.isArray(value) ? value : [value])
        if (typeof message === 'string' && message)
          setFormError(errors, path, message);
    }
  }
  return errors;
}

/** The messages of several sources in one, without repeats. */
export function getMergedErrors(
  sources: readonly WarFormErrors[],
): WarFormErrors {
  const errors: WarFormErrors = {};
  for (const source of sources)
    for (const [path, list] of Object.entries(source))
      for (const message of list) setFormError(errors, path, message);
  return errors;
}

/** Messages under the new path of their field; undefined drops them. */
export const getMovedErrors = (
  errors: WarFormErrors,
  getPath: (path: string) => string | undefined,
): WarFormErrors =>
  Object.fromEntries(
    Object.entries(errors).flatMap(([path, list]) => {
      const next = getPath(path);
      return next === undefined ? [] : [[next, list] as const];
    }),
  );
