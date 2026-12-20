import type { WarPinInputValueDetail } from './pin-input-types.js';
import { subscribePinInputTick } from './pin-input-runtime.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseApi } from './pin-input-base-api.js';

/** Resend and expiry timers of the pin input. */
export abstract class PinInputBaseTimers extends PinInputBaseApi {
  private startTimer(): void {
    const host = getPinInputHost(this);
    this.endTimer();
    if (host.paused) return;
    if (host.resendLeft <= 0 && host.expiresLeft <= 0) return;
    const tick = (): void => {
      if (host.resendLeft > 0) host.resendLeft -= 1;
      if (host.expiresLeft > 0) {
        host.expiresLeft -= 1;
        if (host.expiresLeft === 0) {
          host.state = 'error';
          this.emit<WarPinInputValueDetail>('expire', { value: host.value });
        }
      }
      if (host.resendLeft <= 0 && host.expiresLeft <= 0) this.endTimer();
    };
    const clock = host.clock;
    if (clock) {
      const handle = clock.setInterval(tick, 1000);
      host.stopTimer = () => clock.clearInterval(handle);
    } else host.stopTimer = subscribePinInputTick(tick);
  }


  private endTimer(): void {
    const host = getPinInputHost(this);
    host.stopTimer?.();
    host.stopTimer = undefined;
  }
}
