import type { SliderHost } from './slider-host.js';
import { handleClearScheduledInterval, handleClearScheduledTimeout } from './slider-clock.js';
import type { WarSliderRetryDetail } from './slider-event-types.js';
import { handleClearBoundaryError } from './slider-reliability-ops.js';
import { applyModelWithAdapter } from './slider-ssr.js';
import { handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { handleCancelDrag } from './slider-drag.js';
import { handleCancelHold } from './slider-optional-calls.js';

/* Teardown that must run whether or not the optional interaction code has loaded. */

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
