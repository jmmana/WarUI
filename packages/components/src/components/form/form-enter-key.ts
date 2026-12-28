/** What Enter does in a field, by `enterKeySubmit` (FORM-A12-F09). */
import type { FormController } from './form-controller.js';

const BUTTONS =
  'button, a[href], summary, input[type="submit"], input[type="button"], input[type="reset"], input[type="image"], war-button, war-icon-button';

/** True when Enter belongs to the control: a button, or a list that is open. */
function isExempt(form: FormController, path: Element[]): boolean {
  const [target] = path;
  if (!target) return true;
  if (form.host.isEnterSubmitExempt?.(target as HTMLElement)) return true;
  return path.some(
    (node) =>
      node.matches(BUTTONS) || node.getAttribute('aria-expanded') === 'true',
  );
}

const isMultiline = (target: Element | undefined): boolean =>
  !!target &&
  (target.localName === 'textarea' ||
    (target as HTMLElement).isContentEditable === true);

/** The fields a person can reach, in the order of the page. */
function getReachable(form: FormController): HTMLElement[] {
  return form.groups
    .flatMap((group) => group.elements as HTMLElement[])
    .filter((element) => !element.matches(':disabled, [type="hidden"]'));
}

/** The field `lastField` sends from: Enter in a textarea only adds a line. */
export function getLastField(form: FormController): HTMLElement | undefined {
  return getReachable(form)
    .reverse()
    .find((field) => !field.localName.endsWith('textarea'));
}

/** Moves to the field after the one that has the key. */
function setNextFocus(fields: HTMLElement[], path: Element[]): void {
  const at = fields.findIndex((field) => path.includes(field));
  if (at >= 0) fields[at + 1]?.focus();
}

function handleSend(form: FormController): void {
  if (form.form) form.form.requestSubmit();
  else void form.submission.submit();
}

/** Stops, moves on or sends, as the policy says. */
export function handleEnterKey(
  form: FormController,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Enter') return;
  const { enterKeySubmit: policy = 'native', enterAdvancesFocus } = form.host;
  // Part of the typing of an input method: it never sends.
  // Safari sends it after `compositionend`, with only the key code to tell.
  if (event.isComposing || event.keyCode === 229) return event.preventDefault();
  if (event.defaultPrevented) return;
  const nodes = event
    .composedPath()
    .filter((node): node is Element => node instanceof Element);
  // Only what is inside: an open panel around the form says nothing of it.
  const host = nodes.indexOf(form.host);
  const path = host < 0 ? nodes : nodes.slice(0, host);
  if (isExempt(form, path)) return;
  if (policy === 'modifier' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    return handleSend(form);
  }
  if (isMultiline(path[0])) return;
  const fields = getReachable(form);
  const isLast = path.includes(fields.at(-1)!);
  if (policy === 'native' && (!enterAdvancesFocus || isLast)) return;
  event.preventDefault();
  if (policy === 'lastField' && path.includes(getLastField(form)!))
    return handleSend(form);
  if (enterAdvancesFocus) setNextFocus(fields, path);
}
