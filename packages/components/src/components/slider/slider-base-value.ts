import { type ValueKind } from './slider-constants.js';
import { getEmptyContent, setEmptyContent } from './slider-clock.js';
import { getSliderHost } from './slider-host.js';
import { getEffectiveStep } from './slider-scale-getters.js';
import { parseExternalInput, resolveDefaultRaw, getValue, getRawValue, getDefaultValue, setValue, applyStepUp, applyStepDown, applyReset } from './slider-value.js';
import { getFormattedValue } from './slider-format.js';
import { type WarSliderChangeSource, type WarSliderInteractionCause } from './slider-event-types.js';
import { applyRawChange } from './slider-change.js';
import { getFormValue } from './slider-form-state.js';
import { SliderAccessibilityBase } from './slider-base-accessibility.js';

/** Holds the value model state, accessors and value-changing methods of the slider. */
export class SliderValueBase extends SliderAccessibilityBase {
  private internalRaw = 0;

  private valueKind: ValueKind = 'number';

  private hasExplicitValue = false;

  private isDirty = false;

  private lastGoodRawValue = 0;

  private lastGoodExternalValue: number | string | Date = 0;

  private lastGoodFormatted = '';

  private lastFailedSource: 'renderer' | 'adapter' | 'formatter' | 'handler' | null =
    null;

  /** @private Compatibility alias for `emptyMessage` without colliding with `slot="empty"` in Blazor wrappers. */
  get emptyContent(): string { return getEmptyContent(getSliderHost(this)); }

  /** @private */
  set emptyContent(value: string) { setEmptyContent(getSliderHost(this), value); }

  private get effectiveStep(): number { return getEffectiveStep(getSliderHost(this)); }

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

  private applyRawChange(candidateRaw: number, options: { programmatic: boolean; source: WarSliderChangeSource; cause: WarSliderInteractionCause; emitInput: boolean; emitChange: boolean; stepOverride?: number; skipSnap?: boolean; feedback?: boolean; },): boolean { return applyRawChange(getSliderHost(this), candidateRaw, options); }

  /** Returns the serialized form submission value based on `submitAs` (or `null` when disabled or rating untouched). */
  getFormValue(): string | null { return getFormValue(getSliderHost(this)); }
}
