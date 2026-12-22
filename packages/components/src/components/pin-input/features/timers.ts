/** The resend and expiry countdowns. */
import type { ReactiveController } from 'lit';
import type { WarPinInputValueDetail } from '../pin-input-types.js';
import { getPinInputHost } from '../pin-input-host.js';
import { subscribePinInputTick } from '../pin-input-runtime.js';
import type { WarPinInput } from '../war-pin-input.js';

interface Emitter {
  emit(name: string, detail: WarPinInputValueDetail): void;
}

/** Counts down once a second until nothing is left. */
export function syncCountdownTimer(element: WarPinInput): void {
  const host = getPinInputHost(element);
  if (host.paused) return;
  if (host.resendLeft <= 0 && host.expiresLeft <= 0) return;
  const tick = (): void => {
    if (host.resendLeft > 0) host.resendLeft -= 1;
    if (host.expiresLeft > 0) {
      host.expiresLeft -= 1;
      if (host.expiresLeft === 0) {
        host.state = 'error';
        (element as unknown as Emitter).emit('expire', { value: host.value });
      }
    }
    if (host.resendLeft <= 0 && host.expiresLeft <= 0) host.endTimer();
  };
  const clock = host.clock;
  if (clock) {
    const handle = clock.setInterval(tick, 1000);
    host.stopTimer = () => clock.clearInterval(handle);
  } else host.stopTimer = subscribePinInputTick(tick);
}

/** Starts the countdowns that were already set when this code arrived. */
export function createController(element: WarPinInput): ReactiveController {
  return {
    hostConnected() {
      if (element.hasUpdated) getPinInputHost(element).syncCountdown();
    },
  };
}
