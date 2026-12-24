/** What a submit sends: every value, or only what changed, and who asked. */
import { getSubmitValues } from './form-access.js';
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { getFormPathValue, setFormPathValue } from './form-path.js';
import type { WarFormValues } from './form-types.js';

const isBranch = (value: unknown): value is Record<string, unknown> =>
  Object.prototype.toString.call(value) === '[object Object]';

const isField = (form: FormController, path: string) =>
  form.values.defaults.has(path) || form.values.getRule(path) !== undefined;

/** The parts of `current` that differ from the start, in the same shape. */
function getChanged(
  form: FormController,
  current: Record<string, unknown>,
  prefix: string,
): WarFormValues {
  const changed: WarFormValues = {};
  for (const [key, value] of Object.entries(current)) {
    const path = prefix + key.replace(/[.[\]\\]/g, '\\$&');
    // An object that one field holds is one value; another is a branch.
    if (isBranch(value) && !isField(form, path)) {
      const part = getChanged(form, value, `${path}.`);
      if (Object.keys(part).length) changed[key] = part;
      continue;
    }
    // The comparisons of the dirty flag, with `isEqual` of a field. A list is
    // sent whole: an index alone says nothing about removed rows.
    const start = getFormPathValue(form.values.initial, path);
    if (!form.values.isSame(value, start, path)) changed[key] = value;
  }
  return changed;
}

/** The values to send, as `submitMode` says. */
export function getPayload(
  form: FormController,
  values: WarFormValues = getSubmitValues(form),
): WarFormValues {
  const { host } = form;
  if (host.submitMode !== 'dirty') return values;
  const payload = getChanged(form, values, '');
  for (const path of host.alwaysInclude ?? []) {
    const value = getFormPathValue(values, path);
    if (value !== undefined)
      setFormPathValue(payload, path, createFormCopy(value));
  }
  return payload;
}

/** True when nothing changed and such a submit is not to be sent. */
export const isSkipped = (form: FormController, payload: WarFormValues) =>
  form.host.submitMode === 'dirty' &&
  form.host.emptyDirtySubmit === 'skip' &&
  Object.keys(payload).length === 0;

/** What the button that submitted means; `asked` is from `submit(intent)`. */
function getIntent(
  submitter: HTMLElement | null,
  asked?: string,
): string | undefined {
  const own = submitter?.getAttribute('data-intent');
  if (own) return own;
  if (submitter?.getAttribute('name') === 'intent')
    return submitter.getAttribute('value') ?? asked;
  return asked;
}

/** What `submit(intent)` asks for, or a held click on a war button. */
export interface AskedSubmit {
  intent?: string;
  button?: HTMLElement;
}

/** Who one attempt is by, and what it means. */
export interface SubmitAttempt {
  submitter: HTMLElement | null;
  intent: string | undefined;
}

/** The war button behind the native one it submits through, else the button. */
export const getButtonBehind = (button: HTMLElement | null) =>
  (button as { warSource?: HTMLElement } | null)?.warSource ?? button;

/** Who this attempt is by: the button, or what `submit(intent)` asked for. */
export function getAttempt(
  submitter: HTMLElement | null,
  asked?: AskedSubmit,
): SubmitAttempt {
  // A button asked for is raised without one, so it comes first.
  const source = asked?.button ?? getButtonBehind(submitter);
  return { submitter: source, intent: getIntent(source, asked?.intent) };
}

/** The submit button of the form that stands for `intent`. */
export function getIntentButton(
  form: HTMLFormElement,
  intent: string,
): HTMLElement | undefined {
  const buttons = [
    ...form.elements,
    ...form.querySelectorAll('war-button, war-icon-button'),
  ] as (HTMLElement & { type?: string })[];
  return buttons.find(
    (button) => button.type === 'submit' && getIntent(button) === intent,
  );
}

/** True for a button `requestSubmit()` takes; a war button is not one. */
export const isNativeButton = (button: HTMLElement) =>
  button.localName === 'button' || button.localName === 'input';
