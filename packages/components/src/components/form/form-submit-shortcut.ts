/** A key combination that sends the form, `submitShortcut` (FORM-A12-F24). */
import {
  getEventShortcut,
  parseShortcutId,
} from '../../controllers/keyboard-shortcut.js';
import {
  ariaKeyShortcuts,
  isApplePlatform,
  resolvePlatform,
} from '../../controllers/platform.js';
import { setMark } from './form-access.js';
import { SUBMIT_BUTTONS } from './form-submit-busy.js';
import type { FormController } from './form-controller.js';

const listeners = new WeakMap<
  FormController,
  { isGlobal: boolean; stop: () => void }
>();

function getPlatform(form: FormController) {
  return resolvePlatform('auto', form.host.ownerDocument.defaultView);
}

function handleKey(form: FormController, event: KeyboardEvent): void {
  const { submitShortcut } = form.host;
  if (!submitShortcut || event.defaultPrevented || event.repeat) return;
  if (event.isComposing || event.keyCode === 229) return;
  const apple = isApplePlatform(getPlatform(form));
  if (getEventShortcut(event) !== parseShortcutId(submitShortcut, apple))
    return;
  // Also keeps the browser's own dialog for this combination closed.
  event.preventDefault();
  if (form.form) form.form.requestSubmit();
  else void form.submission.submit();
}

/** Tells the submit buttons of the combination, or takes that back. */
function renderMarks(form: FormController): void {
  const { submitShortcut } = form.host;
  const root: ParentNode = form.form ?? form.host;
  const keys =
    submitShortcut && ariaKeyShortcuts(submitShortcut, getPlatform(form));
  const name = 'aria-keyshortcuts';
  for (const button of root.querySelectorAll(SUBMIT_BUTTONS)) {
    setMark(button, name, false);
    // What the page wrote itself stays.
    if (!keys || button.hasAttribute(name)) continue;
    setMark(button, name, true);
    button.setAttribute(name, keys);
  }
}

function handleUnbind(form: FormController): void {
  listeners.get(form)?.stop();
  listeners.delete(form);
}

/**
 * Listens on the form, or on the page with `submitShortcutScope` `global`, and
 * marks the submit buttons. Called again after each change of the form.
 */
export function renderSubmitShortcut(form: FormController): void {
  const { submitShortcut, submitShortcutScope, isConnected } = form.host;
  const bound = listeners.get(form);
  if (!submitShortcut && !bound) return;
  renderMarks(form);
  const isGlobal = submitShortcutScope === 'global';
  if (submitShortcut && isConnected && bound?.isGlobal === isGlobal) return;
  handleUnbind(form);
  if (!submitShortcut || !isConnected) return;
  const target = isGlobal ? form.host.ownerDocument : form.host;
  const listener = (event: Event) => {
    // A form that left the page hears no more of it.
    if (!form.host.isConnected) return handleUnbind(form);
    handleKey(form, event as KeyboardEvent);
  };
  target.addEventListener('keydown', listener);
  const stop = () => target.removeEventListener('keydown', listener);
  listeners.set(form, { isGlobal, stop });
}
