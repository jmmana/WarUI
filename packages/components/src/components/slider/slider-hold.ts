import type { WarSliderRetryDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes startHold for the slider. */
export function handleStartHold(host: SliderHost, source: 'pointer' | 'keyboard', pointerId?: number, captureEl?: HTMLElement,): void {
  if (host.holding || host.disabled || host.readOnly) return;

  const startAllowed = host.dispatchSliderEvent('war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });
  if (!startAllowed) {
    host.pressed = false;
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
  host.holding = true;
  host.holdSource = source;
  host.holdPointerId = pointerId ?? null;
  host.holdStartRaw = host.internalRaw;
  host.holdStartExternal = host.getValue();
  host.holdStartedAt = host.now();
  host.holdLastMilestone = 0;

  host.holdTimer = host.scheduleIntervalTimer(() => {
    if (!host.holding || host.disabled || host.readOnly) {
      host.cancelHold(false);
      return;
    }
    const { min, max } = host.bounds;
    const elapsed = host.now() - host.holdStartedAt;
    const progress = Math.min(1, Math.max(0, elapsed / duration));
    const targetRaw =
      host.holdStartRaw + progress * (max - host.holdStartRaw);

    if (progress >= 1) {
      host.completeHold(max, elapsed);
      return;
    }

    const span = max - min;
    const pct =
      span > 0 ? Math.round(((targetRaw - min) / span) * 100) : 100;
    const milestone = Math.floor(pct / 25) * 25;
    if (milestone >= 25 && milestone > host.holdLastMilestone && milestone < 100) {
      host.holdLastMilestone = milestone;
      if (host.isConnected) {
        host.enqueueAnnouncement(
          'status',
          host.message('sliderHoldProgress', { percent: milestone }),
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
  }, 16);
}

/** Executes completeHold for the slider. */
export function handleCompleteHold(host: SliderHost, maxRaw: number, elapsed: number): void {
  host.clearHoldTimer();
  const startExternal = host.holdStartExternal;
  host.holding = false;
  host.pressed = false;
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

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  const committed = host.scheduleOrDispatchChange({
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  if (committed || host.controlled) {
    host.dispatchHoldEvent('war-slider-hold-complete', {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      duration: elapsed,
    });
    if (host.isConnected) {
      host.enqueueAnnouncement(
        'status',
        host.message('sliderHoldComplete', {
          value: host.getFormattedValue(true),
        }),
      );
    }
  }
}

/** Executes cancelHold for the slider. */
export function handleCancelHold(host: SliderHost, announce: boolean): void {
  if (!host.holding) return;
  host.clearHoldTimer();
  const elapsed = host.now() - host.holdStartedAt;
  const startRaw = host.holdStartRaw;
  const startExternal = host.holdStartExternal;

  host.holding = false;
  host.pressed = false;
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

  host.dispatchHoldEvent('war-slider-hold-cancel', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    duration: elapsed,
  });

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'hold',
  });

  if (announce && host.isConnected) {
    host.enqueueAnnouncement('status', host.message('sliderHoldCanceled'));
  }
}

/** Executes clearHoldTimer for the slider. */
export function handleClearHoldTimer(host: SliderHost): void {
  if (host.holdTimer !== null) {
    host.clearScheduledInterval(host.holdTimer);
    host.holdTimer = null;
  }
}

/** Executes cancelAllInteractions for the slider. */
export function handleCancelAllInteractions(host: SliderHost): void {
  host.cancelDrag();
  host.finishKeyRepeat();
  host.clearRepeatTimers();
  host.buttonActiveDir = null;
  host.buttonChanged = false;
  host.cancelHold(false);
  if (host.wheelResetTimer !== null) {
    host.clearScheduledTimeout(host.wheelResetTimer);
    host.wheelResetTimer = null;
  }
  host.wheelDeltaAcc = 0;
}

/** Executes retry for the slider. */
export function handleRetry(host: SliderHost): void {
  const failedSource = host.lastFailedSource;
  host.clearBoundaryError();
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
    host.applyModelWithAdapter(host.model, false);
  } else {
    host.requestUpdate();
  }
}
