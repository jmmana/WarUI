/** `exportState()` and `importState()`. */
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { decodeFormValue, encodeFormValue } from './form-encoding.js';
import type {
  WarFormExport,
  WarFormExportOptions,
} from './form-option-types.js';
import { deleteFormPath } from './form-unmount.js';
import { isPlainObject } from '../../functions/layout/is-plain-object.js';

const VERSION = 1;

/** The paths of password fields: they never leave the form. */
export const getSecretPaths = (form: FormController): string[] =>
  form.groups
    .filter((group) => group.elements.some((e) => e.type === 'password'))
    .map((group) => group.path);

/** A copy of an object without the given paths. */
export function createWithout<T>(source: T, paths: readonly string[]): T {
  const copy = createFormCopy(source);
  for (const path of paths)
    deleteFormPath(copy as Record<string, unknown>, path);
  return copy;
}

export function exportState(
  form: FormController,
  options: WarFormExportOptions = {},
): WarFormExport {
  form.readAll();
  const { values } = form;
  const secrets = getSecretPaths(form);
  const encode = (source: unknown) =>
    encodeFormValue(createWithout(source, secrets));
  const state: WarFormExport = {
    version: VERSION,
    values: encode(values.current),
  };
  if (!options.flags) return state;
  return {
    ...state,
    initialValues: encode(values.initial),
    touched: [...values.touched],
    dirty: values.dirtyFields,
  };
}

/** Reads all of it before anything changes, so a bad one changes nothing. */
function parseExport(input: unknown) {
  const data = (
    typeof input === 'string' ? JSON.parse(input) : input
  ) as WarFormExport | null;
  if (!isPlainObject(data) || typeof data.version !== 'number')
    throw new Error('this is not an exported form state');
  if (data.version > VERSION)
    throw new Error(`version ${data.version} is newer than this form reads`);
  const values = decodeFormValue(data.values);
  if (!isPlainObject(values)) throw new Error('the values are missing');
  const initial =
    data.initialValues === undefined
      ? undefined
      : decodeFormValue(data.initialValues);
  const touched = Array.isArray(data.touched)
    ? data.touched.filter((path) => typeof path === 'string')
    : undefined;
  return { values, initial, touched };
}

export function importState(form: FormController, input: unknown): void {
  const { values, initial, touched } = parseExport(input);
  const store = form.values;
  const kept = [...store.touched];
  store.rebase(initial ?? store.initial);
  store.current = createFormCopy(values);
  for (const path of touched ?? kept) store.touched.add(path);
  form.checks.clear();
  form.extras.history.clear();
  form.writes.renderAll();
  form.syncState();
  form.emitChange('');
}
