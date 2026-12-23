import type { MultiSelectIssue, MultiSelectServerErrors } from './ms-validation.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectSafeCall } from './ms-safety.js';
import { getLocalText, msInterpolate } from './ms-i18n.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as FormsModule_ from './features/forms.js';
import { multiSelectErrorsVisible, multiSelectRunValidators, multiSelectServerIssues, getSafeValidator } from './ms-validation.js';
import { syncForm } from './multi-select-form.js';
import { handleStateChange, setOpen } from './multi-select-open-state.js';
import { siblingValues } from './multi-select-selection.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';

type FormsModule = typeof FormsModule_;

/** Computes errors for WarMultiSelect. */
export function getErrors(host: MultiSelectHost): MultiSelectIssue[] {
  const values = host.model.values;
  const out: MultiSelectIssue[] = [];
  const msg = (key: string, n?: number) =>
    getErrorText(host, key, n === undefined ? {} : { n });
  if (host.required && values.length === 0)
    out.push({ key: 'required', message: msg('required') });
  if (
    host.minSelected !== undefined &&
    values.length > 0 &&
    values.length < host.minSelected
  )
    out.push({ key: 'min', message: msg('min', host.minSelected) });
  if (host.maxSelected !== undefined && values.length > host.maxSelected)
    out.push({ key: 'max', message: msg('max', host.maxSelected) });
  if (!host.allowOrphans && values.some((v) => getItemOfValue(host, v) === undefined))
    out.push({ key: 'orphan', message: msg('orphan') });
  if (host.customMessage)
    out.push({ key: 'custom', message: host.customMessage });
  out.push(
    ...multiSelectRunValidators(host.validators.map(getSafeValidator), values, getValidationContext(host, values)),
  );
  // Issues of `schemaAdapter`, run by the lazy forms feature.
  out.push(...(featureModule<FormsModule>(host, 'forms')?.getSchemaIssues(host, values) ?? []));
  // The async answers only count once the other rules pass.
  if (out.length === 0) out.push(...host.asyncIssues);
  out.push(...host.serverIssues);
  return out.map((issue) =>
    issue.message ? issue : { ...issue, message: getErrorText(host, issue.key) },
  );
}

/** The text of an error key: the developer's own, else the built-in one. */
export function getErrorText(
  host: MultiSelectHost,
  key: string,
  params: Record<string, string | number> = {},
): string {
  const own = host.errorMessages?.[key];
  return own === undefined
    ? getLocalText(host, `error.${key}`, params)
    : msInterpolate(own, params, host.locale || 'en');
}

const itemLookups = new WeakMap<object, Map<unknown, unknown>>();

/** The option object behind a value; undefined when no option holds it. */
export function getItemOfValue(host: MultiSelectHost, value: unknown): unknown {
  const options = host.optionModel.options;
  let lookup = itemLookups.get(options);
  if (!lookup) {
    lookup = new Map(options.map((o) => [host.optionModel.committedOf(o), o.item]));
    itemLookups.set(options, lookup);
  }
  if (lookup.has(value)) return lookup.get(value);
  const isEqual = host.isOptionEqual ?? host.valueEquals;
  return isEqual
    ? options.find((o) => isEqual(host.optionModel.committedOf(o), value))?.item
    : undefined;
}

/** What validators receive besides the values. */
export function getValidationContext(host: MultiSelectHost, values: readonly unknown[]) {
  const siblings = siblingValues(host);
  return {
    options: values,
    get items() {
      return values.map((v) => getItemOfValue(host, v));
    },
    siblings,
    /** A read-only snapshot of the other form values. */
    form: Object.freeze({ ...siblings }),
  };
}

/** Executes revalidate for WarMultiSelect. */
export function applyRevalidate(host: MultiSelectHost): void {
  syncForm(host);
  handleStateChange(host);
}

/** Executes setErrors for WarMultiSelect. */
export function setErrors(host: MultiSelectHost, errors: MultiSelectServerErrors | null | undefined): void {
  host.serverIssues = multiSelectServerIssues(errors);
  host.shownError = host.serverIssues.length > 0;
  host.submitted = host.submitted || host.serverIssues.length > 0;
  if (host.serverIssues.length > 0) handleServerErrors(host);
  syncForm(host);
  host.requestUpdate();
}

