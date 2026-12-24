/** `renameField()` and the paths a form has. */
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import type { WarFormRenameOptions } from './form-option-types.js';
import {
  getFormPathValue,
  parseCanonicalPath,
  applyPathRemoval,
  setFormPathValue,
} from './form-path.js';

/** Every path bound to a field or given a default, in canonical form. */
export function getRegisteredPaths(form: FormController): string[] {
  return [
    ...new Set([
      ...form.groups.map((group) => group.path),
      ...form.values.defaults.keys(),
      ...form.refs.keys(),
    ]),
  ];
}

/** Moves a map entry or set member to the new path. */
function applyKeyMove(
  held: Map<string, unknown> | Set<string>,
  from: string,
  to: string,
): void {
  if (!held.has(from)) return;
  if (held instanceof Set) held.add(to);
  else held.set(to, held.get(from));
  held.delete(from);
}

/**
 * Moves a field to a new path, with its value and state unless `preserveValue`
 * is false. Throws when the new path is taken.
 */
export function applyRename(
  form: FormController,
  oldName: string,
  newName: string,
  { preserveValue = true }: WarFormRenameOptions = {},
): void {
  const from = parseCanonicalPath(oldName);
  const to = parseCanonicalPath(newName);
  if (!from || !to || from === to) return;
  if (getRegisteredPaths(form).includes(to))
    throw new Error(`war-form: "${to}" already exists.`);
  const { values, host } = form;
  const group = form.groups.find((other) => other.path === from);
  const start = values.getStart(from) ?? from;
  if (preserveValue)
    for (const tree of [values.current, values.initial]) {
      const held = getFormPathValue(
        tree,
        tree === values.current ? from : start,
      );
      if (held !== undefined) setFormPathValue(tree, to, createFormCopy(held));
    }
  applyPathRemoval(values.current, from);
  applyPathRemoval(values.initial, start);
  if (preserveValue) {
    applyKeyMove(values.defaults, from, to);
    applyKeyMove(values.touched, from, to);
  } else {
    values.defaults.delete(from);
    values.touched.delete(from);
  }
  applyKeyMove(form.refs, from, to);
  if (host.registered?.[from]) {
    const { [from]: rule, ...rest } = host.registered;
    host.registered = { ...rest, [to]: rule! };
  }
  if (preserveValue) form.checks.move((path) => (path === from ? to : path));
  else form.checks.drop((path) => path === from);
  if (group) {
    group.path = to;
    for (const element of group.elements) {
      element.setAttribute('name', to);
      if (typeof element.name === 'string') element.name = to;
    }
  }
  form.forgetFields();
  form.scan();
  // Unchecked: a rename is no edit, so the moved messages stay.
  form.writes.commit([to], false, false);
}
