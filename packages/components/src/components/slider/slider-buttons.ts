import type { SliderHost } from './slider-host.js';
import { handleClearScheduledInterval } from './slider-clock.js';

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
    host.closeRepeatTimers();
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

  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause: 'button',
  });
  if (!startAllowed) return;

  host.isButtonPointerHandled = true;
  host.buttonActiveDir = dir;
  host.buttonStartRaw = host.internalRaw;
  host.buttonStartExternal = host.getValue();
  host.isButtonChanged = false;

  const btn = event.currentTarget as HTMLElement;
  try {
    btn.setPointerCapture?.(event.pointerId);
  } catch {
    // Ignore capture errors in synthetic test environments.
  }

  if (applyStepByButton(host, dir)) {
    host.isButtonChanged = true;
  }

  if (host.repeat) {
    const delay = Math.max(50, Number(host.repeatDelay) || 400);
    const interval = Math.max(16, Number(host.repeatInterval) || 80);
    host.closeRepeatTimers();
    host.repeatDelayTimer = host.setScheduledTimeout(() => {
      host.repeatDelayTimer = null;
      host.repeatIntervalTimer = host.setScheduledInterval(() => {
        if (host.isInteractionLocked || host.buttonActiveDir !== dir) {
          host.handleFinishButtonRepeat();
          return;
        }
        if (applyStepByButton(host, dir)) {
          host.isButtonChanged = true;
        }
      }, interval);
    }, delay);
  }
}

/** Executes onStepButtonPointerUp for the slider. */
export function handleStepButtonPointerUp(host: SliderHost): void {
  host.handleFinishButtonRepeat();
}

/** Executes onStepButtonClick for the slider. */
export function handleStepButtonClick(host: SliderHost, dir: -1 | 1): void {
  if (host.isButtonPointerHandled) {
    host.isButtonPointerHandled = false;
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
  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: prevExternal,
    rawValue: prevRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });
  if (!startAllowed) return;

  const moved = applyStepByButton(host, dir);

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  if (moved) {
    const committed = host.handleScheduledChange({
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
      host.emitValueChangeAnnouncement();
    }
  }
}

/** Executes clearRepeatTimers for the slider. */
export function handleClearRepeatTimers(host: SliderHost): void {
  if (host.repeatDelayTimer !== null) {
    host.closeScheduledTimeout(host.repeatDelayTimer);
    host.repeatDelayTimer = null;
  }
  if (host.repeatIntervalTimer !== null) {
    handleClearScheduledInterval(host, host.repeatIntervalTimer);
    host.repeatIntervalTimer = null;
  }
}

/** Executes finishButtonRepeat for the slider. */
export function handleFinishButtonRepeat(host: SliderHost): void {
  host.closeRepeatTimers();
  if (host.buttonActiveDir === null) return;

  const startRaw = host.buttonStartRaw;
  const startExternal = host.buttonStartExternal;
  const wasChanged = host.isButtonChanged || host.internalRaw !== startRaw;

  host.buttonActiveDir = null;
  host.isButtonChanged = false;

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  if (wasChanged) {
    const committed = host.handleScheduledChange({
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
      host.emitValueChangeAnnouncement();
    }
  }
}
