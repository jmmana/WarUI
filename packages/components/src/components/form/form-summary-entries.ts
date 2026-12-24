/** The lines of the error summary: their words, order and where they lead. */
import { isRuledList, parseRowPath } from './form-array-rules.js';
import { GROUP, getFieldset, getMembers } from './form-field-groups.js';
import { getGroupLabel, getListElement } from './form-group-view.js';
import type { FormController } from './form-controller.js';
import { setFocus } from './form-focus.js';
import { handleReveal } from './form-sections.js';
import { getFieldLabel } from './form-label.js';
import type { FormFieldGroup } from './form-fields.js';
import { getSummaryOptions, type SummaryEntry } from './form-summary.js';
import type { WarFormErrors } from './form-types.js';

/** The row a path is in, as `Item 3`. */
function getRowLabel(form: FormController, path: string): string | undefined {
  const row = parseRowPath(path);
  if (!row) return;
  if (!isRuledList(form, row.list) && !getListElement(form, row.list)) return;
  const item =
    form.values.getRule(row.list)?.itemLabel ?? form.text('formRowName');
  return `${item} ${row.index + 1}`;
}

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
      focus: createLink(form, path, member ?? fieldset),
    };
  }
  const group = form.groups.find((g) => g.path === path);
  // A message of the whole form leads nowhere: it is text.
  if (!path) return { path, message };
  const list = !group && getListElement(form, path);
  const row = getRowLabel(form, path);
  if (list)
    return {
      path,
      message,
      label: list.querySelector('legend')?.textContent?.trim() || row || path,
      id: list.id,
      focus: createLink(form, path, list),
    };
  if (!group) return { path, message: `${path}: ${message}` };
  return {
    path,
    message,
    // A message of a row may say its row already.
    label:
      row && !message.startsWith(row)
        ? `${row}, ${getFieldLabel(group)}`
        : getFieldLabel(group),
    id: group.elements[0]!.id,
    focus: createLink(form, path, group),
  };
}

/** With `updateHash`; a replaced entry wakes no router. */
function setHash(form: FormController, id: string): void {
  const view = form.host.ownerDocument.defaultView;
  if (!id || !getSummaryOptions(form.host.errorSummary).updateHash) return;
  view?.history.replaceState(view.history.state, '', `#${id}`);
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
    setHash(form, element.id);
    if (!(target instanceof HTMLElement))
      return void setFocus(form, target.path);
    const focus = () => {
      if (!element.hasAttribute('tabindex'))
        element.setAttribute('tabindex', '-1');
      element.focus();
    };
    const opening = handleReveal(form, element);
    if (opening) void opening.then(focus);
    else focus();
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

/** The errors the summary lists: none before a submit with `showOn`. */
export function getListed(
  form: FormController,
  errors: WarFormErrors,
): { list: SummaryEntry[] } {
  const { showOn, perField } = getSummaryOptions(form.host.errorSummary);
  if (showOn === 'submit' && !form.submission.submitCount) return { list: [] };
  const list = getEntries(form, errors);
  if (perField !== 'first') return { list };
  return {
    list: list.filter(
      (entry, at) => list.findIndex((one) => one.path === entry.path) === at,
    ),
  };
}
