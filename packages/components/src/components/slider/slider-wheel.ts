import { applyRawChange } from './slider-change.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { isVisuallyReversedState } from './slider-locale-props.js';
import { getEffectiveFineStep, getEffectiveCoarseStep, getEffectiveStep } from './slider-scale-getters.js';
import { getEffectiveWheelModifier, getEffectiveDebounce, isInteractionLockedState } from './slider-validation-getters.js';
import { matchesWheelModifier, normalizeWheelDelta } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { emitOrScheduleChange } from './slider-commit.js';
import { getShadowActiveElement, getActiveRenderRoot } from './slider-observers.js';
import { handleClearScheduledTimeout, createScheduledTimeout } from './slider-clock.js';

/** Executes isEventInsideBase for the slider. */
export function isEventInsideBase(host: SliderHost, event: Event): boolean {
  const base = getActiveRenderRoot(host)?.querySelector('.base');
  return base ? event.composedPath().includes(base) : false;
}

/** Handles onHostWheel event on the slider host. */
export function handleHostWheel(host: SliderHost, event: WheelEvent): void {
  if (!host.wheel || isInteractionLockedState(host) || host.holdToFill) {
    return;
  }
  const modifier = getEffectiveWheelModifier(host);
  if (!matchesWheelModifier(event, modifier)) {
    return;
  }
  if (handleWheelOutsideTarget(host, event)) return;

  const delta = normalizeWheelDelta(event, isVisuallyReversedState(host));
  if (delta === 0) return;

  event.preventDefault();

  host.wheelDeltaAcc += delta;
  handleScheduleWheelReset(host);

  const threshold = 12;
  if (Math.abs(host.wheelDeltaAcc) < threshold) return;

  const steps = Math.trunc(host.wheelDeltaAcc / threshold);
  host.wheelDeltaAcc -= steps * threshold;

  const { useFine, stepSize } = computeWheelStepModifiers(host, modifier, event);

  const prevExternal = host.getValue();
  const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
    value: prevExternal,
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'wheel',
  });
  if (!startAllowed) return;

  const moved = applyWheelSteps(host, steps, stepSize, useFine, prevExternal);

  emitWheelCommit(host, moved, prevExternal);
}

/** Ignores wheel events when the slider is neither focused nor hovered; true when ignored. */
function handleWheelOutsideTarget(host: SliderHost, event: WheelEvent): boolean {
  if (
    !host.isFocused &&
    !host.isHovering &&
    !getShadowActiveElement(host) &&
    !isEventInsideBase(host, event)
  ) {
    return true;
  }
  return false;
}

/** Restarts the timer that clears the accumulated wheel delta. */
function handleScheduleWheelReset(host: SliderHost) {
  if (host.wheelResetTimer !== null) {
    handleClearScheduledTimeout(host, host.wheelResetTimer);
  }
  host.wheelResetTimer = createScheduledTimeout(host, () => {
    host.wheelDeltaAcc = 0;
    host.wheelResetTimer = null;
  }, 150);
}

/** Computes the fine modifier and step size for a wheel gesture. */
function computeWheelStepModifiers(host: SliderHost, modifier: "none" | "shift" | "alt" | "ctrl" | "meta", event: WheelEvent) {
  const useFine = modifier !== 'alt' && event.altKey;
  const useCoarse = modifier !== 'shift' && !useFine && event.shiftKey;
  const stepSize = useFine
    ? getEffectiveFineStep(host)
    : useCoarse
      ? getEffectiveCoarseStep(host)
      : getEffectiveStep(host);
  return { useFine, stepSize };
}

/** Applies the accumulated wheel steps and closes the input interaction. */
function applyWheelSteps(host: SliderHost, steps: number, stepSize: number, useFine: boolean, prevExternal: string | number | Date) {
  const moved = applyRawChange(host, host.internalRaw + steps * stepSize, {
    programmatic: false,
    source: 'user',
    cause: 'wheel',
    emitInput: true,
    emitChange: false,
    stepOverride: useFine ? stepSize : undefined,
    feedback: true,
  });

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'wheel',
  });
  return moved;
}

/** Commits a wheel change or rolls it back when the commit is rejected. */
function emitWheelCommit(host: SliderHost, moved: boolean, prevExternal: string | number | Date) {
  if (moved) {
    const committed = emitOrScheduleChange(host, {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'wheel',
    });
    if (!committed && !host.controlled) {
      const parsedPrev = host.parseExternalInput(prevExternal);
      if (parsedPrev) {
        host.internalRaw = parsedPrev.raw;
        host.value = prevExternal;
        syncFormValue(host);
        syncHostAttrs(host);
        syncToLinked(host);
        host.requestUpdate();
      }
      return;
    }
    if (host.isConnected && getEffectiveDebounce(host) === 0) {
      emitValueChangeAnnouncement(host);
    }
  } else if (host.pendingStreamRaw !== null && !host.controlled) {
    const deferred = host.pendingStreamRaw;
    host.pendingStreamRaw = null;
    applyStreamRaw(host, deferred);
  }
}
