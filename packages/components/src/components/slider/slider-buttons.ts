import { applyRawChange } from './slider-change.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { getEffectiveStep } from './slider-scale-getters.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectiveDebounce, isInteractionLockedState } from './slider-validation-getters.js';
import type { SliderHost } from './slider-host.js';
import { handleClearScheduledInterval, handleClearScheduledTimeout, createScheduledTimeout, createScheduledInterval } from './slider-clock.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes stepByButton for the slider. */
export function applyStepByButton(host: SliderHost, dir: -1 | 1): boolean {
  const { min, max } = getBounds(host);
  const next = host.internalRaw + dir * getEffectiveStep(host);
  const moved = applyRawChange(host, next, {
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
    handleClearRepeatTimers(host);
  }
  return moved;
}

/** Executes onStepButtonPointerDown for the slider. */
export function handleStepButtonPointerDown(host: SliderHost, dir: -1 | 1, event: PointerEvent): void {
  if (isInteractionLockedState(host)) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;

  const { min, max } = getBounds(host);
  if (
    (dir === -1 && host.internalRaw <= min) ||
    (dir === 1 && host.internalRaw >= max)
  ) {
    return;
  }

  const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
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

  applyPointerCapture(event);

  if (applyStepByButton(host, dir)) {
    host.isButtonChanged = true;
  }

  handleStartButtonRepeat(host, dir);
}

/** Captures the pointer on the pressed step button. */
function applyPointerCapture(event: PointerEvent) {
  const btn = event.currentTarget as HTMLElement;
  try {
    btn.setPointerCapture?.(event.pointerId);
  } catch {
    // Ignore capture errors in synthetic test environments.
  }
}

/** Starts the hold-to-repeat timers for a step button. */
function handleStartButtonRepeat(host: SliderHost, dir: -1 | 1) {
  if (host.repeat) {
    const delay = Math.max(50, Number(host.repeatDelay) || 400);
    const interval = Math.max(16, Number(host.repeatInterval) || 80);
    handleClearRepeatTimers(host);
    host.repeatDelayTimer = createScheduledTimeout(host, () => {
      host.repeatDelayTimer = null;
      host.repeatIntervalTimer = createScheduledInterval(host, () => {
        if (isInteractionLockedState(host) || host.buttonActiveDir !== dir) {
          handleFinishButtonRepeat(host);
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
  handleFinishButtonRepeat(host);
}

/** Executes onStepButtonClick for the slider. */
export function handleStepButtonClick(host: SliderHost, dir: -1 | 1): void {
  if (host.isButtonPointerHandled) {
    host.isButtonPointerHandled = false;
    return;
  }
  if (isInteractionLockedState(host)) return;
  const { min, max } = getBounds(host);
  if (
    (dir === -1 && host.internalRaw <= min) ||
    (dir === 1 && host.internalRaw >= max)
  ) {
    return;
  }

  const prevRaw = host.internalRaw;
  const prevExternal = host.getValue();
  const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
    value: prevExternal,
    rawValue: prevRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });
  if (!startAllowed) return;

  const moved = applyStepByButton(host, dir);

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  emitStepButtonCommit(host, moved, prevExternal, prevRaw);
}

/** Commits a clicked step-button change or rolls it back when the commit is rejected. */
function emitStepButtonCommit(host: SliderHost, moved: boolean, prevExternal: string | number | Date, prevRaw: number) {
  if (moved) {
    const committed = emitOrScheduleChange(host, {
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
      syncFormValue(host);
      syncHostAttrs(host);
      syncToLinked(host);
      host.requestUpdate();
    } else if (host.isConnected && getEffectiveDebounce(host) === 0) {
      emitValueChangeAnnouncement(host);
    }
  }
}

/** Executes clearRepeatTimers for the slider. */
export function handleClearRepeatTimers(host: SliderHost): void {
  if (host.repeatDelayTimer !== null) {
    handleClearScheduledTimeout(host, host.repeatDelayTimer);
    host.repeatDelayTimer = null;
  }
  if (host.repeatIntervalTimer !== null) {
    handleClearScheduledInterval(host, host.repeatIntervalTimer);
    host.repeatIntervalTimer = null;
  }
}

/** Executes finishButtonRepeat for the slider. */
export function handleFinishButtonRepeat(host: SliderHost): void {
  handleClearRepeatTimers(host);
  if (host.buttonActiveDir === null) return;

  const startRaw = host.buttonStartRaw;
  const startExternal = host.buttonStartExternal;
  const wasChanged = host.isButtonChanged || host.internalRaw !== startRaw;

  host.buttonActiveDir = null;
  host.isButtonChanged = false;

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'button',
  });

  if (wasChanged) {
    const committed = emitOrScheduleChange(host, {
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
      syncFormValue(host);
      syncHostAttrs(host);
      syncToLinked(host);
      host.requestUpdate();
    } else if (host.isConnected && getEffectiveDebounce(host) === 0) {
      emitValueChangeAnnouncement(host);
    }
  }
}
