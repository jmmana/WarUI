/** The points of a send that the page hears of, and the way to call it off. */
import type { FormController } from './form-controller.js';
import {
  emitStatus,
  getAnnouncement,
  isSpoken,
} from './form-submit-announce.js';
import { getRolledBackText } from './form-submit-optimistic.js';
import { handleIsolated } from './form-subscriptions.js';
import type { WarFormSubmitSettled, WarFormValues } from './form-types.js';

/** `onSubmitSettled` always comes last for a send that started. */
export function handleSettled(
  { host }: FormController,
  outcome: WarFormSubmitSettled,
  values: WarFormValues,
): void {
  handleIsolated(() => host.onSubmitSettled?.(outcome, values));
}

type Focused = Element | null;

/** The element with focus, through shadow roots. */
export function getFocused(document: Document | undefined): Focused {
  // A store without elements has no document.
  let focused = document?.activeElement ?? null;
  while (focused?.shadowRoot?.activeElement)
    focused = focused.shadowRoot.activeElement;
  return focused;
}

const isGone = (element: Element) =>
  !element.isConnected ||
  element.matches(':disabled') ||
  element.closest('[hidden]') !== null ||
  element.checkVisibility?.() === false;

/** Focus that was on something the abort took away goes back to the button. */
export function handleLostFocus(form: FormController, focused: Focused): void {
  const { ownerDocument } = form.host;
  if (!focused || focused === ownerDocument.body) return;
  setTimeout(() => {
    const now = getFocused(ownerDocument);
    const isLost = now === focused || now === ownerDocument.body || !now;
    if (!isLost || !isGone(focused)) return;
    const { submitter } = form.submission.attempt;
    const button = submitter?.isConnected
      ? submitter
      : form.form?.querySelector<HTMLElement>(
          'button:not([type="button"], [type="reset"]), [type="submit"]',
        );
    button?.focus();
  });
}

/** Says that a send was called off, to the reader and to the page. */
export function handleAborted(
  form: FormController,
  values: WarFormValues,
  focused: Focused,
): void {
  // A form that left the page has nothing to say and no focus to keep.
  if (form.host.isConnected) {
    const undone = getRolledBackText(form.submission);
    if (isSpoken(form)) {
      const text = getAnnouncement(form, 'cancelled');
      emitStatus(form, undone ? `${text} ${undone}` : text);
    }
    handleLostFocus(form, focused);
  }
  handleIsolated(() => form.host.onSubmitAbort?.(values));
  handleSettled(form, { status: 'aborted' }, values);
}

/** `abortSubmit()` of the element: with nothing running it does nothing. */
export function handleAbortSubmit(form: FormController): void {
  const focused = getFocused(form.host.ownerDocument);
  const values = form.submission.handleAbortRunning();
  if (values) handleAborted(form, values, focused);
}
