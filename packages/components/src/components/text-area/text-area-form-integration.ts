import { normalizeSubmitAs } from './text-area-patterns-helpers.js';
import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import {
  type WarTextAreaStateName,
  textAreaStates,
} from './text-area-theming-helpers.js';
import { normalizeResizeMode } from './text-area-reliability-helpers.js';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { computeValidationState } from './text-area-validation-state.js';
import {
  emitInvalidEvent,
  handleAnnounceValidationChanges,
} from './text-area-validation-events.js';
import { getSaveState } from './text-area-drafts.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Associated `<form>` element (via ElementInternals, `form` attribute, or ancestor). */
export function getForm(host: WarTextAreaHost): HTMLFormElement | null {
  if (host.internals?.form) return host.internals.form;
  const formAttr = host.getAttribute('form');
  if (formAttr) {
    const root = host.getRootNode();
    if (typeof ShadowRoot !== 'undefined' && (root instanceof Document || root instanceof ShadowRoot)) {
      const el = root.getElementById(formAttr);
      if (el instanceof HTMLFormElement) return el;
    }
    const docEl = host.ownerDocument.getElementById(formAttr);
    if (docEl instanceof HTMLFormElement) return docEl;
  }
  return host.closest('form');
}

/** Native form state restore callback (autofill & history navigation). */
export function handleFormStateRestoreCallback(
  host: WarTextAreaHost,
  state: string | File | FormData | null,
  mode?: 'restore' | 'autocomplete',
): void {
  void mode;
  if (typeof state === 'string') {
    host.setValue(state);
    return;
  }
  if (state instanceof FormData) {
    const entries = host.name ? state.getAll(host.name) : [];
    const text = entries
      .filter((entry): entry is string => typeof entry === 'string')
      .join('\n');
    if (text || entries.length > 0) {
      host.setValue(text);
    }
    return;
  }
  if (state instanceof File && typeof state.text === 'function') {
    void state.text().then((txt) => {
      if (host.isConnected) host.setValue(txt);
    });
  }
}

/** Checks validity against all validation rules without showing UI feedback. */
export function handleCheckValidity(host: WarTextAreaHost): boolean {
  const snapshot = computeValidationState(host);
  syncFormValidity(host, snapshot);
  if (!snapshot.valid) {
    emitInvalidEvent(host, snapshot, 'check');
  }
  return snapshot.valid;
}

/** Checks validity, reveals error messages immediately, and focuses if invalid unless canceled. */
export function handleReportValidity(host: WarTextAreaHost): boolean {
  host.reported = true;
  const snapshot = computeValidationState(host);
  syncFormValidity(host, snapshot);
  handleAnnounceValidationChanges(host, snapshot);
  if (!snapshot.valid) {
    const allowed = emitInvalidEvent(host, snapshot, 'report');
    if (allowed && !host.disabled) {
      focusTextarea(host, undefined, false);
    }
  }
  return snapshot.valid;
}

/** Sync form fallback binding for the text area. */
export function syncFormFallbackBinding(host: WarTextAreaHost): void {
  handleUnbindExternalForm(host);
  if (host.internals?.form) return;
  const target = host.form;
  if (!target) return;
  host.boundExternalForm = target;
  target.addEventListener('formdata', host.handleExternalFormData);
  target.addEventListener('reset', host.handleExternalFormReset);
}

/** Unbind external form for the text area. */
export function handleUnbindExternalForm(host: WarTextAreaHost): void {
  if (!host.boundExternalForm) return;
  host.boundExternalForm.removeEventListener(
    'formdata',
    host.handleExternalFormData,
  );
  host.boundExternalForm.removeEventListener(
    'reset',
    host.handleExternalFormReset,
  );
  host.boundExternalForm = null;
}

/** Handle external form data for the text area. */
export function handleExternalFormData(
  host: WarTextAreaHost,
  event: FormDataEvent,
): void {
  if (host.isEffectivelyDisabled || !host.name) return;
  const payload = handleBuildFormSubmissionValue(host);
  if (payload === null) return;
  if (payload instanceof FormData) {
    for (const [k, v] of payload.entries()) {
      event.formData.append(k, v);
    }
  } else {
    event.formData.set(host.name, payload);
  }
}

/** Handle external form reset for the text area. */
export function handleExternalFormReset(host: WarTextAreaHost): void {
  host.reset();
}

