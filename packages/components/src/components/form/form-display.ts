/** When a message shows, apart from what was checked. */
import type { FormController } from './form-controller.js';
import type { WarFormErrors, WarFormValidateOn } from './form-types.js';

/** With `errorDisplayMode`, fields are checked as they change. */
export function getDisplayTrigger(
  form: FormController,
): WarFormValidateOn | undefined {
  const { errorDisplayMode, revalidateMode } = form.host;
  if (!errorDisplayMode) return undefined;
  return (form.submission.submitCount && revalidateMode) || 'change';
}

/** The messages that may be seen now; the others are only held. */
export function getDisplayed(
  form: FormController,
  errors: WarFormErrors,
): WarFormErrors {
  const mode = form.host.errorDisplayMode;
  if (!mode || mode === 'immediate' || form.submission.submitCount)
    return errors;
  const { values, checks } = form;
  return Object.fromEntries(
    Object.entries(errors).filter(
      ([path]) =>
        // A message from outside was asked for by the page.
        Object.hasOwn(checks.store.external, path) ||
        (mode !== 'submitted' &&
          values.touched.has(path) &&
          (mode === 'touched' || values.isFieldDirty(path))),
    ),
  );
}

/** `immediate` shows what is wrong before anything was touched. */
export function handleDisplayStart(form: FormController): void {
  const { host, checks, groups } = form;
  if (host.errorDisplayMode !== 'immediate') return;
  if (groups.length && !checks.checked.size) void checks.run();
}

/** A field left may show its message now. */
export function handleDisplayTouch(form: FormController, path: string): void {
  if (!form.host.errorDisplayMode) return;
  if (form.checks.checked.has(path)) form.checks.paint();
  else void form.checks.run(new Set([path]), { reason: 'blur' });
}

/** The mode may change while the form is on the page. */
export function setDisplayWatch(form: FormController): void {
  const { host } = form;
  let mode = host.errorDisplayMode;
  Object.defineProperty(host, 'errorDisplayMode', {
    configurable: true,
    enumerable: true,
    get: () => mode,
    set: (next: typeof mode) => {
      mode = next;
      handleDisplayStart(form);
      form.checks.paint();
    },
  });
}
