import type { SliderHost } from './slider-host.js';

/** Executes stepByButton for the slider. */
export function applyStepByButton(host: SliderHost, dir: -1 | 1): boolean {
  const { min, max } = host.bounds;
  const next = host.internalRaw + dir * host.effectiveStep;
  const moved = host.applyRawChange(next, {
    programmatic: false,
    source: 'user',
    cause: 'button',
    emitInput: true,
    emitChange: false,
    feedback: true,
  });
  if (
    (dir === -1 && host.internalRaw <= min) ||
    (dir === 1 && host.internalRaw >= max)
  ) {
    host.clearRepeatTimers();
  }
  return moved;
}

/** Executes onStepButtonPointerDown for the slider. */
export function handleStepButtonPointerDown(host: SliderHost, dir: -1 | 1, event: PointerEvent): void {
  if (host.isInteractionLocked) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;

  const { min, max } = host.bounds;
  if (
    (dir === -1 && host.internalRaw <= min) ||
    (dir === 1 && host.internalRaw >= max)
  ) {
    return;
  }

  const startAllowed = host.dispatchSliderEvent('war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause: 'button',
  });
  if (!startAllowed) return;

  host.buttonPointerHandled = true;
  host.buttonActiveDir = dir;
  host.buttonStartRaw = host.internalRaw;
  host.buttonStartExternal = host.getValue();
  host.buttonChanged = false;

  const btn = event.currentTarget as HTMLElement;
  try {
    btn.setPointerCapture?.(event.pointerId);
  } catch {
    // Ignore capture errors in synthetic test environments.
  }

  if (host.stepByButton(dir)) {
    host.buttonChanged = true;
  }

  if (host.repeat) {
    const delay = Math.max(50, Number(host.repeatDelay) || 400);
    const interval = Math.max(16, Number(host.repeatInterval) || 80);
    host.clearRepeatTimers();
    host.repeatDelayTimer = host.scheduleTimeout(() => {
      host.repeatDelayTimer = null;
      host.repeatIntervalTimer = host.scheduleIntervalTimer(() => {
        if (host.isInteractionLocked || host.buttonActiveDir !== dir) {
          host.finishButtonRepeat();
          return;
        }
        if (host.stepByButton(dir)) {
          host.buttonChanged = true;
        }
      }, interval);
    }, delay);
  }
}

/** Executes onStepButtonPointerUp for the slider. */
export function handleStepButtonPointerUp(host: SliderHost): void {
  host.finishButtonRepeat();
}

/** Executes onStepButtonClick for the slider. */
export function handleStepButtonClick(host: SliderHost, dir: -1 | 1): void {
  if (host.buttonPointerHandled) {
    host.buttonPointerHandled = false;
    return;
  }
  if (host.isInteractionLocked) return;
  const { min, max } = host.bounds;
  if (
    (dir === -1 && host.internalRaw <= min) ||
    (dir === 1 && host.internalRaw >= max)
  ) {
    return;
  }

  const prevRaw = host.internalRaw;
  const prevExternal = host.getValue();
  const startAllowed = host.dispatchSliderEvent('war-slider-input-start', {
    value: prevExternal,
    rawValue: prevRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });
  if (!startAllowed) return;

  const moved = host.stepByButton(dir);

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  if (moved) {
    const committed = host.scheduleOrDispatchChange({
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'button',
    });
    if (!committed && !host.controlled) {
      host.internalRaw = prevRaw;
      host.value = prevExternal;
      host.syncFormValue();
      host.syncHostAttrs();
      host.syncToLinked();
      host.requestUpdate();
    } else if (host.isConnected && host.effectiveDebounce === 0) {
      host.announceValueChangeIfEnabled();
    }
  }
}

/** Executes clearRepeatTimers for the slider. */
export function handleClearRepeatTimers(host: SliderHost): void {
  if (host.repeatDelayTimer !== null) {
    host.clearScheduledTimeout(host.repeatDelayTimer);
    host.repeatDelayTimer = null;
  }
  if (host.repeatIntervalTimer !== null) {
    host.clearScheduledInterval(host.repeatIntervalTimer);
    host.repeatIntervalTimer = null;
  }
}

/** Executes finishButtonRepeat for the slider. */
export function handleFinishButtonRepeat(host: SliderHost): void {
  host.clearRepeatTimers();
  if (host.buttonActiveDir === null) return;

  const startRaw = host.buttonStartRaw;
  const startExternal = host.buttonStartExternal;
  const wasChanged = host.buttonChanged || host.internalRaw !== startRaw;

  host.buttonActiveDir = null;
  host.buttonChanged = false;

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  if (wasChanged) {
    const committed = host.scheduleOrDispatchChange({
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'button',
    });
    if (!committed && !host.controlled) {
      host.internalRaw = startRaw;
      host.value = startExternal;
      host.syncFormValue();
      host.syncHostAttrs();
      host.syncToLinked();
      host.requestUpdate();
    } else if (host.isConnected && host.effectiveDebounce === 0) {
      host.announceValueChangeIfEnabled();
    }
  }
}
