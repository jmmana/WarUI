import type { MultiSelectIssue, MultiSelectServerErrors } from './ms-validation.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectSafeCall } from './ms-safety.js';
import { multiSelectErrorMessage, multiSelectErrorsVisible, multiSelectRunValidators, multiSelectServerIssues } from './ms-validation.js';
import { syncForm } from './multi-select-form.js';
import { afterStateChange, setOpen } from './multi-select-open-state.js';
import { siblingValues } from './multi-select-selection.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';

/** Computes errors for WarMultiSelect. */
export function getErrors(host: MultiSelectHost): MultiSelectIssue[] {
  const values = host.model.values;
  const out: MultiSelectIssue[] = [];
  const msg = (key: string, n?: number) =>
    multiSelectErrorMessage(
      key,
      host.errorMessages,
      n === undefined ? {} : { n },
    );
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
  out.push(
    ...multiSelectRunValidators(host.validators, values, {
      options: values,
      siblings: siblingValues(host),
    }),
    ...host.asyncIssues,
    ...host.serverIssues,
  );
  return out;
}

/** Executes revalidate for WarMultiSelect. */
export function applyRevalidate(host: MultiSelectHost): void {
  syncForm(host);
  afterStateChange(host);
}

/** Executes setErrors for WarMultiSelect. */
export function setErrors(host: MultiSelectHost, errors: MultiSelectServerErrors | null | undefined): void {
  host.serverIssues = multiSelectServerIssues(errors);
  host.shownError = host.serverIssues.length > 0;
  host.submitted = host.submitted || host.serverIssues.length > 0;
  syncForm(host);
  host.requestUpdate();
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
  afterStateChange(host);
  return ok;
}

/** Computes errorsVisible for WarMultiSelect. */
export function errorsVisible(host: MultiSelectHost): boolean {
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
  afterStateChange(host);
  setOpen(host, false);
  host.input?.focus();
}
