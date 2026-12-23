import type * as Timers from './features/timers.js';
import type { WarPinInput } from './war-pin-input.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseApi } from './pin-input-base-api.js';

/** Resend and expiry timers of the pin input. */
export abstract class PinInputBaseTimers extends PinInputBaseApi {
  private syncCountdown(): void {
    this.endTimer();
    this.feature<typeof Timers>('timers')?.syncCountdownTimer(
      this as unknown as WarPinInput,
    );
  }


  private endTimer(): void {
    const host = getPinInputHost(this);
    host.stopTimer?.();
    host.stopTimer = undefined;
  }
}
