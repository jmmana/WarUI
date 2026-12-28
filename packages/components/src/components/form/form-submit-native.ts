/** The browser's own post: nested names and progressive enhancement (F22, F23). */
import {
  applyPageValidation,
  setNoValidate,
} from './form-native-validation.js';
import type { FormController } from './form-controller.js';

/** `items[0].price` as `items[0][price]`, `address.city` as `address[city]`. */
export function formatBracketName(name: string): string {
  const [head = '', ...rest] = name.replace(/\[([^\]]*)\]/g, '.$1').split('.');
  return head + rest.map((part) => `[${part}]`).join('');
}

/** Renames what the browser is about to post. */
function handleFormData(form: FormController, event: Event): void {
  if (form.host.nameSerialization !== 'bracket') return;
  if (event.target !== form.form) return;
  const { formData } = event as FormDataEvent;
  const entries = [...formData.entries()];
  for (const [name] of entries) formData.delete(name);
  for (const [name, value] of entries)
    formData.append(formatBracketName(name), value);
}

const bound = new WeakSet<FormController>();

/**
 * Marks the element as enhanced, or with `enhance = false` leaves the page's
 * form to the browser, its validation included.
 */
export function renderEnhanced(form: FormController): void {
  const { host } = form;
  if (!bound.has(form)) {
    bound.add(form);
    host.addEventListener('formdata', (event) => handleFormData(form, event));
  }
  const isOn = host.enhance !== false;
  host.toggleAttribute('data-warform-enhanced', isOn);
  if (!isOn) applyPageValidation(host);
  else if (host.isConnected && form.form) setNoValidate(host, form.form);
}
