/** The lines of the error summary: their words, order and where they lead. */
import { GROUP, getFieldset, getMembers } from './form-field-groups.js';
import { getGroupLabel, getListElement } from './form-group-view.js';
import type { FormController } from './form-controller.js';
import { focusField } from './form-error-view.js';
import { getFieldLabel } from './form-label.js';
import type { FormFieldGroup } from './form-fields.js';
import type { SummaryEntry } from './form-summary.js';
import type { WarFormErrors } from './form-types.js';

function getEntry(
  form: FormController,
  path: string,
  message: string,
): SummaryEntry {
  if (path.startsWith(GROUP)) {
    const name = path.slice(GROUP.length);
    const first = getMembers(form, name)[0];
    const member = form.groups.find((g) => g.path === first);
    const fieldset = getFieldset(form, name);
    return {
      path,
      message,
      label: getGroupLabel(form, name),
      id: fieldset?.id || (member?.elements[0]?.id ?? ''),
      focus: createLink(form, path, fieldset),
    };
  }
  const group = form.groups.find((g) => g.path === path);
  // The form's own messages lead to the form.
  if (!path) {
    const target = form.form ?? form.host;
    return {
      path,
      message,
      id: target.id,
      focus: createLink(form, path, target),
    };
  }
  const list = !group && getListElement(form, path);
  if (list)
    return {
      path,
      message,
      label: list.querySelector('legend')?.textContent?.trim() || path,
      id: list.id,
      focus: createLink(form, path, list),
    };
  if (!group) return { path, message: `${path}: ${message}` };
  return {
    path,
    message,
    label: getFieldLabel(group),
    id: group.elements[0]!.id,
    focus: createLink(form, path, group),
  };
}

/** Where a link leads; the page hears first, to show a hidden tab or panel. */
function createLink(
  form: FormController,
  path: string,
  target: FormFieldGroup | HTMLElement | null | undefined,
): () => void {
  return () => {
    form.emit('form-summary-link', { path });
    if (!target) return;
    const element =
      target instanceof HTMLElement
        ? target
        : (target.elements[0] as HTMLElement);
    for (
      let panel = element.closest('details:not([open])');
      panel;
      panel = panel.parentElement?.closest('details:not([open])') ?? null
    )
      panel.setAttribute('open', '');
    if (!(target instanceof HTMLElement)) return focusField(target);
    if (!element.hasAttribute('tabindex'))
      element.setAttribute('tabindex', '-1');
    element.focus();
  };
}

/** Messages in the order of the fields, with the form's own first. */
export function getEntries(
  form: FormController,
  errors: WarFormErrors,
): SummaryEntry[] {
  // The order of the page, whatever order the fields came in.
  const places = [...form.groups].sort((a, b) =>
    a.elements[0]!.compareDocumentPosition(b.elements[0]!) &
    Node.DOCUMENT_POSITION_FOLLOWING
      ? -1
      : 1,
  );
  const order = ['', ...places.map((group) => group.path)];
  const rank = (path: string) => order.indexOf(path) + 1 || order.length + 1;
  return Object.keys(errors)
    .sort((a, b) => rank(a) - rank(b))
    .flatMap((path) =>
      errors[path]!.map((message) => getEntry(form, path, message)),
    );
}
