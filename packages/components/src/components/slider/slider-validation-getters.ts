import { getEffectiveOrientation } from './slider-scale-getters.js';
import { isNeutralUntouchedState, getNormalizedStops } from './slider-option-getters.js';
import { evaluateWarnCondition } from './slider-model.js';
import { resolveSliderTheme, SLIDER_STATES, type WarSliderResolvedTheme, type WarSliderState } from './slider-theme.js';
import type { WarSliderResizeMode } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';

/** Computes the isInteractionLocked value for the slider. */
export function isInteractionLockedState(host: SliderHost): boolean {
  return (
    host.disabled ||
    host.readOnly ||
    host.loading ||
    host.busy ||
    host.isSubmitting ||
    host.print
  );
}

/** Computes the effectiveSubmitAs value for the slider. */
export function getEffectiveSubmitAs(host: SliderHost): 'string' | 'number' | 'percentage' | 'json' {
  if (
    host.submitAs === 'number' ||
    host.submitAs === 'percentage' ||
    host.submitAs === 'json'
  ) {
    return host.submitAs;
  }
  return 'string';
}

/** Computes the effectiveValidateOn value for the slider. */
export function getEffectiveValidateOn(host: SliderHost): | 'blur' | 'change' | 'input' | 'submit' | 'always' {
  if (
    host.validateOn === 'change' ||
    host.validateOn === 'input' ||
    host.validateOn === 'submit' ||
    host.validateOn === 'always'
  ) {
    return host.validateOn;
  }
  return 'blur';
}

/** Computes the effectiveCommitOn value for the slider. */
export function getEffectiveCommitOn(host: SliderHost): 'change' | 'release' | 'immediate' {
  if (host.commitOn === 'release' || host.commitOn === 'immediate') {
    return host.commitOn;
  }
  return 'change';
}

/** Computes the isValueMissing value for the slider. */
export function isValueMissingState(host: SliderHost): boolean {
  if (!host.required || host.disabled) return false;
  return (
    !host.hasExplicitValue &&
    (host.defaultValue === null ||
      host.defaultValue === undefined ||
      host.defaultValue === '') &&
    (host.value === null || host.value === undefined || host.value === '')
  );
}

/** Computes the activeErrorMessages value for the slider. */
export function getActiveErrorMessages(host: SliderHost): string[] {
  const errors: string[] = [];
  if (host.error.trim()) {
    errors.push(host.error.trim());
  }
  if (host.customValidityMessage.trim()) {
    errors.push(host.customValidityMessage.trim());
  }
  if (host.invalidDataHint) {
    errors.push(host.invalidDataHint);
  }
  if (isValueMissingState(host)) {
    errors.push(host.getMessage('sliderRequired'));
  }
  for (const msg of host.validationErrorList) {
    if (msg && !errors.includes(msg)) errors.push(msg);
  }
  return errors;
}

/** Computes the activeWarningMessages value for the slider. */
export function getActiveWarningMessages(host: SliderHost): string[] {
  const warnings: string[] = [];
  const evalWarn = evaluateWarnCondition(
    host.warn,
    host.getValue(),
    host.internalRaw,
    host.warnMessage.trim() || host.getMessage('sliderWarningDefault'),
  );
  if (evalWarn.active && evalWarn.message) {
    warnings.push(evalWarn.message);
  }
  for (const msg of host.validationWarningList) {
    if (msg && !warnings.includes(msg)) warnings.push(msg);
  }
  return warnings;
}

/** Computes the shouldShowValidationErrors value for the slider. */
export function canShowValidationErrors(host: SliderHost): boolean {
  if (host.invalid || host.error.trim().length > 0) return true;
  if (host.isValidationShown) return true;
  const timing = getEffectiveValidateOn(host);
  if (timing === 'always') return true;
  if (timing === 'blur') return host.isTouched;
  if (timing === 'change') return host.isDirty;
  if (timing === 'input') return host.isDirty || host.hasExplicitValue;
  return false;
}

/** Computes the isCurrentlyInvalid value for the slider. */
export function isCurrentlyInvalidState(host: SliderHost): boolean {
  if (host.disabled) return false;
  if (host.invalid || host.error.trim().length > 0 || Boolean(host.invalidDataHint)) {
    return true;
  }
  if (!canShowValidationErrors(host)) return false;
  return getActiveErrorMessages(host).length > 0;
}

