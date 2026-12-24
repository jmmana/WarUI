/** What the page shows while a check is on its way. */
import type { FormController } from './form-controller.js';
import { applyDescriptionRemoval, setDescription } from './form-hints.js';

const lines = new WeakMap<Element, HTMLElement>();
let count = 0;

/** A status line beside the field, there before it has anything to say. */
function getLine(element: Element): HTMLElement {
  let line = lines.get(element);
  if (line?.isConnected) return line;
  line = element.ownerDocument.createElement('span');
  line.setAttribute('data-war-pending', '');
  line.setAttribute('role', 'status');
  (element.closest('label') ?? element).after(line);
  lines.set(element, line);
  return line;
}

const setBusy = (element: Element, isBusy: boolean): void => {
  if (isBusy) element.setAttribute('aria-busy', 'true');
  else element.removeAttribute('aria-busy');
};

/** Says what is waited for and links it to its field while it waits. */
function setPendingText(element: Element, text: string): void {
  const line = getLine(element);
  line.id ||= `war-form-pending-${++count}`;
  // Written once, so typing on does not read it again.
  if (line.textContent !== text) line.textContent = text;
  if (text) setDescription(element, line.id);
  else applyDescriptionRemoval(element, line.id);
}

/** Marks the fields that wait, and the submit buttons while any of them does. */
export function renderPending(
  form: FormController,
  paths: ReadonlySet<string>,
  text: string,
): void {
  const wrappers = new Map<Element, boolean>();
  for (const { path, elements } of form.groups) {
    const isBusy = paths.has(path);
    const wrapper = elements[0]!.closest('label, fieldset');
    if (wrapper) wrappers.set(wrapper, isBusy || !!wrappers.get(wrapper));
    if (!isBusy && !lines.has(elements[0]!)) continue;
    for (const element of elements) setBusy(element, isBusy);
    setPendingText(elements[0]!, isBusy ? text : '');
  }
  for (const [wrapper, isBusy] of wrappers) setBusy(wrapper, isBusy);
  const buttons = form.form?.querySelectorAll(
    'button:not([type]), [type="submit"]',
  );
  for (const button of buttons ?? []) setBusy(button, paths.size > 0);
}
