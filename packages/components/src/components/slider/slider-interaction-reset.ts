import type { SliderHost } from './slider-host.js';
import { handleClearScheduledInterval, handleClearScheduledTimeout } from './slider-clock.js';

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
