/** The message of a group: after its legend, and linked to its fieldset. */
import { GROUP, getFieldset, getMembers } from './form-field-groups.js';
import type { FormController } from './form-controller.js';
import { applyDescriptionRemoval, setDescription } from './form-hints.js';
import type { WarFormErrors } from './form-types.js';

const lines = new WeakMap<Element, HTMLElement>();
const marked = new WeakMap<Element, Element[]>();
let count = 0;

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

/** Draws the message of each group and takes off the fixed ones. */
export function renderGroupErrors(
  form: FormController,
  errors: WarFormErrors,
): void {
  for (const [name, options] of Object.entries(form.host.groups ?? {})) {
    const fieldset = getFieldset(form, name);
    if (!fieldset) continue;
    const message = errors[GROUP + name]?.join(' ');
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
    if (!options.markMembers) continue;
    const members = new Set(getMembers(form, name));
    // A field with its own message is marked already.
    const elements = form.groups
      .filter((g) => members.has(g.path) && !Object.hasOwn(errors, g.path))
      .flatMap((group) => group.elements);
    for (const element of elements)
      element.setAttribute('aria-invalid', 'true');
    marked.set(fieldset, elements);
  }
}
