/** What happens to the values of fields that leave the form. */
import type { FormController } from './form-controller.js';
import type { FormFieldGroup } from './form-fields.js';
import { isRemovedItem } from './form-list-keys.js';
import {
  formatFormPath,
  getFormPathValue,
  parseCanonicalPath,
  parseFormPath,
} from './form-path.js';
import { isSameBranch } from './form-writes.js';

/** Takes a path out of an object; an item of a list leaves a hole. */
export function applyPathRemoval(
  source: Record<string, unknown>,
  path: string,
): void {
  const segments = parseFormPath(path);
  const key = segments?.pop();
  if (key === undefined) return;
  const parent = segments!.length
    ? getFormPathValue(source, formatFormPath(segments!))
    : source;
  if (typeof parent !== 'object' || parent === null) return;
  if (!Object.hasOwn(parent, key)) return;
  if (Array.isArray(parent)) parent[Number(key)] = undefined;
  else delete (parent as Record<string, unknown>)[key];
}

/** Forgets the value, start, touched flag and messages of a path and below. */
function applyFieldRemoval(form: FormController, path: string): void {
  const { values, checks } = form;
  const from = values.getStart(path);
  applyPathRemoval(values.current, path);
  if (from !== undefined) applyPathRemoval(values.initial, from);
  const isTarget = (other: string) => isSameBranch(other, path);
  for (const map of [values.defaults, values.touched])
    for (const other of [...map.keys()]) if (isTarget(other)) map.delete(other);
  checks.drop(isTarget);
}

/**
 * Takes out what the fields that left the page held, unless they are kept.
 * Returns the groups removed, so their elements are read again if they return.
 */
export function updateGoneFields(
  form: FormController,
  previous: readonly FormFieldGroup[],
  found: readonly FormFieldGroup[],
): FormFieldGroup[] {
  const { values, host } = form;
  if (host.keepValuesOnUnmount !== false && !host.fields) return [];
  const present = new Set(found.map((group) => group.path));
  const gone = previous.filter(
    ({ path }) =>
      !present.has(path) &&
      !isRemovedItem(values.lists, path) &&
      !(
        values.getRule(path)?.keepValueOnUnmount ??
        host.keepValuesOnUnmount !== false
      ),
  );
  for (const { path } of gone) applyFieldRemoval(form, path);
  return gone;
}

/** Removes a value from the form; fields still on the page stay as they are. */
export function applyUnregister(form: FormController, name: string): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  applyFieldRemoval(form, path);
  form.syncState();
  form.emitChange(path);
}
