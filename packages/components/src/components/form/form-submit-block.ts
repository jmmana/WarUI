/** When the submit buttons are blocked, and saying why (FORM-A12-F07). */
import { setDescribedBy } from '../../base/set-described-by.js';
import { setMark } from './form-access.js';
import { setStopped } from './form-submit-gate.js';
import { getIntentButton, handleSubmitRequest } from './form-submit-payload.js';
import { SUBMIT_BUTTONS } from './form-submit-busy.js';
import type { FormController } from './form-controller.js';
import type { WarFormBlockedReason } from './form-submit-types.js';

/** The first that applies is the one said. */
const PRIORITY: readonly WarFormBlockedReason[] = [
  'pending',
  'invalid',
  'pristine',
];

const TEXTS = {
  pending: 'formBlockedPending',
  invalid: 'formBlockedInvalid',
  pristine: 'formBlockedPristine',
} as const;

const notes = new WeakMap<FormController, HTMLElement>();
const failures = new WeakMap<FormController, string>();
let count = 0;

/** Keeps the form's own words for the last send that failed, if it used any. */
export function setSendFailure(form: FormController, text?: string): void {
  if (text) failures.set(form, text);
  else failures.delete(form);
}

/** An error of the values: a send that failed is none, so it can go again. */
function hasInvalidValues(form: FormController): boolean {
  const failure = failures.get(form);
  return Object.entries(form.host.formState.errors).some(
    ([path, messages]) =>
      path !== '' || [messages].flat().some((message) => message !== failure),
  );
}

/** `submitBlockedReason`: the highest of the reasons of `submitBlockedWhen`. */
export function getBlockedReason(
  form: FormController,
): WarFormBlockedReason | undefined {
  const wanted = form.host.submitBlockedWhen;
  if (!wanted?.length) return undefined;
  const { isSubmitting, isChecking } = form.submission;
  const { isDirty } = form.host.formState;
  const holds = {
    pending: isSubmitting || isChecking,
    invalid: hasInvalidValues(form),
    pristine: !isDirty,
  };
  return PRIORITY.find((reason) => wanted.includes(reason) && holds[reason]);
}

/** A line of its own, out of sight, that the buttons are described by. */
function getNote(form: FormController): HTMLElement {
  let note = notes.get(form);
  if (!note) {
    note = form.host.ownerDocument.createElement('span');
    note.id = `war-form-blocked-${(count += 1)}`;
    note.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    notes.set(form, note);
  }
  if (!note.isConnected) form.host.append(note);
  return note;
}

/** `getSubmitButtonProps()`: the attributes of a submit button right now. */
export function getSubmitButtonProps(
  form: FormController,
): Record<string, string> {
  const reason = getBlockedReason(form);
  if (!reason) return {};
  const described = { 'aria-describedby': getNote(form).id };
  return form.host.disableMode === 'native'
    ? { disabled: '', ...described }
    : { 'aria-disabled': 'true', ...described };
}

/** Puts the policy on the submit buttons of the form. */
export function renderSubmitBlock(form: FormController): void {
  if (!form.host.submitBlockedWhen && !notes.has(form)) return;
  const reason = getBlockedReason(form);
  const note = getNote(form);
  const text = reason ? form.text(TEXTS[reason]) : '';
  if (note.textContent !== text) note.textContent = text;
  const isNative = form.host.disableMode === 'native';
  const root: ParentNode = form.form ?? form.host;
  for (const button of root.querySelectorAll(SUBMIT_BUTTONS)) {
    setMark(button, 'disabled', !!reason && isNative);
    setMark(button, 'aria-disabled', !!reason && !isNative);
    setDescribedBy(button, note.id, !!reason);
  }
}

/** Lets the browser send, as with no war-form; true when it did. */
function handleBrowserSubmit(form: FormController, intent?: string): boolean {
  const page = form.form;
  if (!page) return false;
  let isSent = false;
  const mark = () => (isSent = true);
  page.addEventListener('submit', mark, true);
  handleSubmitRequest(page, (intent && getIntentButton(page, intent)) || null);
  page.removeEventListener('submit', mark, true);
  return isSent;
}

/** What `submit()` answers with no send of its own; undefined when it sends. */
export function getEarlyAnswer(
  form: FormController,
  intent?: string,
): boolean | undefined {
  if (form.host.enhance === false) return handleBrowserSubmit(form, intent);
  return getBlockedReason(form) ? false : undefined;
}

/**
 * Stops a submit that the policy blocks; true when it did. With `enhance`
 * false the event is the browser's alone, and true too.
 */
export function isSubmitBlocked(form: FormController, event: Event): boolean {
  if (form.host.enhance === false) return true;
  if (!getBlockedReason(form)) return false;
  setStopped(event);
  form.submission.resolveWaiting(false);
  return true;
}
