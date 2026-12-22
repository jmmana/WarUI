/** Turns the browser's own validation bubbles off while war-form checks, and back on. */
const taken = new WeakMap<HTMLElement, Map<HTMLFormElement, boolean>>();

/** Sets `novalidate`, remembering what the page had. */
export function setNoValidate(host: HTMLElement, form: HTMLFormElement): void {
  let forms = taken.get(host);
  if (!forms) taken.set(host, (forms = new Map<HTMLFormElement, boolean>()));
  if (!forms.has(form)) forms.set(form, form.noValidate);
  form.noValidate = true;
}

/** Gives back the validation the page had. */
export function applyPageValidation(host: HTMLElement): void {
  for (const [form, wasOff] of taken.get(host) ?? []) form.noValidate = wasOff;
  taken.delete(host);
}
