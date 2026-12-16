import type { SliderHost } from './slider-host.js';

/** Executes flushPendingKeyRelease for the slider. */
export function handleFlushPendingKeyRelease(host: SliderHost): void {
  if (!host.keyReleasePending) return;
  const startRaw = host.keyReleaseStartRaw;
  const startExternal = host.keyReleaseStartExternal;
  host.keyReleasePending = false;
  const committed = host.scheduleOrDispatchChange({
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
    host.announceValueChangeIfEnabled();
  }
}

/** Executes onThumbKeyUp for the slider. */
export function handleThumbKeyUp(host: SliderHost, event: KeyboardEvent): void {
  host.syncKeyboardStepMode(event);

  if (
    host.holding &&
    host.holdSource === 'keyboard' &&
    (event.key === ' ' || event.key === 'Enter')
  ) {
    host.pressed = false;
    host.cancelHold(true);
    return;
  }

  host.flushPendingKeyRelease();
  host.finishKeyRepeat();
}

/** Executes finishKeyRepeat for the slider. */
export function handleFinishKeyRepeat(host: SliderHost): void {
  if (!host.keyRepeating) return;
  const startRaw = host.keyRepeatStartRaw;
  const startExternal = host.keyRepeatStartExternal;
  const wasChanged =
    host.keyRepeatChanged || host.internalRaw !== startRaw;

  host.keyRepeating = false;
  host.keyRepeatChanged = false;

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });

  if (wasChanged) {
    const committed = host.scheduleOrDispatchChange({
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
      host.announceValueChangeIfEnabled();
    }
  }
}
