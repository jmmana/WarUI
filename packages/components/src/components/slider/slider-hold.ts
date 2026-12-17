import type { WarSliderRetryDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleClearBoundaryError } from './slider-reliability-ops.js';
import { applyModelWithAdapter } from './slider-ssr.js';
import { handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { emitHoldEvent } from './slider-events.js';
import {
  handleClearScheduledInterval,
  getCurrentTime,
  handleClearScheduledTimeout,
} from './slider-clock.js';
import { handleClearRepeatTimers } from './slider-buttons.js';
import { handleCancelDrag } from './slider-drag.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes startHold for the slider. */
export function handleStartHold(
  host: SliderHost,
  source: 'pointer' | 'keyboard',
  pointerId?: number,
  captureEl?: HTMLElement,
): void {
  if (host.isHolding || host.disabled || host.readOnly) return;

  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });
  if (!startAllowed) {
    host.isPressed = false;
    return;
  }

  handleStartHoldPart2(source, captureEl, pointerId, host);
}

/** Runs part 2 of handleStartHold, split out to keep each function short. */
function handleStartHoldPart2(
  source: 'pointer' | 'keyboard',
  captureEl: HTMLElement | undefined,
  pointerId: number | undefined,
  host: SliderHost,
) {
  if (source === 'pointer' && captureEl && pointerId !== undefined) {
    try {
      captureEl.setPointerCapture?.(pointerId);
    } catch {
      // Ignore capture errors in synthetic tests.
    }
  }

  const duration = Math.max(100, Number(host.holdDuration) || 1500);
  host.isHolding = true;
  host.holdSource = source;
  host.holdPointerId = pointerId ?? null;
  host.holdStartRaw = host.internalRaw;
  host.holdStartExternal = host.getValue();
  host.holdStartedAt = getCurrentTime(host);
  host.holdLastMilestone = 0;

  host.holdTimer = host.setScheduledInterval(() => {
    if (!host.isHolding || host.disabled || host.readOnly) {
      handleCancelHold(host, false);
      return;
    }
    const { min, max } = host.bounds;
    const elapsed = getCurrentTime(host) - host.holdStartedAt;
    const progress = Math.min(1, Math.max(0, elapsed / duration));
    const targetRaw = host.holdStartRaw + progress * (max - host.holdStartRaw);

    if (progress >= 1) {
      handleCompleteHold(host, max, elapsed);
      return;
    }

    handleStartHoldPart1(max, min, targetRaw, host);
  }, 16);
}

/** Runs part 1 of handleStartHold, split out to keep each function short. */
function handleStartHoldPart1(
  max: number,
  min: number,
  targetRaw: number,
  host: SliderHost,
) {
  const span = max - min;
  const pct = span > 0 ? Math.round(((targetRaw - min) / span) * 100) : 100;
  const milestone = Math.floor(pct / 25) * 25;
  if (
    milestone >= 25 &&
    milestone > host.holdLastMilestone &&
    milestone < 100
  ) {
    host.holdLastMilestone = milestone;
    if (host.isConnected) {
      host.handleAnnouncementEnqueue(
        'status',
        host.getMessage('sliderHoldProgress', { percent: milestone }),
      );
    }
  }

  host.applyRawChange(targetRaw, {
    programmatic: false,
    source: 'user',
    cause: 'hold',
    emitInput: true,
    emitChange: false,
    skipSnap: true,
    feedback: false,
  });
}

/** Executes completeHold for the slider. */
export function handleCompleteHold(
  host: SliderHost,
  maxRaw: number,
  elapsed: number,
): void {
  const { committed, startExternal } = handleCompleteHoldPart1(host, maxRaw);

  if (committed || host.controlled) {
    emitHoldEvent(host, 'war-slider-hold-complete', {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      duration: elapsed,
    });
    if (host.isConnected) {
      host.handleAnnouncementEnqueue(
        'status',
        host.getMessage('sliderHoldComplete', {
          value: host.getFormattedValue(true),
        }),
      );
    }
  }
}

/** Runs part 1 of handleCompleteHold, split out to keep each function short. */
function handleCompleteHoldPart1(host: SliderHost, maxRaw: number) {
  handleClearHoldTimer(host);
  const startExternal = host.holdStartExternal;
  host.isHolding = false;
  host.isPressed = false;
  host.holdSource = null;
  host.holdPointerId = null;

  host.applyRawChange(maxRaw, {
    programmatic: false,
    source: 'user',
    cause: 'hold',
    emitInput: true,
    emitChange: false,
    feedback: true,
  });

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  const committed = emitOrScheduleChange(host, {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });
  return { committed, startExternal };
}

/** Executes cancelHold for the slider. */
export function handleCancelHold(host: SliderHost, announce: boolean): void {
  if (!host.isHolding) return;
  handleClearHoldTimer(host);
  const elapsed = getCurrentTime(host) - host.holdStartedAt;
  const startRaw = host.holdStartRaw;
  const startExternal = host.holdStartExternal;

  host.isHolding = false;
  host.isPressed = false;
  host.holdSource = null;
  host.holdPointerId = null;

  if (host.holdResetOnRelease && !host.controlled) {
    host.internalRaw = startRaw;
    host.value = startExternal;
    host.syncFormValue();
    host.syncHostAttrs();
    host.syncToLinked();
    host.requestUpdate();
  }

  emitHoldEvent(host, 'war-slider-hold-cancel', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    duration: elapsed,
  });

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  if (announce && host.isConnected) {
    host.handleAnnouncementEnqueue(
      'status',
      host.getMessage('sliderHoldCanceled'),
    );
  }
}

/** Executes clearHoldTimer for the slider. */
export function handleClearHoldTimer(host: SliderHost): void {
  if (host.holdTimer !== null) {
    handleClearScheduledInterval(host, host.holdTimer);
    host.holdTimer = null;
  }
}

/** Executes cancelAllInteractions for the slider. */
export function handleCancelAllInteractions(host: SliderHost): void {
  handleCancelDrag(host);
  handleFinishKeyRepeat(host);
  handleClearRepeatTimers(host);
  host.buttonActiveDir = null;
  host.isButtonChanged = false;
  handleCancelHold(host, false);
  if (host.wheelResetTimer !== null) {
    handleClearScheduledTimeout(host, host.wheelResetTimer);
    host.wheelResetTimer = null;
  }
  host.wheelDeltaAcc = 0;
}

/** Executes retry for the slider. */
export function handleRetry(host: SliderHost): void {
  const failedSource = host.lastFailedSource;
  handleClearBoundaryError(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderRetryDetail>('war-slider-retry', {
      detail: { value: host.getValue(), rawValue: host.internalRaw },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.submitStatus === 'error' && typeof host.onSubmit === 'function') {
    void host.submit();
    return;
  }
  if (failedSource === 'adapter' && host.adapter && host.model !== undefined) {
    applyModelWithAdapter(host, host.model, false);
  } else {
    host.requestUpdate();
  }
}
