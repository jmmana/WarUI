import type { MultiSelectConformanceCheck } from './ms-quality.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectConformance } from './ms-quality.js';
import { multiSelectIsDirty, multiSelectRestoreValues } from './ms-validation.js';
import { afterStateChange } from './multi-select-open-state.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes resetToDefault for WarMultiSelect. */
export function resetToDefault(host: MultiSelectHost): void {
  host.model.setValue([...(host.defaultValue ?? [])], { force: true });
  host.markAsPristine();
}

/** Executes conformance for WarMultiSelect. */
export function conformance(host: MultiSelectHost): MultiSelectConformanceCheck[] {
  return multiSelectConformance(host);
}

/** Executes formStateRestoreCallback for WarMultiSelect. */
export function formStateRestoreCallback(host: MultiSelectHost, state: unknown): void {
  host.model.setValue(multiSelectRestoreValues(state, undefined), {
    force: true,
    reason: 'api',
  });
}

/** Computes dirty for WarMultiSelect. */
export function dirty(host: MultiSelectHost): boolean {
  return multiSelectIsDirty(host.model.values, host.initial);
}

/** Computes pristine for WarMultiSelect. */
export function pristine(host: MultiSelectHost): boolean {
  return !host.dirty;
}

/** Executes markAsTouched for WarMultiSelect. */
export function setAsTouched(host: MultiSelectHost): void {
  if (host.touched) return;
  host.touched = true;
  afterStateChange(host);
}

/** Executes markAsPristine for WarMultiSelect. */
export function setAsPristine(host: MultiSelectHost): void {
  host.initial = [...host.model.values];
  host.touched = false;
  host.submitted = false;
  afterStateChange(host);
}

/** Computes form for WarMultiSelect. */
export function form(host: MultiSelectHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Executes toSerialized for WarMultiSelect. */
export function toSerialized(host: MultiSelectHost): string {
  const v = host.model.values;
  return host.serialize ? host.serialize(v) : JSON.stringify(v);
}

/** Executes applySerialized for WarMultiSelect. */
export function applySerialized(host: MultiSelectHost, text: string): boolean {
  let next: readonly unknown[];
  try {
    next = host.parse ? host.parse(text) : (JSON.parse(text) as unknown[]);
  } catch {
    return false;
  }
  if (!Array.isArray(next)) return false;
  return host.model.setValue(next, { reason: 'api' });
}

/** Executes formResetCallback for WarMultiSelect. */
export function formResetCallback(host: MultiSelectHost): void {
  host.touched = false;
  host.submitted = false;
  host.shownError = false;
  host.serverIssues = [];
  host.asyncIssues = [];
  host.model.setValue(host.initial, { force: true, reason: 'reset' });
}

/** Executes formDisabledCallback for WarMultiSelect. */
export function formDisabledCallback(host: MultiSelectHost, disabled: boolean): void {
  host.disabled = disabled || host.disabled;
}

/** Computes input for WarMultiSelect. */
export function input(host: MultiSelectHost): HTMLInputElement | null {
  return host.renderRoot.querySelector<HTMLInputElement>('[part=input]');
}

/** Computes locked for WarMultiSelect. */
export function locked(host: MultiSelectHost): boolean {
  return host.disabled || host.readonly;
}

/** Executes syncForm for WarMultiSelect. */
export function syncForm(host: MultiSelectHost): void {
  if (!host.internals) return;
  if (host.disabled || host.name === '') setInternalsFormValue(host.internals, null);
  else {
    const data = new FormData();
    for (const [key, text] of host.model.formEntries(host.name))
      data.append(key, text);
    setInternalsFormValue(host.internals, data);
  }
  const issues = host.errors;
  if (issues.length === 0) setInternalsValidity(host.internals, {});
  else if (issues[0]?.key === 'required')
    setInternalsValidity(
      host.internals,
      { valueMissing: true },
      issues[0].message,
      host.input ?? undefined,
    );
  else
    setInternalsValidity(
      host.internals,
      {
        customError: true,
        rangeUnderflow: issues[0]?.key === 'min',
        rangeOverflow: issues[0]?.key === 'max',
      },
      issues[0]?.message ?? '',
      host.input ?? undefined,
    );
}
