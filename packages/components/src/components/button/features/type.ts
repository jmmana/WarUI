/**
 * Form actions (`type="submit"` or `"reset"`, `form`, `name`, `value`,
 * `formaction`, `formmethod`, `formenctype`, `formtarget`, `formnovalidate`).
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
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
  const submitter = host.ownerDocument.createElement('button');
  submitter.hidden = true;
  submitter.type = 'submit';
  submitter.name = host.name;
  submitter.value = host.value;
  for (const [name, value] of [
    ['formaction', host.formAction],
    ['formmethod', host.formMethod],
    ['formenctype', host.formEnctype],
    ['formtarget', host.formTarget],
  ] as const)
    if (value) submitter.setAttribute(name, value);
  submitter.formNoValidate = host.formNoValidate;
  // Which button stands behind it, for a form that asks who submitted.
  Object.assign(submitter, { warSource: host });
  form.append(submitter);
  const runtime = getButtonRuntime(host);
  runtime.submitting = true;
  try {
    form.requestSubmit(submitter);
  } finally {
    runtime.submitting = false;
    submitter.remove();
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
