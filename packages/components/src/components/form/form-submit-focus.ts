/** Where focus goes after a send, and the Retry of the summary (F16, F19). */
import type { FormController } from './form-controller.js';
import { getFocused, handleLostFocus } from './form-submit-lifecycle.js';

const FIELDS = 'input:not([type="hidden"]), select, textarea';

/**
 * `focusAfterSuccess`: `first` for the first field, or a selector, like that of
 * a success message. Unset, focus stays, and never ends on the body.
 */
export function handleSuccessFocus(form: FormController): void {
  const { host } = form;
  const wanted = host.focusAfterSuccess;
  if (!wanted) return handleLostFocus(form, getFocused(host.ownerDocument));
  // A new task: the page draws its message first.
  setTimeout(() => {
    const root = host.getRootNode() as Document;
    const target =
      wanted === 'first'
        ? form.form?.querySelector<HTMLElement>(FIELDS)
        : (root.querySelector<HTMLElement>(wanted) ??
          host.querySelector<HTMLElement>(wanted));
    if (!target) return;
    target.focus();
    if (getFocused(host.ownerDocument) === target) return;
    target.tabIndex = -1;
    target.focus();
  });
}

/** The Retry of the error summary; none unless the last send can go again. */
export function getSummaryRetry(
  form: FormController,
): { label: string; run: () => void } | undefined {
  if (!form.host.canRetry) return undefined;
  // The summary's own rule keeps the focus on the form when it leaves.
  const run = () => void form.host.retrySubmit!();
  return { label: form.text('formSubmitRetry'), run };
}
