/** The busy marks of a form that is sending. */
import type { FormSubmission } from './form-submit.js';
import type { WarForm } from './war-form.js';

export const SUBMIT_BUTTONS =
  'button:not([type]), button[type="submit"], input[type="submit"], input[type="image"], war-button[type="submit"]';

type Button = HTMLElement & { loading?: boolean };

/** Marks the form and its buttons busy; answers what takes the marks away. */
export function renderBusy(
  host: WarForm,
  form: HTMLFormElement | null,
  submitter?: HTMLElement | null,
): () => void {
  const root: ParentNode = form ?? host;
  const only = host.pendingOnSubmitterOnly && submitter;
  const all = only
    ? [only as Button]
    : [...root.querySelectorAll<Button>(SUBMIT_BUTTONS)];
  // A loading war button takes no clicks, and here more of them count.
  const isClosed = (host.duplicateSubmitStrategy ?? 'ignore') === 'ignore';
  const buttons = all.filter(
    (button) => isClosed || button.localName !== 'war-button',
  );
  const undo = buttons.map(setBusyMark);
  form?.setAttribute('aria-busy', 'true');
  return () => {
    for (const restore of undo) restore();
    form?.removeAttribute('aria-busy');
  };
}

function setBusyMark(button: Button): () => void {
  if (button.localName === 'war-button') {
    const wasLoading = button.loading;
    button.loading = true;
    return () => (button.loading = wasLoading ?? false);
  }
  const previous = button.getAttribute('aria-disabled');
  button.setAttribute('aria-disabled', 'true');
  return () => {
    if (previous === null) button.removeAttribute('aria-disabled');
    else button.setAttribute('aria-disabled', previous);
  };
}

/** Leaves the browser to send the form, and blocks a second click meanwhile. */
export function handleNativeSend(
  submission: FormSubmission,
  event: SubmitEvent | null,
  form: HTMLFormElement | null,
): void {
  submission.resolveWaiting(true);
  if (!event || !form) return;
  setTimeout(() => {
    // A page listener may have taken over, or the answer may open elsewhere.
    if (event.defaultPrevented || form.target || form.method === 'dialog')
      return;
    submission.setBusy(true, form, submission.attempt.submitter);
    submission.form.host.ownerDocument.defaultView?.addEventListener(
      'pageshow',
      () => submission.setBusy(false, form),
      { once: true },
    );
  });
}
