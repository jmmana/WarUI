/**
 * Messages that came from outside, like a server: by path, with their severity,
 * staying until the field's `externalErrorClearOn` says otherwise.
 */
import { isSameValue } from './form-identity.js';
import { devWarn } from '../../base/dev-warn.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import type { FormController } from './form-controller.js';
import type {
  WarFormExternalClearOn,
  WarFormExternalOptions,
} from './form-option-types.js';
import {
  formatFormPath,
  getFormPathValue,
  parseFormPath,
} from './form-path.js';
import { getListElement } from './form-group-view.js';
import { resolveFieldPath } from './form-server-paths.js';
import type { WarFormResult } from './form-rule-types.js';
import { getResultKey } from './form-results.js';
import { resolveIssuePath } from './form-server-errors.js';

type Messages = Record<string, WarFormResult[]>;

/** The entries of a payload: a map by path, or a list of issues. */
function getEntries(input: unknown): [string, unknown][] {
  if (Array.isArray(input))
    return input.map((issue: Record<string, unknown>) => [
      resolveIssuePath(issue?.['path'] ?? issue?.['field'] ?? issue?.['name']),
      issue,
    ]);
  if (!isPlainObject(input)) return [];
  return Object.entries(input).flatMap(([key, value]) =>
    [value]
      .flat()
      .map((one): [string, unknown] => [
        key.startsWith('@') ? key : resolveIssuePath(key),
        one,
      ]),
  );
}

function getResult(input: unknown): WarFormResult | undefined {
  const given = (
    typeof input === 'string' ? { message: input } : input
  ) as Partial<WarFormResult> | null;
  if (typeof given?.message !== 'string' || !given.message) return;
  const { message, key = 'external', severity = 'error' } = given;
  return { key, message, severity };
}

const isKnown = (form: FormController, path: string): boolean =>
  !path ||
  (path.startsWith('@')
    ? Object.hasOwn(form.host.groups ?? {}, path.slice(1))
    : form.groups.some((group) => group.path === path) ||
      !!form.values.getRule(path) ||
      getFormPathValue(form.values.current, path) !== undefined);

/** An answer that is no list or map of messages, though it says something. */
function isMalformed(input: unknown, entries: [string, unknown][]): boolean {
  if (input === undefined) return false;
  if (typeof input !== 'object' || input === null) return true;
  const isSomething = Object.keys(input).length > 0;
  return isSomething && !entries.some(([, one]) => getResult(one));
}

/** Where a message for no field goes, as `unmappedErrorPolicy` says. */
function getUnmappedPath(
  form: FormController,
  path: string,
): string | undefined {
  const policy = form.host.unmappedErrorPolicy;
  if (policy === 'drop') return undefined;
  if (policy === 'console') {
    console.warn(`war-form: a server message for "${path}" has no field.`);
    return undefined;
  }
  devWarn('war-form', `"${path}" is no field: said of the whole form.`);
  return '';
}

/** A server name through `fieldPathAliases`, then `serverErrorMapper`. */
function getServerPath(
  form: FormController,
  name: string,
  message: string,
): string | null {
  if (!name || name.startsWith('@')) return name;
  const { fieldPathAliases = {}, serverErrorMapper } = form.host;
  const alias = Object.entries(fieldPathAliases).find(
    ([from]) => resolveFieldPath(from) === name,
  );
  const path = alias ? resolveFieldPath(alias[1]) : name;
  const mapped = serverErrorMapper?.(path, message);
  if (mapped === null) return null;
  return mapped === undefined ? path : resolveFieldPath(mapped);
}

/** The row or list element around a path that has no field of its own. */
function getContainerPath(
  form: FormController,
  path: string,
): string | undefined {
  if (form.groups.some((group) => group.path === path)) return;
  if (getListElement(form, path)) return;
  const segments = parseFormPath(path) ?? [];
  while (segments.length > 1) {
    segments.pop();
    const up = formatFormPath(segments);
    if (getListElement(form, up)) return up;
  }
  return;
}

/** Where a server message lands; undefined when it is dropped. */
function getMappedPath(
  form: FormController,
  name: string,
  message: string,
): string | undefined {
  const path = getServerPath(form, name, message);
  if (path === null) return undefined;
  const container = getContainerPath(form, path);
  if (container !== undefined) return container;
  return isKnown(form, path) ? path : getUnmappedPath(form, path || name);
}

/** The messages by path; with `isMapped`, an unknown path goes to the form. */
export function parseExternalErrors(
  form: FormController,
  input: unknown,
  {
    sentValues,
    isMapped,
    isOwn,
  }: WarFormExternalOptions & { isMapped: boolean; isOwn?: boolean },
): Messages {
  const found: Messages = {};
  const entries = getEntries(input);
  if (isMapped && isMalformed(input, entries))
    entries.push(['', { message: form.text('formSubmitFailed') }]);
  for (const [name, one] of entries) {
    const result = getResult(one);
    if (!result) continue;
    let path: string | undefined = name;
    if (isMapped && !isOwn) path = getMappedPath(form, name, result.message);
    else if (isMapped && !isKnown(form, name))
      path = getUnmappedPath(form, name);
    if (path === undefined) continue;
    // Edited since it was sent: the answer is about a value no longer there.
    const isOld =
      sentValues !== undefined &&
      path !== '' &&
      getClearOn(form, path) === 'change' &&
      !isSameValue(
        getFormPathValue(sentValues, path),
        getFormPathValue(form.values.current, path),
      );
    const list = found[path] ?? [];
    if (isOld || list.some((other) => other.message === result.message))
      continue;
    found[path] = [...list, result];
    // So `getFieldState()` gives the key back, not `custom`.
    form.checks.results.set(getResultKey(path, result.message), result);
  }
  return found;
}

function getClearOn(
  form: FormController,
  path: string,
): WarFormExternalClearOn {
  return (
    form.values.getRule(path)?.externalErrorClearOn ??
    form.host.externalErrorClearOn ??
    'change'
  );
}

/** Drops the paths whose policy is `when`; true when something went. */
export function applyClearPolicy(
  form: FormController,
  when: WarFormExternalClearOn,
  paths: Iterable<string>,
): boolean {
  const { external } = form.checks.store;
  let isChanged = false;
  for (const path of paths) {
    if (!Object.hasOwn(external, path) || getClearOn(form, path) !== when)
      continue;
    delete external[path];
    isChanged = true;
  }
  return isChanged;
}

/** The severities that stop a submit. */
export const getBlocking = (form: FormController): readonly string[] =>
  form.host.submitBlockingSeverities ?? ['error'];

/** A submit marks every field touched, unless `touchAllOnSubmit` is false. */
export function setAllTouched({ host, groups, values }: FormController): void {
  if (host.touchAllOnSubmit === false) return;
  for (const group of groups) values.touched.add(group.path);
}

/** A new submit asks again: only `manual` messages stay. */
export function applySubmitClear(form: FormController): void {
  const paths = Object.keys(form.checks.store.external);
  applyClearPolicy(form, 'change', paths);
  applyClearPolicy(form, 'blur', paths);
  applyClearPolicy(form, 'submit', paths);
  applyClearPolicy(form, 'revalidate', paths);
}
