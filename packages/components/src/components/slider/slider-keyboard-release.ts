import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { getEffectiveDebounce } from './slider-validation-getters.js';
import type { SliderHost } from './slider-host.js';
import { syncKeyboardStepMode } from './slider-keyboard.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { handleCancelHold } from './slider-optional-calls.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes flushPendingKeyRelease for the slider. */
export function handleFlushPendingKeyRelease(host: SliderHost): void {
  if (!host.isKeyReleasePending) return;
  const startRaw = host.keyReleaseStartRaw;
  const startExternal = host.keyReleaseStartExternal;
  host.isKeyReleasePending = false;
  const committed = emitOrScheduleChange(host, {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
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

/** Executes onThumbKeyUp for the slider. */
export function handleThumbKeyUp(host: SliderHost, event: KeyboardEvent): void {
  syncKeyboardStepMode(host, event);

  if (
    host.isHolding &&
    host.holdSource === 'keyboard' &&
    (event.key === ' ' || event.key === 'Enter')
  ) {
    host.isPressed = false;
    handleCancelHold(host, true);
    return;
  }

  handleFlushPendingKeyRelease(host);
  handleFinishKeyRepeat(host);
}

/** Executes finishKeyRepeat for the slider. */
export function handleFinishKeyRepeat(host: SliderHost): void {
  if (!host.isKeyRepeating) return;
  const startRaw = host.keyRepeatStartRaw;
  const startExternal = host.keyRepeatStartExternal;
  const wasChanged =
    host.isKeyRepeatChanged || host.internalRaw !== startRaw;

  host.isKeyRepeating = false;
  host.isKeyRepeatChanged = false;

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });

  if (wasChanged) {
    const committed = emitOrScheduleChange(host, {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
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
