/** `clearField()`, and checking a branch after a write. */
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormSetOptions, WarFormValues } from './form-types.js';
import { isSameBranch } from './form-writes.js';

/** `''`, false, null or `[]`, keeping the shape of objects. */
function createClearedValue(value: unknown): unknown {
  if (Array.isArray(value)) return [];
  if (typeof value === 'boolean') return false;
  if (typeof value === 'string') return '';
  if (Object.prototype.toString.call(value) !== '[object Object]') return null;
  return Object.fromEntries(
    Object.entries(value as WarFormValues).map(([key, item]) => [
      key,
      createClearedValue(item),
    ]),
  );
}

/** Checks the field at a path and every field below it. */
export function isBranchFound(form: FormController, path: string): void {
  const below = form.groups
    .map((group) => group.path)
    .filter((other) => isSameBranch(other, path));
  void form.checks.run(new Set([path, ...below]));
}

/** Empties a field, or every field below a path, by the type it holds. */
export function applyFieldClear(
  form: FormController,
  name: string,
  options?: WarFormSetOptions,
): void {
  const path = parseCanonicalPath(name);
  if (!path) return;
  const { values } = form;
  const held =
    getFormPathValue(values.current, path) ?? values.getInitial(path);
  form.writes.setValue(path, createClearedValue(held), options);
}
