import type { MultiSelectConformanceCheck } from './ms-quality.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectConformance } from './ms-quality.js';
import { multiSelectIsDirty, multiSelectRestoreValues } from './ms-validation.js';
import { handleStateChange, setOpen } from './multi-select-open-state.js';
import { getErrorText, getItemOfValue } from './multi-select-validation.js';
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
  if (!host.restoreState) return;
  let values = multiSelectRestoreValues(state, undefined);
  // What `syncForm` saves is the list of values. Any other delimited state is one joined text.
  const isSavedList = typeof state === 'string' && state.startsWith('[');
  if (host.serializeMode === 'delimited' && !isSavedList)
    values = values.flatMap((v) => String(v).split(host.delimiter));
  host.model.setValue(values, {
    force: true,
    reason: 'api',
  });
}

/** Computes dirty for WarMultiSelect. */
export function getDirty(host: MultiSelectHost): boolean {
  return multiSelectIsDirty(host.model.values, host.initial, host.dirtyCompare === 'order');
}

/** Computes pristine for WarMultiSelect. */
export function pristine(host: MultiSelectHost): boolean {
  return !host.dirty;
}

/** Executes markAsTouched for WarMultiSelect. */
export function setAsTouched(host: MultiSelectHost): void {
  if (host.touched) return;
  host.touched = true;
  handleStateChange(host);
}

/** Executes markAsPristine for WarMultiSelect. */
export function setAsPristine(host: MultiSelectHost): void {
  host.initial = [...host.model.values];
  host.touched = false;
  host.submitted = false;
  handleStateChange(host);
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
  host.entryError = '';
  clearTimeout(host.asyncTimer);
  host.asyncRunner.cancel();
  host.query = '';
  setOpen(host, false);
  host.initial = [...(host.resetValue ?? host.initial)];
  host.model.setValue(host.initial, { force: true, reason: 'reset' });
  syncForm(host);
  handleStateChange(host);
}

/** Executes formDisabledCallback for WarMultiSelect. */
export function formDisabledCallback(host: MultiSelectHost, disabled: boolean): void {
  // Not the disabled property: setting it would keep the field disabled afterwards.
  host.isFormDisabled = disabled;
  if (disabled) host.open = false;
  handleStateChange(host);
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
    for (const [key, text] of getFormEntries(host))
      data.append(key, text);
    setInternalsFormValue(host.internals, data, getFormState(host));
  }
  syncValidity(host);
}

/**
 * What the browser keeps to restore the field: the values themselves, because
 * the submitted texts depend on the submit mode. Undefined when they cannot be written.
 */
function getFormState(host: MultiSelectHost): string | undefined {
  try {
    return JSON.stringify(host.model.values);
  } catch {
    return undefined;
  }
}

/** The name and text pairs the field submits, mapped by submitValue when set. */
function getFormEntries(host: MultiSelectHost): [string, string][] {
  // Only `submitFormat` asks for an empty text; `serialize-mode` submits nothing.
  if (host.format === 'delimited' && host.serializeMode === 'delimited' && host.model.values.length === 0)
    return [[host.name, '']];
  const map = host.submitValue;
  if (!map) return host.model.formEntries(host.name);
  const texts = host.model.values.map((value) =>
    String(map(getItemOfValue(host, value), value)),
  );
  if (host.serializeMode === 'json') return [[host.name, JSON.stringify(texts)]];
  if (host.serializeMode === 'delimited')
    return texts.length ? [[host.name, texts.join(host.delimiter)]] : [];
  return texts.map((text) => [host.name, text]);
}

/** Mirrors the current issues into the element's validity. */
function syncValidity(host: MultiSelectHost): void {
  if (!host.internals) return;
  // Errors left for the server to check again do not block the next submit.
  const issues = host.errors.filter(
    (issue) => host.serverErrorClearOn !== 'submit' || !host.serverIssues.includes(issue),
  );
  // A running check blocks the submit without making the field look wrong.
  if (issues.length === 0 && host.asyncRunner.pending)
    setInternalsValidity(
      host.internals,
      { customError: true },
      getErrorText(host, 'pending'),
      host.input ?? undefined,
    );
  else if (issues.length === 0) setInternalsValidity(host.internals, {});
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
        patternMismatch: issues[0]?.key === 'orphan',
      },
      issues[0]?.message ?? '',
      host.input ?? undefined,
    );
}

/** The published name. */
export { getDirty as dirty };
