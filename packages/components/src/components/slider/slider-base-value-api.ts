import { getEmptyContent, setEmptyContent } from './slider-clock.js';
import { getSliderHost } from './slider-host.js';
import { isDirtyState, isTouchedState, isPristineState, isUntouchedState, getAssociatedForm, getValidityState, getValidationMessage, canValidate, getValidationErrors, getValidationWarnings, isBusyState, getInteractionStates } from './slider-form-state.js';
import { type WarSliderInteractionStates } from './slider-event-types.js';
import { getResolvedLocale, getResolvedDirection, getEffectiveTooltipMode } from './slider-locale-props.js';
import { type WarSliderSpeedPreset, type WarSliderPreset, type WarSliderRatingStop } from './slider-model.js';
import { getEffectiveSpeedConfig, isNeutralUntouchedState, getEffectivePresets, getNormalizedRatingStops } from './slider-option-getters.js';
import { getEffectiveStep } from './slider-scale-getters.js';
import { isInteractionLockedState } from './slider-validation-getters.js';
import { setMessages, getLocaleInfo, getUnitConversionHint, formatVisualText, renderBidi, formatSliderCatalogMessage } from './slider-messages.js';
import { type WarSliderLocaleInfo, type WarSliderUnitConversion } from './slider-i18n.js';
import { type ValueKind } from './slider-constants.js';
import { parseExternalInput, resolveDefaultRaw, getValue, getRawValue, getDefaultValue, setValue, applyStepUp, applyStepDown, applyReset } from './slider-value.js';
import { getFormattedValue } from './slider-format.js';
import { getPortalContainer, getPortalRoot } from './slider-observers.js';
import { SliderDiagnosticsStateBase } from './slider-base-diagnostics-state.js';

/** Declares the value, validity and locale accessors and methods of the slider. */
export class SliderValueApiBase extends SliderDiagnosticsStateBase {
  /** @private Compatibility alias for `emptyMessage` without colliding with `slot="empty"` in Blazor wrappers. */
  get emptyContent(): string { return getEmptyContent(getSliderHost(this)); }

  /** @private */
  set emptyContent(value: string) { setEmptyContent(getSliderHost(this), value); }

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

  /** Active BCP 47 locale for formatting and localized messages. */
  get resolvedLocale(): string { return getResolvedLocale(getSliderHost(this)); }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' { return getResolvedDirection(getSliderHost(this)); }

  private get effectiveSpeedConfig(): { enabled: boolean; presets: readonly WarSliderSpeedPreset[]; defaultSpeed: number; allowPause: boolean; respectReducedMotion: boolean; } { return getEffectiveSpeedConfig(getSliderHost(this)); }

  private get effectiveStep(): number { return getEffectiveStep(getSliderHost(this)); }

  private get isInteractionLocked(): boolean { return isInteractionLockedState(getSliderHost(this)); }

  private get effectiveTooltipMode(): 'auto' | 'always' | 'never' { return getEffectiveTooltipMode(getSliderHost(this)); }

  private get isNeutralUntouched(): boolean { return isNeutralUntouchedState(getSliderHost(this)); }

  private get effectivePresets(): WarSliderPreset[] { return getEffectivePresets(getSliderHost(this)); }

  private get normalizedRatingStops(): WarSliderRatingStop[] { return getNormalizedRatingStops(getSliderHost(this)); }

  /** Sets per-instance messages or registers messages for a specific locale, validating templates. */
  setMessages(messages: Readonly<Record<string, unknown>> | null, locale?: string,): Record<string, string[]> { return setMessages(getSliderHost(this), messages, locale); }

  /** Returns the resolved locale, direction, calendar, numbering system, unit system, and week start. */
  getLocaleInfo(): WarSliderLocaleInfo { return getLocaleInfo(getSliderHost(this)); }

  /** Returns the active unit conversion details when `unitSystem` converts `unit`. */
  getUnitConversionHint(): WarSliderUnitConversion { return getUnitConversionHint(getSliderHost(this)); }

  private formatVisualText(text: string, options: { translated?: boolean; abbreviate?: boolean } = {},): string { return formatVisualText(getSliderHost(this), text, options); }

  private renderBidi(rawText: string, displayText = rawText) { return renderBidi(getSliderHost(this), rawText, displayText); }

  private getMessage(key: string, values: Readonly<Record<string, string | number>> = {},): string { return formatSliderCatalogMessage(getSliderHost(this), key, values); }

  /** Resolves an external input (number, string, Date, or stop key) to a numeric model value. */
  private parseExternalInput(input: number | string | Date | null | undefined,): { raw: number; kind: ValueKind } | null { return parseExternalInput(getSliderHost(this), input); }

  /** Computes the clamped, snapped default numeric value. */
  private resolveDefaultRaw(): number { return resolveDefaultRaw(getSliderHost(this)); }

  /** Current external value (number, stop key, Date, or time string). */
  getValue(): number | string | Date { return getValue(getSliderHost(this)); }

  /** Current numeric model value. */
  getRawValue(): number { return getRawValue(getSliderHost(this)); }

  /** Resolved default value in the slider's external representation. */
  getDefaultValue(): number | string | Date { return getDefaultValue(getSliderHost(this)); }

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string { return getFormattedValue(getSliderHost(this), spoken); }

  /** Programmatically sets the slider value; ignores invalid values safely. */
  setValue(next: number | string | Date, options?: { silent?: boolean },): boolean { return setValue(getSliderHost(this), next, options); }

  /** Increments the value by `steps` step increments (marked as programmatic). */
  stepUp(steps = 1): boolean { return applyStepUp(getSliderHost(this), steps); }

  /** Decrements the value by `steps` step increments (marked as programmatic). */
  stepDown(steps = 1): boolean { return applyStepDown(getSliderHost(this), steps); }

  /** Restores the slider to its default value, clearing dirty/touched/validation/persisted state and emitting one change event. */
  reset(): boolean { return applyReset(getSliderHost(this)); }

  /** Returns the resolved portal container element when `floating`, `popoverOpen`, and `container` are active. */
  getPortalContainer(): HTMLElement | null { return getPortalContainer(getSliderHost(this)); }

  /** Returns the scoped ShadowRoot of the active portal host, or `null` when not portalled. */
  getPortalRoot(): ShadowRoot | null { return getPortalRoot(getSliderHost(this)); }
}