/** Build form submission value for the text area. */
export function handleBuildFormSubmissionValue(
  host: WarTextAreaHost,
): string | File | FormData | null {
  if (host.isEffectivelyDisabled) return null;
  const mode = normalizeSubmitAs(host.submitAs);
  switch (mode) {
    case 'trimmed':
      return host.value.trim();
    case 'json':
      return JSON.stringify(host.getStructuredValue());
    case 'lines': {
      if (!host.name) return host.value;
      const fd = new FormData();
      const lines =
        host.value === '' ? [] : host.value.replace(/\r\n?/g, '\n').split('\n');
      for (const line of lines) {
        fd.append(host.name, line);
      }
      return fd;
    }
    case 'file':
      return new File([host.value], `${host.name || 'text'}.txt`, {
        type: 'text/plain',
      });
    case 'text':
    default:
      return host.value;
  }
}

/** Syncs form value. */
export function syncFormValue(host: WarTextAreaHost): void {
  if (!host.internals) return;
  setInternalsFormValue(host.internals, handleBuildFormSubmissionValue(host));
}

/** Compute active states for the text area. */
export function computeActiveStates(
  host: WarTextAreaHost,
  snapshot?: ValidationSnapshot,
): WarTextAreaStateName[] {
  const validation = snapshot ?? computeValidationState(host);
  const active: WarTextAreaStateName[] = [];
  if (host.hovered && !host.isEffectivelyDisabled) active.push('hovered');
  if (host.hasSelection && host.value.length > 0) active.push('selected');
  if (host.focused) active.push('focused');
  if (host.isFocusVisible && host.focused) active.push('focus-visible');
  if (host.isEffectivelyDisabled) active.push('disabled');
  if (host.readOnly) active.push('readonly');
  if (host.loading) {
    active.push('loading');
  } else if (
    host.isValidating ||
    host.isTransformLoading ||
    getSaveState(host) === 'saving'
  ) {
    active.push('loading');
  }
  if (host.value.length === 0) active.push('empty');
  if (
    validation.visibleErrors.length > 0 ||
    host.invalid ||
    Boolean(host.invalidDataReasonState) ||
    host.boundaryErrorState.hasError
  ) {
    active.push('invalid');
  }
  if (validation.warnings.length > 0) active.push('warning');
  if (validation.visibleErrors.length === 0 && host.success.trim()) {
    active.push('success');
  }
  if (host.dirty) active.push('dirty');
  if (host.pristine) active.push('pristine');
  if (host.touched) active.push('touched');
  if (host.fullscreenOpen) active.push('fullscreen');
  if (host.isDragActive) active.push('drag-over');
  return active;
}

/** Sync host flags for the text area. */
export function syncHostFlags(
  host: WarTextAreaHost,
  snapshot?: ValidationSnapshot,
): void {
  const active = computeActiveStates(host, snapshot);
  const activeSet = new Set<string>(active);
  host.toggleAttribute('data-dirty', host.dirty);
  host.toggleAttribute('data-pristine', host.pristine);
  host.toggleAttribute('data-touched', host.touched);
  host.toggleAttribute('data-boundary-error', host.boundaryErrorState.hasError);
  host.toggleAttribute('data-paused', host.paused);
  const effectiveTier =
    normalizeResizeMode(host.resizeMode) === 'compact'
      ? 'compact'
      : host.containerTierState;
  host.setAttribute('data-layout-tier', effectiveTier);
  host.setAttribute('data-state', active.join(' '));
  const states = getCustomStates(host.internals);
  if (!states) return;
  try {
    for (const entry of textAreaStates) {
      if (activeSet.has(entry.name)) states.add(entry.name);
      else states.delete(entry.name);
    }
  } catch {
    // Some environments do not support CustomStateSet mutations.
  }
}

/** Sync form validity for the text area. */
export function syncFormValidity(
  host: WarTextAreaHost,
  snapshot: ValidationSnapshot,
): void {
  if (!host.internals) return;
  if (host.isEffectivelyDisabled) {
    setInternalsValidity(host.internals, {});
    return;
  }
  const anchor = host.textareaElement ?? undefined;
  if (snapshot.valid) {
    setInternalsValidity(host.internals, {});
    return;
  }
  const message =
    snapshot.ruleErrors[0] ?? getMessage(host, 'textAreaPatternMismatch');
  setInternalsValidity(
    host.internals,
    {
      valueMissing: snapshot.valueMissing,
      tooShort: snapshot.tooShort,
      tooLong: snapshot.tooLong,
      patternMismatch: snapshot.patternMismatch,
      customError: snapshot.customError,
    },
    message,
    anchor,
  );
}
