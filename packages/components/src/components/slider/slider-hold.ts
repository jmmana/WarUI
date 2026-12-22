import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { getBounds } from './slider-option-getters.js';
import type { WarSliderRetryDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleClearBoundaryError } from './slider-reliability-ops.js';
import { applyModelWithAdapter } from './slider-ssr.js';
import { handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { emitHoldEvent, emitSliderEvent } from './slider-events.js';
import { handleClearScheduledInterval, getCurrentTime, handleClearScheduledTimeout, createScheduledInterval } from './slider-clock.js';
import { handleClearRepeatTimers } from './slider-buttons.js';
import { handleCancelDrag } from './slider-drag.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes startHold for the slider. */
export function handleStartHold(host: SliderHost, source: 'pointer' | 'keyboard', pointerId?: number, captureEl?: HTMLElement,): void {
  if (host.isHolding || host.disabled || host.readOnly) return;

  const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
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

  host.holdTimer = createScheduledInterval(host, createHoldTickHandler(host, duration), 16);
}

/** Creates the interval callback that advances a hold toward the maximum. */
function createHoldTickHandler(host: SliderHost, duration: number) {
  return () => {
    if (!host.isHolding || host.disabled || host.readOnly) {
      handleCancelHold(host, false);
      return;
    }
    const { min, max } = getBounds(host);
    const elapsed = getCurrentTime(host) - host.holdStartedAt;
    const progress = Math.min(1, Math.max(0, elapsed / duration));
    const targetRaw =
      host.holdStartRaw + progress * (max - host.holdStartRaw);

    if (progress >= 1) {
      handleCompleteHold(host, max, elapsed);
      return;
    }

    const span = max - min;
    const pct =
      span > 0 ? Math.round(((targetRaw - min) / span) * 100) : 100;
    const milestone = Math.floor(pct / 25) * 25;
    if (milestone >= 25 && milestone > host.holdLastMilestone && milestone < 100) {
      host.holdLastMilestone = milestone;
      if (host.isConnected) {
        handleEnqueueAnnouncement(host, 
          'status',
          host.getMessage('sliderHoldProgress', { percent: milestone }),
        );
      }
    }

    applyRawChange(host, targetRaw, {
      programmatic: false,
      source: 'user',
      cause: 'hold',
      emitInput: true,
      emitChange: false,
      skipSnap: true,
      feedback: false,
    });
  };
}

/** Executes completeHold for the slider. */
export function handleCompleteHold(host: SliderHost, maxRaw: number, elapsed: number): void {
  handleClearHoldTimer(host);
  const startExternal = host.holdStartExternal;
  host.isHolding = false;
  host.isPressed = false;
  host.holdSource = null;
  host.holdPointerId = null;

  applyRawChange(host, maxRaw, {
    programmatic: false,
    source: 'user',
    cause: 'hold',
    emitInput: true,
    emitChange: false,
    feedback: true,
  });

  emitSliderEvent(host, 'war-slider-input-end', {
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

  emitHoldCompletion(host, committed, startExternal, elapsed);
}

/** Emits the hold-complete event and announcement when the hold change was accepted. */
function emitHoldCompletion(host: SliderHost, committed: boolean, startExternal: string | number | Date, elapsed: number) {
  if (committed || host.controlled) {
    emitHoldEvent(host, 'war-slider-hold-complete', {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      duration: elapsed,
    });
    if (host.isConnected) {
      handleEnqueueAnnouncement(host, 
        'status',
        host.getMessage('sliderHoldComplete', {
          value: host.getFormattedValue(true),
        }),
      );
    }
  }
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
    syncFormValue(host);
    syncHostAttrs(host);
    syncToLinked(host);
    host.requestUpdate();
  }

  emitHoldEvent(host, 'war-slider-hold-cancel', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    duration: elapsed,
  });

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  if (announce && host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderHoldCanceled'));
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
