/**
 * Form actions (`type="submit"` or `"reset"`, `form`, `name`, `value`,
 * `formaction`, `formmethod`, `formenctype`, `formtarget`, `formnovalidate`).
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { handleButtonSubmit } from '../../../base/handle-button-submit.js';
import { getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** The form owner found through the `form` attribute or the closest form. */
export function getForm(host: WarButton): HTMLFormElement | null {
  const id = host.getAttribute('form');
  const owner = id ? host.ownerDocument.getElementById(id) : host.closest('form');
  return owner instanceof HTMLFormElement ? owner : null;
}

/** Resets the form, or submits it through a temporary native submitter. */
export function handleFormAction(host: WarButton): void {
  const form = host.form;
  if (!form) return;
  if (host.type === 'reset') form.reset();
  if (host.type !== 'submit') return;
  const runtime = getButtonRuntime(host);
  runtime.submitting = true;
  try {
    handleButtonSubmit(form, host);
  } finally {
    runtime.submitting = false;
  }
}

const WATCHED = new WeakMap<
  WarButton,
  Map<string, { form?: HTMLFormElement; stop?: () => void }>
>();

/** Listens to the `submit` and `reset` of the form a submit button belongs to. */
export function syncFormListeners(
  host: WarButton,
  key: string,
  listeners: { submit: () => void; reset: () => void },
): void {
  const form =
    host.isConnected && host.type === 'submit' ? (host.form ?? undefined) : undefined;
  let watched = WATCHED.get(host);
  if (!watched) WATCHED.set(host, (watched = new Map<string, { form?: HTMLFormElement; stop?: () => void }>()));
  const entry = watched.get(key) ?? {};
  if (entry.form === form) return;
  entry.stop?.();
  form?.addEventListener('submit', listeners.submit);
  form?.addEventListener('reset', listeners.reset);
  entry.form = form;
  entry.stop = () => {
    form?.removeEventListener('submit', listeners.submit);
    form?.removeEventListener('reset', listeners.reset);
  };
  watched.set(key, entry);
}

/** Loads the activation feature that submits. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
