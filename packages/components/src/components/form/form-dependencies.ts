/**
 * `dependsOn`: the fields checked again when another changes. A field that
 * declares it (even as `[]`) is rechecked for those fields only.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';

/** The declared sources of a field; undefined when it declares none. */
export const getSources = (
  form: FormController,
  path: string,
): string[] | undefined =>
  form.values
    .getRule(path)
    ?.dependsOn?.map((name) => parseCanonicalPath(name) ?? name);

const getDeclaring = (form: FormController): string[] =>
  Object.keys({ ...form.host.fields, ...form.host.registered }).filter(
    (path) => getSources(form, path)?.length,
  );

const reported = new WeakMap<FormController, Set<string>>();

/** Says a mistake of the page once per form. */
function emitMistake(form: FormController, message: string): void {
  let seen = reported.get(form);
  if (!seen) reported.set(form, (seen = new Set()));
  if (seen.has(message)) return;
  seen.add(message);
  devWarn('war-form', message);
  form.emit('form-dependency-error', { message });
}

/** Every field that follows `source`, directly or through another. */
export function getDependents(
  form: FormController,
  source: string,
): Set<string> {
  const declaring = getDeclaring(form);
  const known = new Set(form.groups.map((group) => group.path));
  for (const path of declaring)
    for (const name of getSources(form, path)!)
      if (
        !known.has(name) &&
        getFormPathValue(form.values.current, name) === undefined
      )
        emitMistake(form, `"${path}" depends on "${name}", which is no field.`);
  const found = new Set<string>();
  const queue = [source];
  for (const from of queue)
    for (const path of declaring) {
      if (!getSources(form, path)!.includes(from)) continue;
      if (path === source)
        emitMistake(form, `The dependencies of "${source}" form a circle.`);
      else if (!found.has(path)) {
        found.add(path);
        queue.push(path);
      }
    }
  return found;
}
