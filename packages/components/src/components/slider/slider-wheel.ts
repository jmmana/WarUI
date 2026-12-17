import { matchesWheelModifier, normalizeWheelDelta } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { emitOrScheduleChange } from './slider-commit.js';
import { getShadowActiveElement } from './slider-observers.js';
import { handleClearScheduledTimeout } from './slider-clock.js';

/** Executes isEventInsideBase for the slider. */
export function isEventInsideBase(host: SliderHost, event: Event): boolean {
  const base = host.activeRenderRoot?.querySelector('.base');
  return base ? event.composedPath().includes(base) : false;
}

/** Handles onHostWheel event on the slider host. */
export function handleHostWheel(host: SliderHost, event: WheelEvent): void {
  if (!host.wheel || host.isInteractionLocked || host.holdToFill) {
    return;
  }
  const modifier = host.effectiveWheelModifier;
  if (!matchesWheelModifier(event, modifier)) {
    return;
  }
  if (
    !host.isFocused &&
    !host.isHovering &&
    !getShadowActiveElement(host) &&
    !isEventInsideBase(host, event)
  ) {
    return;
  }

  const delta = normalizeWheelDelta(event, host.isVisuallyReversed);
  if (delta === 0) return;

  const threshold = handleHostWheelPart3(event, host, delta);
  if (Math.abs(host.wheelDeltaAcc) < threshold) return;

  const { startAllowed, steps, stepSize, useFine, prevExternal } =
    handleHostWheelPart1(host, threshold, modifier, event);
  if (!startAllowed) return;

  const moved = handleHostWheelPart7(
    host,
    steps,
    stepSize,
    useFine,
    prevExternal,
  );

  if (moved) {
    const committed = handleHostWheelPart5(host, prevExternal);
    if (!committed && !host.controlled) {
      handleHostWheelPart4(host, prevExternal);
      return;
    }
    if (host.isConnected && host.effectiveDebounce === 0) {
      emitValueChangeAnnouncement(host);
    }
  } else if (host.pendingStreamRaw !== null && !host.controlled) {
    const deferred = host.pendingStreamRaw;
    host.pendingStreamRaw = null;
    applyStreamRaw(host, deferred);
  }
}

/** Runs part 7 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart7(
  host: SliderHost,
  steps: number,
  stepSize: number,
  useFine: boolean,
  prevExternal: string | number | Date,
) {
  return handleHostWheelPart6(host, steps, stepSize, useFine, prevExternal);
}

/** Runs part 6 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart6(
  host: SliderHost,
  steps: number,
  stepSize: number,
  useFine: boolean,
  prevExternal: string | number | Date,
) {
  return handleHostWheelPart2(host, steps, stepSize, useFine, prevExternal);
}

/** Runs part 5 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart5(
  host: SliderHost,
  prevExternal: string | number | Date,
) {
  return emitOrScheduleChange(host, {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'wheel',
  });
}

/** Runs part 4 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart4(
  host: SliderHost,
  prevExternal: string | number | Date,
) {
  const parsedPrev = host.parseExternalInput(prevExternal);
  if (parsedPrev) {
    host.internalRaw = parsedPrev.raw;
    host.value = prevExternal;
    host.syncFormValue();
    host.syncHostAttrs();
    host.syncToLinked();
    host.requestUpdate();
  }
}

/** Runs part 3 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart3(
  event: WheelEvent,
  host: SliderHost,
  delta: number,
) {
  event.preventDefault();

  host.wheelDeltaAcc += delta;
  if (host.wheelResetTimer !== null) {
    handleClearScheduledTimeout(host, host.wheelResetTimer);
  }
  host.wheelResetTimer = host.setScheduledTimeout(() => {
    host.wheelDeltaAcc = 0;
    host.wheelResetTimer = null;
  }, 150);

  const threshold = 12;
  return threshold;
}

/** Runs part 2 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart2(
  host: SliderHost,
  steps: number,
  stepSize: number,
  useFine: boolean,
  prevExternal: string | number | Date,
) {
  const moved = host.applyRawChange(host.internalRaw + steps * stepSize, {
    programmatic: false,
    source: 'user',
    cause: 'wheel',
    emitInput: true,
    emitChange: false,
    stepOverride: useFine ? stepSize : undefined,
    feedback: true,
  });

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'wheel',
  });
  return moved;
}

/** Runs part 1 of handleHostWheel, split out to keep each function short. */
function handleHostWheelPart1(
  host: SliderHost,
  threshold: number,
  modifier: 'alt' | 'shift' | 'none' | 'ctrl' | 'meta',
  event: WheelEvent,
) {
  const steps = Math.trunc(host.wheelDeltaAcc / threshold);
  host.wheelDeltaAcc -= steps * threshold;

  const useFine = modifier !== 'alt' && event.altKey;
  const useCoarse = modifier !== 'shift' && !useFine && event.shiftKey;
  const stepSize = useFine
    ? host.effectiveFineStep
    : useCoarse
      ? host.effectiveCoarseStep
      : host.effectiveStep;

  const prevExternal = host.getValue();
  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: prevExternal,
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'wheel',
  });
  return { startAllowed, steps, stepSize, useFine, prevExternal };
}
