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
  if (Math.abs(host.wheelDeltaAcc) < threshold) return;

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
  if (!startAllowed) return;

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
        host.syncFormValue();
        host.syncHostAttrs();
        host.syncToLinked();
        host.requestUpdate();
      }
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
