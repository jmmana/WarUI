/** The busy marks of a form that is sending. */
import type { WarForm } from './war-form.js';

const SUBMIT_BUTTONS =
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
  const buttons = only
    ? [only as Button]
    : [...root.querySelectorAll<Button>(SUBMIT_BUTTONS)];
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
