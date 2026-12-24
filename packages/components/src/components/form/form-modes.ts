/**
 * `validationMode`: when a field is checked and when its messages show.
 *
 * | mode          | checked                        | shown              |
 * | ------------- | ------------------------------ | ------------------ |
 * | eager         | on change                      | at once            |
 * | lazy          | on blur                        | at once            |
 * | onTouched     | on blur, then on change        | at once            |
 * | afterSubmit   | on change                      | from the 1st submit |
 * | lazyThenEager | on blur; on change once wrong  | at once            |
 */
import { setDisplayWatch } from './form-display.js';
import type { FormController } from './form-controller.js';
import type { WarFormValidateOn } from './form-types.js';

/** What the mode of the form says of a field; undefined without a mode. */
export function getModeTrigger(
  form: FormController,
  path: string,
): WarFormValidateOn | undefined {
  const mode = form.host.validationMode;
  if (!mode) return undefined;
  if (mode === 'eager' || mode === 'afterSubmit') return 'change';
  if (mode === 'lazy') return 'blur';
  const isEager =
    mode === 'onTouched'
      ? form.values.touched.has(path)
      : form.checks.wrong.has(path);
  return isEager ? 'change' : 'blur';
}

/** False while the mode keeps the messages back. */
export const isShown = (form: FormController): boolean =>
  form.host.validationMode !== 'afterSubmit' ||
  form.submission.submitCount > 0 ||
  form.checks.isRevealed ||
  form.submission.isChecking;

/** Validity is computed from the start, though nothing shows. */
export function applyMode(form: FormController): void {
  if (form.host.validationMode === 'afterSubmit' && !isShown(form))
    queueMicrotask(() => void form.checks.run());
}

/** Makes a later change of `validationMode` take effect at once. */
export function setModeWatch(form: FormController): void {
  const { host } = form;
  let mode = host.validationMode;
  Object.defineProperty(host, 'validationMode', {
    configurable: true,
    enumerable: true,
    get: () => mode,
    set: (next: typeof mode) => {
      mode = next;
      applyMode(form);
      form.checks.refresh();
    },
  });
  setDisplayWatch(form);
}
