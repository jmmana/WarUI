import { serializeValue } from './switch-state.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Computes dirty for WarSwitch. */
export function dirty(host: SwitchHost): boolean {
  const internals = getSwitchInternals(host);
  const base = internals.baseline ?? host.model;
  return (
    base.checked !== host.checked || base.indeterminate !== host.indeterminate
  );
}

/** Computes pristine for WarSwitch. */
export function pristine(host: SwitchHost): boolean {
  return !host.dirty;
}

/** Computes touched for WarSwitch. */
export function touched(host: SwitchHost): boolean {
  const internals = getSwitchInternals(host);
  return internals.touched;
}

/** Computes form for WarSwitch. */
export function form(host: SwitchHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Computes labels for WarSwitch. */
export function labels(host: SwitchHost): NodeList {
  return host.internals?.labels ?? ([] as unknown as NodeList);
}

/** Computes validity for WarSwitch. */
export function validity(host: SwitchHost): ValidityState {
  return host.internals?.validity as ValidityState;
}

/** Computes validationMessage for WarSwitch. */
export function validationMessage(host: SwitchHost): string {
  return host.internals?.validationMessage ?? '';
}

/** Computes willValidate for WarSwitch. */
export function willValidate(host: SwitchHost): boolean {
  return host.internals?.willValidate ?? false;
}

/** Executes validate for WarSwitch. */
export function validate(host: SwitchHost): boolean {
  host.shown = true;
  return isInternalsValid(host.internals) ?? true;
}

/** Executes checkValidity for WarSwitch. */
export function checkValidity(host: SwitchHost): boolean {
  return isInternalsValid(host.internals) ?? true;
}

/** Executes reportValidity for WarSwitch. */
export function reportValidity(host: SwitchHost): boolean {
  host.shown = true;
  return handleInternalsReport(host.internals) ?? true;
}

/** Executes setCustomValidity for WarSwitch. */
export function setCustomValidity(host: SwitchHost, message: string): void {
  host.error = String(message);
}

/** Executes formResetCallback for WarSwitch. */
export function formResetCallback(host: SwitchHost): void {
  host.reset();
}

/** Executes formDisabledCallback for WarSwitch. */
export function formDisabledCallback(host: SwitchHost, disabled: boolean): void {
  host.formDisabled = disabled;
}

/** Executes formStateRestoreCallback for WarSwitch. */
export function formStateRestoreCallback(host: SwitchHost, state: string | File | FormData | null): void {
  if (state === 'on' || state === 'off' || state === 'mixed') {
    host.checked = state === 'on' || (state === 'mixed' && host.checked);
    host.indeterminate = state === 'mixed';
  }
}

/** Handles onInvalid callback for WarSwitch. */
export function onInvalid(host: SwitchHost): void {
  if (host.validateOn !== 'manual') host.shown = true;
}

/** Computes missing for WarSwitch. */
export function missing(host: SwitchHost): boolean {
  return host.required && host.state !== 'on';
}

/** Computes message for WarSwitch. */
export function message(host: SwitchHost): string {
  if (host.error) return host.error;
  if (host.shown && host.missing) return host.msg('switchRequired');
  return '';
}

/** Computes showInvalid for WarSwitch. */
export function showInvalid(host: SwitchHost): boolean {
  return host.invalid || !!host.message;
}

/** Executes syncForm for WarSwitch. */
export function syncForm(host: SwitchHost): void {
  const text = host.effectivelyDisabled
    ? null
    : host.submitAs === 'boolean'
      ? String(host.checked)
      : host.submitAs === 'onoff'
        ? host.checked
          ? 'on'
          : 'off'
        : serializeValue(host.mapped(host.state));
  setInternalsFormValue(host.internals, text, host.state);
  const anchor = host.button ?? undefined;
  if (host.error)
    setInternalsValidity(host.internals, { customError: true }, host.error, anchor);
  else if (host.missing)
    setInternalsValidity(
      host.internals,
      { valueMissing: true },
      host.msg('switchRequired'),
      anchor,
    );
  else if (host.invalid)
    setInternalsValidity(
      host.internals,
      { customError: true },
      host.msg('switchInvalid'),
      anchor,
    );
  else setInternalsValidity(host.internals, {});
}
