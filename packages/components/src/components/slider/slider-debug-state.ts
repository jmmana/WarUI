import { isCurrentlyInvalidState, isEmptyStateCheck } from './slider-validation-getters.js';
import { getEffectivePrecision, getEffectiveOrientation, getEffectiveStep } from './slider-scale-getters.js';
import { isPendingStatus, getBounds } from './slider-option-getters.js';
import { getEffectiveScale, getEffectiveType } from './slider-locale-props.js';
import { getEffectiveAnimate } from './slider-reliability-ops.js';
import { scaledValueToPercent, type WarSliderDebugState } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import { getCurrentTime } from './slider-clock.js';

/* Public debug state snapshot. */

/** Executes getState for the slider. */
export function getState(host: SliderHost): WarSliderDebugState {
  const { min, max } = getBounds(host);
  const pct = computeValuePercent(host, min, max);
  return {
    value: host.getValue(),
    rawValue: host.internalRaw,
    defaultValue: host.getDefaultValue(),
    min,
    max,
    step: getEffectiveStep(host),
    precision: getEffectivePrecision(host),
    percent: pct,
    type: getEffectiveType(host),
    scale: getEffectiveScale(host),
    orientation: getEffectiveOrientation(host),
    direction: host.resolvedDirection,
    disabled: host.disabled,
    readOnly: host.readOnly,
    controlled: host.controlled,
    dirty: host.isDirty,
    touched: host.isTouched,
    valid: !isCurrentlyInvalidState(host),
    invalid: isCurrentlyInvalidState(host),
    busy: host.isBusy,
    pending: isPendingStatus(host),
    dragging: host.isDragging,
    hovering: host.isHovering,
    pressed: host.isPressed,
    focused: host.isFocused,
    muted: host.muted,
    scheduleActive: host.isScheduleActive,
    stats: host.getStats(),
    loading: host.loading,
    errorState: host.errorState || host.boundaryErrorState !== null,
    empty: isEmptyStateCheck(host),
    paused: host.paused,
    animate: getEffectiveAnimate(host),
    locale: host.resolvedLocale,
    clockTime: getCurrentTime(host),
    eventLogCount: host.eventLogEntries.length,
    perf: host.getPerfMetrics(),
    dataSummary: host.getDataSummary(),
    lazyFeatures: { ...host.lazyFeatureStatuses },
  };
}

/** Computes the rounded percent position of the current value. */
function computeValuePercent(host: SliderHost, min: number, max: number) {
  return Math.round(
    scaledValueToPercent(
      host.internalRaw,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn
    ) * 100
  ) / 100;
}
