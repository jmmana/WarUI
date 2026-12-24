/** The message of a group: after its legend, and linked to its fieldset. */
import { GROUP, getFieldset, getMembers } from './form-field-groups.js';
import type { FormController } from './form-controller.js';
import { applyDescriptionRemoval, setDescription } from './form-hints.js';
import type { WarFormErrors } from './form-types.js';

const lines = new WeakMap<Element, HTMLElement>();
const marked = new WeakMap<Element, Element[]>();
/** The paths whose list or row element shows a message. */
const written = new WeakMap<FormController, Set<string>>();
let count = 0;

/** The element of the page that holds the rows of a list. */
export const getListElement = (
  form: FormController,
  path: string,
): HTMLElement | null =>
  form.host.querySelector(`[data-war-array="${CSS.escape(path)}"]`);

/** The words of the legend of a group, or its name. */
export function getGroupLabel(form: FormController, name: string): string {
  const legend = getFieldset(form, name)?.querySelector('legend');
  return legend?.textContent?.trim() || name;
}

function closeGroupError(fieldset: Element): void {
  const line = lines.get(fieldset);
  if (line) applyDescriptionRemoval(fieldset, line.id);
  line?.remove();
  lines.delete(fieldset);
  for (const element of marked.get(fieldset) ?? [])
    element.removeAttribute('aria-invalid');
  marked.delete(fieldset);
}

/** The list and row elements a message may show at, or has to leave. */
function getListTargets(form: FormController, errors: WarFormErrors) {
  const paths = new Set([
    ...Object.keys(form.host.fields ?? {}),
    ...Object.keys(errors).filter((path) => path && !path.startsWith(GROUP)),
    ...(written.get(form) ?? []),
  ]);
  written.set(form, new Set(Object.keys(errors)));
  return [...paths].map(
    (path) => [path, getListElement(form, path), undefined] as const,
  );
}

/** Draws the message of each group and takes off the fixed ones. */
export function renderGroupErrors(
  form: FormController,
  errors: WarFormErrors,
): void {
  const groups = Object.entries(form.host.groups ?? {}).map(
    ([name, options]) =>
      [
        GROUP + name,
        getFieldset(form, name),
        options.markMembers ? getMembers(form, name) : undefined,
      ] as const,
  );
  const lists = getListTargets(form, errors);
  for (const [key, fieldset, names] of [...groups, ...lists]) {
    if (!fieldset) continue;
    const message = errors[key]?.join(' ');
    if (message === undefined) {
      closeGroupError(fieldset);
      continue;
    }
    let line = lines.get(fieldset);
    if (!line?.isConnected) {
      line = fieldset.ownerDocument.createElement('span');
      line.setAttribute('data-war-error', '');
      line.id = `war-form-group-error-${++count}`;
      const legend = fieldset.querySelector(':scope > legend');
      if (legend) legend.after(line);
      else fieldset.prepend(line);
      lines.set(fieldset, line);
      setDescription(fieldset, line.id);
    }
    if (line.textContent !== message) line.textContent = message;
    if (!names) continue;
    const members = new Set(names);
    // A field with its own message is marked already.
    const elements = form.groups
      .filter((g) => members.has(g.path) && !Object.hasOwn(errors, g.path))
      .flatMap((group) => group.elements);
    for (const element of elements)
      element.setAttribute('aria-invalid', 'true');
    marked.set(fieldset, elements);
  }
}

/** The errors as shown: a group with `errorTarget` speaks at that field. */
export function getTargeted(
  form: FormController,
  errors: WarFormErrors,
): WarFormErrors {
  const made = { ...errors };
  for (const [name, { errorTarget }] of Object.entries(
    form.host.groups ?? {},
  )) {
    const own = made[GROUP + name];
    if (!errorTarget || !own) continue;
    if (!form.groups.some((group) => group.path === errorTarget)) continue;
    made[errorTarget] = [...new Set([...(made[errorTarget] ?? []), ...own])];
    delete made[GROUP + name];
  }
  return made;
}
