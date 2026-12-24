/** What the page shows while a check is on its way. */
import type { FormController } from './form-controller.js';

const lines = new WeakMap<Element, HTMLElement>();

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

/** Marks the fields that wait, and the submit buttons while any of them does. */
export function renderPending(
  form: FormController,
  paths: ReadonlySet<string>,
  text: string,
): void {
  for (const { path, elements } of form.groups) {
    const isBusy = paths.has(path);
    if (!isBusy && !lines.has(elements[0]!)) continue;
    for (const element of elements) setBusy(element, isBusy);
    getLine(elements[0]!).textContent = isBusy ? text : '';
  }
  const buttons = form.form?.querySelectorAll(
    'button:not([type]), [type="submit"]',
  );
  for (const button of buttons ?? []) setBusy(button, paths.size > 0);
}
