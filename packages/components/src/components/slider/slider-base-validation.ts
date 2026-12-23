import { type WarSliderEventDetail, type WarSliderInteractionStates } from './slider-event-types.js';
import { type WarSliderStats, type WarSliderPreset } from './slider-model.js';
import { isDirtyState, isTouchedState, isPristineState, isUntouchedState, getAssociatedForm, getValidityState, getValidationMessage, canValidate, getValidationErrors, getValidationWarnings, isBusyState, getInteractionStates, handleFormReset, handleFormDisabled, handleFormStateRestore } from './slider-form-state.js';
import { getSliderHost } from './slider-host.js';
import { isInteractionLockedState } from './slider-validation-getters.js';
import { getEffectivePresets } from './slider-option-getters.js';
import { handleCancelDebounce, handleFlushDebounce, setTouchedState, setPristineState } from './slider-commit.js';
import { setCustomValidity, isValidityValid, handleReportValidity, computeValidation, applyPreset, handleConfirmWarning } from './slider-validation.js';
import { handleSubmit, handleCancelSubmit } from './slider-submit.js';
import { loadPersistedValue, handleClearPersistedValue, getStats, handleResetStats } from './slider-persistence.js';
import { SliderValueBase } from './slider-base-value.js';

/** Holds the form state, validation, debounce, presets, submit and persistence members of the slider. */
export class SliderValidationBase extends SliderValueBase {
  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private isTouched = false;

  private customValidityMessage = '';

  private validationErrorList: string[] = [];

  private validationWarningList: string[] = [];

  private validationToken = 0;

  private debounceTimer: number | null = null;

  private pendingDebouncedDetail: WarSliderEventDetail | null = null;

  private isKeyReleasePending = false;

  private keyReleaseStartRaw = 0;

  private keyReleaseStartExternal: number | string | Date = 0;

  private submitToken = 0;

  private restoredPersistKey = '';

  private isLastWarnActive = false;

  private stats: WarSliderStats = {
    interactions: 0,
    changes: 0,
    drags: 0,
    keyPresses: 0,
    wheelSteps: 0,
    buttonClicks: 0,
    presetSelections: 0,
    resets: 0,
    minValue: null,
    maxValue: null,
    lastValue: null,
    lastInteractionAt: null,
  };

  /** True after the value has changed away from its initial/default state. */
  get dirty(): boolean { return isDirtyState(getSliderHost(this)); }

  /** True after the control has been focused and blurred (or explicitly marked touched). */
  get touched(): boolean { return isTouchedState(getSliderHost(this)); }

  /** True when the value has not been modified from its initial/default state. */
  get pristine(): boolean { return isPristineState(getSliderHost(this)); }

  /** True when the control has not yet been visited/blurred. */
  get untouched(): boolean { return isUntouchedState(getSliderHost(this)); }

  /** Associated `<form>` element via `ElementInternals`, `form` attribute, or DOM ancestry. */
  get form(): HTMLFormElement | null { return getAssociatedForm(getSliderHost(this)); }

  /** Constraint validation state exposed via `ElementInternals`. */
  get validity(): ValidityState | undefined { return getValidityState(getSliderHost(this)); }

  /** Active constraint validation message. */
  get validationMessage(): string { return getValidationMessage(getSliderHost(this)); }

  /** Whether this control participates in constraint validation. */
  get willValidate(): boolean { return canValidate(getSliderHost(this)); }

  /** Current list of validation error messages (from required, custom error, and validators). */
  get validationErrors(): readonly string[] { return getValidationErrors(getSliderHost(this)); }

  /** Current list of non-blocking warning messages. */
  get validationWarnings(): readonly string[] { return getValidationWarnings(getSliderHost(this)); }

  /** True when saving, loading, debouncing, or explicitly marked busy. */
  get isBusy(): boolean { return isBusyState(getSliderHost(this)); }

  /** Current interaction states (`hover`, `pressed`, `focused`, `dragging`). */
  get states(): WarSliderInteractionStates { return getInteractionStates(getSliderHost(this)); }

  private get isInteractionLocked(): boolean { return isInteractionLockedState(getSliderHost(this)); }

  private get effectivePresets(): WarSliderPreset[] { return getEffectivePresets(getSliderHost(this)); }

  formResetCallback(): void { handleFormReset(getSliderHost(this)); }

  formDisabledCallback(disabled: boolean): void { handleFormDisabled(getSliderHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { handleFormStateRestore(getSliderHost(this), state); }

  /** Applies `fontScale`, `brand`, `palette`, and `tokens` via CSSOM without inline style templates. */

  /** Applies dynamic positions/custom properties inside shadow DOM via CSSOM instead of inline `style` attributes. */

  /** Forwards `nonce` to any fallback `<style>` elements in legacy shadow DOM environments. */

  /** Cancels any pending debounced `war-slider-change` commit and clears the busy indicator. */
  cancelDebounce(): void { handleCancelDebounce(getSliderHost(this)); }

  /** Immediately flushes any pending debounced `war-slider-change` commit. */
  flushDebounce(): boolean { return handleFlushDebounce(getSliderHost(this)); }

  /** Marks the slider as touched (visited) without modifying its value. */
  markTouched(): void { setTouchedState(getSliderHost(this)); }

  /** Resets dirty and touched flags back to pristine/untouched without changing the value. */
  markPristine(): void { setPristineState(getSliderHost(this)); }

  /** Sets a custom constraint validation message (empty string clears it). */
  setCustomValidity(message: string): void { setCustomValidity(getSliderHost(this), message); }

  /** Synchronously checks constraint validity and emits `war-slider-invalid` when invalid. */
  checkValidity(): boolean { return isValidityValid(getSliderHost(this)); }

  /** Checks validity, reveals validation messages, and focuses the thumb if invalid. */
  reportValidity(): boolean { return handleReportValidity(getSliderHost(this)); }

  /** Runs required + sync/async custom `validators`, updating errors, warnings, and `ElementInternals`. */
  async validate(options?: { show?: boolean; silent?: boolean }): Promise<boolean> { return computeValidation(getSliderHost(this), options); }

  /** Applies a preset by index, label, or `WarSliderPreset` object. */
  applyPreset(target: number | string | WarSliderPreset): boolean { return applyPreset(getSliderHost(this), target); }

  /** Confirms/acknowledges the active soft-limit warning until the value changes again. */
  confirmWarning(): void { handleConfirmWarning(getSliderHost(this)); }

  /** Runs validation and submits the current value through `onSubmit` with busy locking and retry support. */
  async submit(): Promise<boolean> { return handleSubmit(getSliderHost(this)); }

  /** Cancels any in-flight `submit()` operation and unlocks the slider. */
  cancelSubmit(): void { handleCancelSubmit(getSliderHost(this)); }

  /** Restores a previously persisted value under `persistKey`, clamping to current bounds. */
  restorePersistedValue(): boolean { return loadPersistedValue(getSliderHost(this)); }

  /** Removes the persisted value stored under `persistKey`. */
  clearPersistedValue(): void { handleClearPersistedValue(getSliderHost(this)); }

  /** Returns a plain clone of local in-memory interaction statistics (nothing is sent anywhere). */
  getStats(): WarSliderStats { return getStats(getSliderHost(this)); }

  /** Resets all local in-memory interaction statistics back to zero. */
  resetStats(): void { handleResetStats(getSliderHost(this)); }
}
