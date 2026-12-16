import type { WarSliderInteractionCause, WarSliderEventDetail, WarSliderInteractionDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes scheduleOrDispatchChange for the slider. */
export function emitOrScheduleChange(host: SliderHost, detail: WarSliderEventDetail): boolean {
  const delay = host.effectiveDebounce;
  if (delay <= 0) {
    const committed = host.dispatchSliderEvent('war-slider-change', detail);
    if (committed) {
      host.onChangeCommitted(detail);
    }
    return committed;
  }

  if (host.debounceTimer !== null) {
    host.clearScheduledTimeout(host.debounceTimer);
    host.debounceTimer = null;
  }

  const wasDebouncing = host.debouncing;
  host.pendingDebouncedDetail = detail;
  host.debouncing = true;
  host.syncHostAttrs();
  if (!wasDebouncing && host.isConnected) {
    host.enqueueAnnouncement('status', host.message('sliderDebouncing'));
  }

  host.debounceTimer = host.scheduleTimeout(() => {
    host.debounceTimer = null;
    const pending = host.pendingDebouncedDetail;
    host.pendingDebouncedDetail = null;
    host.debouncing = false;
    host.syncHostAttrs();
    if (pending) {
      const committed = host.dispatchSliderEvent('war-slider-change', pending);
      if (committed) {
        host.onChangeCommitted(pending);
        if (host.isConnected) {
          host.announceValueChangeIfEnabled();
        }
      }
    }
  }, delay);

  return true;
}

/** Executes onChangeCommitted for the slider. */
export function handleChangeCommitted(host: SliderHost, detail: WarSliderEventDetail): void {
  host.persistCurrentValue();
  if (detail.source === 'user') {
    const prevRaw =
      typeof detail.previousValue === 'number'
        ? detail.previousValue
        : host.parseExternalInput(detail.previousValue)?.raw ?? detail.rawValue;
    const interactionType = host.mapCauseToInteractionType(detail.cause);
    host.recordInteraction(
      interactionType,
      detail.value,
      detail.rawValue,
      detail.previousValue,
      detail.rawValue - prevRaw,
    );
  }
  host.stats.changes += 1;
  if (host.seek) {
    host.commitMediaSeek(detail.rawValue);
  }
  if (host.confirm && detail.source !== 'reset') {
    host.triggerDeviceConfirmation(detail);
  } else {
    host.confirmedRaw = detail.rawValue;
  }
  if (host.speed) {
    host.dispatchSpeedChange();
  }
  if (
    host.effectiveValidateOn === 'change' ||
    host.effectiveValidateOn === 'input' ||
    host.effectiveValidateOn === 'always'
  ) {
    void host.validate({ show: true, silent: true });
  }
}

/** Executes mapCauseToInteractionType for the slider. */
export function resolveInteractionType(host: SliderHost, cause?: WarSliderInteractionCause,): WarSliderInteractionDetail['type'] {
  switch (cause) {
    case 'pointer':
      return 'drag';
    case 'track':
      return 'track';
    case 'keyboard':
      return 'keyboard';
    case 'wheel':
      return 'wheel';
    case 'button':
      return 'button';
    case 'preset':
      return 'preset';
    case 'hold':
      return 'hold';
    case 'reset':
      return 'reset';
    default:
      return 'drag';
  }
}

/** Executes cancelDebounce for the slider. */
export function handleCancelDebounce(host: SliderHost): void {
  if (host.debounceTimer !== null) {
    host.clearScheduledTimeout(host.debounceTimer);
    host.debounceTimer = null;
  }
  host.pendingDebouncedDetail = null;
  if (host.debouncing) {
    host.debouncing = false;
    host.syncHostAttrs();
  }
}

/** Executes flushDebounce for the slider. */
export function handleFlushDebounce(host: SliderHost): boolean {
  if (host.debounceTimer === null || !host.pendingDebouncedDetail) {
    return false;
  }
  host.clearScheduledTimeout(host.debounceTimer);
  host.debounceTimer = null;
  const pending = host.pendingDebouncedDetail;
  host.pendingDebouncedDetail = null;
  host.debouncing = false;
  host.syncHostAttrs();
  const committed = host.dispatchSliderEvent('war-slider-change', pending);
  if (committed) {
    host.onChangeCommitted(pending);
  }
  return committed;
}

/** Executes markTouched for the slider. */
export function setTouchedState(host: SliderHost): void {
  if (host.isTouched) return;
  host.isTouched = true;
  host.syncHostAttrs();
  if (host.effectiveValidateOn === 'blur') {
    void host.validate({ show: true, silent: true });
  }
}

/** Executes markPristine for the slider. */
export function setPristineState(host: SliderHost): void {
  host.isDirty = false;
  host.isTouched = false;
  host.validationShown = false;
  host.syncHostAttrs();
}
