import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { formatExternalValue } from './slider-value.js';
import { isNeutralUntouchedState, getBounds } from './slider-option-getters.js';
import { getEffectiveSubmitAs, isValueMissingState, getActiveErrorMessages, getActiveWarningMessages } from './slider-validation-getters.js';
import type { WarSliderInteractionStates } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleCancelAllInteractions } from './slider-interaction-reset.js';
import { syncReconcileFromRaw } from './slider-change.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Computes the dirty value for the slider. */
export function isDirtyState(host: SliderHost): boolean {
  return host.isDirty;
}

/** Computes the touched value for the slider. */
export function isTouchedState(host: SliderHost): boolean {
  return host.isTouched;
}

/** Computes the pristine value for the slider. */
export function isPristineState(host: SliderHost): boolean {
  return !host.isDirty;
}

/** Computes the untouched value for the slider. */
export function isUntouchedState(host: SliderHost): boolean {
  return !host.isTouched;
}

/** Computes the form value for the slider. */
export function getAssociatedForm(host: SliderHost): HTMLFormElement | null {
  if (host.internals?.form) return host.internals.form;
  const formAttr = host.getAttribute('form')?.trim();
  if (formAttr) {
    const root = host.getRootNode();
    const target =
      root instanceof ShadowRoot || root instanceof Document
        ? root.getElementById(formAttr)
        : host.ownerDocument?.getElementById(formAttr);
    if (target instanceof HTMLFormElement) return target;
  }
  return host.closest('form');
}

/** Computes the validity value for the slider. */
export function getValidityState(host: SliderHost): ValidityState | undefined {
  return host.internals?.validity;
}

/** Computes the validationMessage value for the slider. */
export function getValidationMessage(host: SliderHost): string {
  return (
    host.internals?.validationMessage ||
    getActiveErrorMessages(host)[0] ||
    ''
  );
}

/** Computes the willValidate value for the slider. */
export function canValidate(host: SliderHost): boolean {
  if (host.disabled || host.readOnly) return false;
  return host.internals?.willValidate ?? true;
}

/** Computes the validationErrors value for the slider. */
export function getValidationErrors(host: SliderHost): readonly string[] {
  return getActiveErrorMessages(host).slice();
}

/** Computes the validationWarnings value for the slider. */
export function getValidationWarnings(host: SliderHost): readonly string[] {
  return getActiveWarningMessages(host).slice();
}

/** Computes the isBusy value for the slider. */
export function isBusyState(host: SliderHost): boolean {
  return host.busy || host.loading || host.isSubmitting || host.isDebouncing;
}

/** Computes the states value for the slider. */
export function getInteractionStates(host: SliderHost): WarSliderInteractionStates {
  return {
    hover: host.isHovering,
    pressed: host.isPressed,
    focused: host.isFocused,
    dragging: host.isDragging,
  };
}

/** Executes getFormValue for the slider. */
export function getFormValue(host: SliderHost): string | null {
  if (host.disabled) return null;
  if (isNeutralUntouchedState(host)) return null;
  if (isValueMissingState(host)) return null;
  const external = host.getValue();
  const { min, max } = getBounds(host);
  const pct =
    max === min
      ? 0
      : Math.round(((host.internalRaw - min) / (max - min)) * 10000) / 100;
  switch (getEffectiveSubmitAs(host)) {
    case 'number':
      return String(host.internalRaw);
    case 'percentage':
      return String(pct);
    case 'json':
      return JSON.stringify({
        name: host.name || undefined,
        value: external,
        rawValue: host.internalRaw,
        percentage: pct,
      });
    case 'string':
    default:
      return String(external);
  }
}

/** Executes syncFormValue for the slider. */
export function syncFormValue(host: SliderHost): void {
  if (!host.internals) return;
  setInternalsFormValue(host.internals, host.getFormValue());
}

/** Executes formResetCallback for the slider. */
export function handleFormReset(host: SliderHost): void {
  host.reset();
}

/** Executes formDisabledCallback for the slider. */
export function handleFormDisabled(host: SliderHost, disabled: boolean): void {
  host.disabled = disabled;
  if (disabled) {
    handleCancelAllInteractions(host);
    host.cancelDebounce();
  }
  syncFormValue(host);
  syncHostAttrs(host);
}

/** Executes formStateRestoreCallback for the slider. */
export function handleFormStateRestore(host: SliderHost, state: string | File | FormData | null): void {
  if (typeof state !== 'string' || state.trim() === '') return;
  const parsed = host.parseExternalInput(state);
  if (parsed !== null) {
    host.hasExplicitValue = true;
    host.valueKind = parsed.kind;
    syncReconcileFromRaw(host, parsed.raw, false);
    host.value = formatExternalValue(host, host.internalRaw);
    syncFormValue(host);
    syncValidity(host);
    syncHostAttrs(host);
    host.requestUpdate();
  }
}
