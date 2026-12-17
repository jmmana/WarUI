import type { SliderHost } from './slider-host.js';
import { syncKeyboardStepMode } from './slider-keyboard.js';

/** Executes flushPendingKeyRelease for the slider. */
export function handleFlushPendingKeyRelease(host: SliderHost): void {
  if (!host.isKeyReleasePending) return;
  const startRaw = host.keyReleaseStartRaw;
  const startExternal = host.keyReleaseStartExternal;
  host.isKeyReleasePending = false;
  const committed = host.handleScheduledChange({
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
    host.syncFormValue();
    host.syncHostAttrs();
    host.syncToLinked();
    host.requestUpdate();
  } else if (host.isConnected && host.effectiveDebounce === 0) {
    host.emitValueChangeAnnouncement();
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
    host.closeHold(true);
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

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });

  if (wasChanged) {
    const committed = host.handleScheduledChange({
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
      host.syncFormValue();
      host.syncHostAttrs();
      host.syncToLinked();
      host.requestUpdate();
    } else if (host.isConnected && host.effectiveDebounce === 0) {
      host.emitValueChangeAnnouncement();
    }
  }
}