/** Computes the effectiveResizeMode value for the slider. */
export function getEffectiveResizeMode(host: SliderHost): WarSliderResizeMode {
  if (
    host.resizeMode === 'compact' ||
    host.resizeMode === 'minimal' ||
    host.resizeMode === 'full'
  ) {
    return host.resizeMode;
  }
  return 'auto';
}

/** Computes the effectiveSizeTier value for the slider. */
export function getEffectiveSizeTier(host: SliderHost): 'full' | 'compact' | 'minimal' {
  const mode = getEffectiveResizeMode(host);
  if (mode === 'minimal') return 'minimal';
  if (mode === 'compact') return 'compact';
  if (mode === 'full') return 'full';
  const width = host.containerWidth || host.trackWidth;
  const minSz =
    Number.isFinite(host.minSize) && host.minSize > 0 ? host.minSize : 160;
  const bp =
    Number.isFinite(host.compactBreakpoint) && host.compactBreakpoint > 0
      ? host.compactBreakpoint
      : 280;
  if (width > 0 && width <= minSz) return 'minimal';
  if (host.responsive && width > 0 && width < bp) return 'compact';
  return 'full';
}

/** Computes the isResponsiveCompact value for the slider. */
export function isResponsiveCompactState(host: SliderHost): boolean {
  const tier = getEffectiveSizeTier(host);
  return tier === 'compact' || tier === 'minimal';
}

/** Computes the effectiveDisplayAs value for the slider. */
export function getEffectiveDisplayAs(host: SliderHost): 'value' | 'percentage' | 'relative' {
  return host.displayAs === 'percentage' || host.displayAs === 'relative'
    ? host.displayAs
    : 'value';
}

/** Computes the effectiveTouchAction value for the slider. */
export function getEffectiveTouchAction(host: SliderHost): 'pan-y' | 'pan-x' | 'none' {
  if (
    host.touchAction === 'pan-y' ||
    host.touchAction === 'pan-x' ||
    host.touchAction === 'none'
  ) {
    return host.touchAction;
  }
  return getEffectiveOrientation(host) === 'vertical' ? 'pan-x' : 'pan-y';
}

/** Computes the effectiveWheelModifier value for the slider. */
export function getEffectiveWheelModifier(host: SliderHost): | 'none' | 'shift' | 'alt' | 'ctrl' | 'meta' {
  if (
    host.wheelModifier === 'none' ||
    host.wheelModifier === 'shift' ||
    host.wheelModifier === 'alt' ||
    host.wheelModifier === 'ctrl' ||
    host.wheelModifier === 'meta'
  ) {
    return host.wheelModifier;
  }
  return 'shift';
}

/** Computes the effectiveDebounce value for the slider. */
export function getEffectiveDebounce(host: SliderHost): number {
  return Number.isFinite(host.debounce) && host.debounce > 0
    ? Math.round(host.debounce)
    : 0;
}

/** Computes the isEmptyState value for the slider. */
export function isEmptyStateCheck(host: SliderHost): boolean {
  return (
    isNeutralUntouchedState(host) ||
    isValueMissingState(host) ||
    (Array.isArray(host.stops) && getNormalizedStops(host).length === 0) ||
    (!host.hasExplicitValue &&
      host.value === '' &&
      host.defaultValue === null &&
      !host.isDirty)
  );
}

/** Computes the activeStates value for the slider. */
export function getActiveStates(host: SliderHost): readonly WarSliderState[] {
  const active: Record<WarSliderState, boolean> = {
    hovered: host.isHovering,
    focused: host.isFocused,
    selected: host.selected,
    disabled: host.disabled,
    loading: host.loading || host.busy || host.isSubmitting || host.isValidating,
    empty: isEmptyStateCheck(host),
    pressed: host.isPressed,
    dragging: host.isDragging,
    readonly: host.readOnly,
    invalid: isCurrentlyInvalidState(host),
  };
  return SLIDER_STATES.filter((name) => active[name]);
}

/** Computes the resolvedTheme value for the slider. */
export function getResolvedTheme(host: SliderHost): WarSliderResolvedTheme {
  const view = host.ownerDocument.defaultView;
  const prefersDark =
    view?.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
  return resolveSliderTheme(host, host.theme ?? 'auto', prefersDark);
}
