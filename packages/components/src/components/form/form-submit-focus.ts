/** Where focus goes after a send, and the Retry of the summary (F16, F19). */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { getFirstInvalid, setFocus } from './form-focus.js';
import { getFocused, handleLostFocus } from './form-submit-lifecycle.js';

/** These take focus by themselves: their Tab order is never touched. */
const CONTROLS = 'input, select, textarea, button, a[href]';

/** The first field that can take focus, found as `errorFocus` finds one. */
function setFirstFocus(form: FormController): void {
  const paths = form.groups
    .filter((group) =>
      group.elements.some((element) => !element.matches('[type="hidden"]')),
    )
    .map((group) => group.path);
  const path = getFirstInvalid(form, paths);
  if (path !== undefined) void setFocus(form, path);
}

/** The element of a selector; one that cannot be read is warned about. */
function getSelected(
  { host }: FormController,
  selector: string,
): HTMLElement | null {
  try {
    return (
      (host.getRootNode() as Document).querySelector<HTMLElement>(selector) ??
      host.querySelector<HTMLElement>(selector)
    );
  } catch {
    devWarn('war-form', `focusAfterSuccess "${selector}" is not a selector.`);
    return null;
  }
}

/** Focuses what the page named; a message gets a `tabindex` when it needs one. */
function setSelectedFocus(form: FormController, selector: string): void {
  const target = getSelected(form, selector);
  if (!target) return;
  const field = form.groups.find((group) => group.elements.includes(target));
  if (field) return void setFocus(form, field.path);
  target.focus();
  if (target.matches(CONTROLS)) return;
  if (getFocused(form.host.ownerDocument) === target) return;
  target.tabIndex = -1;
  target.focus();
}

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
    if (wanted === 'first') setFirstFocus(form);
    else setSelectedFocus(form, wanted);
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