/** Loads the chip marks and arranges the clearing that `submit` asks for. */
function handleServerErrors(host: MultiSelectHost): void {
  // A failed download is only a warning: the error text shows without the chip marks.
  void loadFeature(host, 'errors').then(() => host.requestUpdate());
  if (host.serverErrorClearOn !== 'submit') return;
  host.form?.addEventListener('formdata', () => host.clearErrors(), { once: true });
}

/** Sets or, with an empty text, clears the developer's own validity message. */
export function setCustomMessage(host: MultiSelectHost, message: string): void {
  host.customMessage = message;
  syncForm(host);
  handleStateChange(host);
}

/** Executes clearErrors for WarMultiSelect. */
export function clearErrors(host: MultiSelectHost): void {
  host.setErrors(null);
}

/** Computes validity for WarMultiSelect. */
export function validity(host: MultiSelectHost): ValidityState {
  return (host.internals?.validity ?? {
    valid: host.errors.length === 0,
  }) as ValidityState;
}

/** Computes validationMessage for WarMultiSelect. */
export function validationMessage(host: MultiSelectHost): string {
  return host.errors[0]?.message ?? '';
}

/** Executes checkValidity for WarMultiSelect. */
export function checkValidity(host: MultiSelectHost): boolean {
  return isInternalsValid(host.internals) ?? host.errors.length === 0;
}

/** Executes reportValidity for WarMultiSelect. */
export function emitValidity(host: MultiSelectHost): boolean {
  host.submitted = true;
  const ok = handleInternalsReport(host.internals) ?? host.errors.length === 0;
  handleStateChange(host);
  return ok;
}

/** Computes errorsVisible for WarMultiSelect. */
export function getErrorsVisible(host: MultiSelectHost): boolean {
  if (host.invalid) return true;
  const visible = multiSelectErrorsVisible(
    host.validateOn,
    host.revalidateOn,
    { touched: host.touched, dirty: host.dirty, submitted: host.submitted },
    host.shownError,
  );
  return visible && host.errors.length > 0;
}

/** Executes guarded for WarMultiSelect. */
export function guarded<A extends unknown[], R>(host: MultiSelectHost, name: string, fn: ((...args: A) => R) | undefined, fallback: R, ...args: A): R {
  return multiSelectSafeCall(
    name,
    fn,
    fallback,
    (n, error) => {
      if (host.errorReporting === 'silent') return;
      if (host.errorReporting === 'once' && host.reported.has(n)) return;
      host.reported.add(n);
      host.emit('callback-error', { name: n, error });
    },
    ...args,
  );
}

/** Handles onInvalid callback for WarMultiSelect. */
export function handleInvalid(host: MultiSelectHost): void {
  host.submitted = true;
  handleStateChange(host);
  setOpen(host, false);
  if (isFirstInvalid(host)) focusInvalid(host);
}

/** True when no earlier field of the same form is invalid. */
function isFirstInvalid(host: MultiSelectHost): boolean {
  const fields = Array.from(host.form?.elements ?? []);
  const first = fields.find((el) => el.matches(':invalid'));
  return !first || first === (host as unknown as Element);
}

/** Moves focus to the error summary when there is one, else to the field. */
function focusInvalid(host: MultiSelectHost): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const summary = host.errorSummaryId ? root.getElementById(host.errorSummaryId) : null;
  if (summary) return summary.focus();
  const behavior = host.scrollIntoViewOnInvalid;
  host.input?.focus({ preventScroll: behavior !== undefined });
  if (behavior && behavior !== 'none')
    host.scrollIntoView({ block: 'center', behavior });
}

/** The option objects of the selected values; unknown values are left out. */
export function getSelectedItems(host: MultiSelectHost): unknown[] {
  return host.model.values
    .map((value) => getItemOfValue(host, value))
    .filter((item) => item !== undefined);
}

/** The published name. */
export { getErrorsVisible as errorsVisible };
