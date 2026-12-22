import { handleEnqueueAnnouncement } from './slider-announce.js';
import { syncHostAttrs } from './slider-theming.js';
import { emitSliderEvent } from './slider-events.js';
import { getEffectiveValidateOn, getEffectiveDebounce } from './slider-validation-getters.js';
import type { WarSliderInteractionCause, WarSliderEventDetail, WarSliderInteractionDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleTriggerDeviceConfirmation } from './slider-streaming.js';
import { handleCommitMediaSeek } from './slider-media.js';
import { syncPersistedValue, updateInteractionStats } from './slider-persistence.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { emitSpeedChange } from './slider-modes.js';
import { handleClearScheduledTimeout, createScheduledTimeout } from './slider-clock.js';

/** Executes scheduleOrDispatchChange for the slider. */
export function emitOrScheduleChange(host: SliderHost, detail: WarSliderEventDetail): boolean {
  const delay = getEffectiveDebounce(host);
  if (delay <= 0) {
    const committed = emitSliderEvent(host, 'war-slider-change', detail);
    if (committed) {
      handleChangeCommitted(host, detail);
    }
    return committed;
  }

  if (host.debounceTimer !== null) {
    handleClearScheduledTimeout(host, host.debounceTimer);
    host.debounceTimer = null;
  }

  const wasDebouncing = host.isDebouncing;
  host.pendingDebouncedDetail = detail;
  host.isDebouncing = true;
  syncHostAttrs(host);
  if (!wasDebouncing && host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderDebouncing'));
  }

  host.debounceTimer = createScheduledTimeout(host, () => {
    host.debounceTimer = null;
    const pending = host.pendingDebouncedDetail;
    host.pendingDebouncedDetail = null;
    host.isDebouncing = false;
    syncHostAttrs(host);
    if (pending) {
      const committed = emitSliderEvent(host, 'war-slider-change', pending);
      if (committed) {
        handleChangeCommitted(host, pending);
        if (host.isConnected) {
          emitValueChangeAnnouncement(host);
        }
      }
    }
  }, delay);

  return true;
}

/** Executes onChangeCommitted for the slider. */
export function handleChangeCommitted(host: SliderHost, detail: WarSliderEventDetail): void {
  syncPersistedValue(host);
  if (detail.source === 'user') {
    const prevRaw =
      typeof detail.previousValue === 'number'
        ? detail.previousValue
        : host.parseExternalInput(detail.previousValue)?.raw ?? detail.rawValue;
    const interactionType = resolveInteractionType(host, detail.cause);
    updateInteractionStats(host, interactionType, detail.value, detail.rawValue, detail.previousValue, detail.rawValue - prevRaw);
  }
  host.stats.changes += 1;
  if (host.seek) {
    handleCommitMediaSeek(host, detail.rawValue);
  }
  if (host.confirm && detail.source !== 'reset') {
    handleTriggerDeviceConfirmation(host, detail);
  } else {
    host.confirmedRaw = detail.rawValue;
  }
  if (host.speed) {
    emitSpeedChange(host);
  }
  if (
    getEffectiveValidateOn(host) === 'change' ||
    getEffectiveValidateOn(host) === 'input' ||
    getEffectiveValidateOn(host) === 'always'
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
    handleClearScheduledTimeout(host, host.debounceTimer);
    host.debounceTimer = null;
  }
  host.pendingDebouncedDetail = null;
  if (host.isDebouncing) {
    host.isDebouncing = false;
    syncHostAttrs(host);
  }
}

/** Executes flushDebounce for the slider. */
export function handleFlushDebounce(host: SliderHost): boolean {
  if (host.debounceTimer === null || !host.pendingDebouncedDetail) {
    return false;
  }
  handleClearScheduledTimeout(host, host.debounceTimer);
  host.debounceTimer = null;
  const pending = host.pendingDebouncedDetail;
  host.pendingDebouncedDetail = null;
  host.isDebouncing = false;
  syncHostAttrs(host);
  const committed = emitSliderEvent(host, 'war-slider-change', pending);
  if (committed) {
    handleChangeCommitted(host, pending);
  }
  return committed;
}

/** Executes markTouched for the slider. */
export function setTouchedState(host: SliderHost): void {
  if (host.isTouched) return;
  host.isTouched = true;
  syncHostAttrs(host);
  if (getEffectiveValidateOn(host) === 'blur') {
    void host.validate({ show: true, silent: true });
  }
}

/** Executes markPristine for the slider. */
export function setPristineState(host: SliderHost): void {
  host.isDirty = false;
  host.isTouched = false;
  host.isValidationShown = false;
  syncHostAttrs(host);
}
