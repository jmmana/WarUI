/** The countdowns of a retry delay or a lock until a set time. */
import type { ReactiveController } from 'lit';
import type { WarPasswordInput } from '../war-password-input.js';
import { getPasswordInputHost } from '../password-input-host.js';

function syncLockTimers(element: WarPasswordInput): void {
  const host = getPasswordInputHost(element);
  clearInterval(host.countdown);
  clearTimeout(host.unlockTimer);
  if (host.waiting > 0)
    host.countdown = setInterval(() => {
      host.waiting--;
      if (host.waiting <= 0) clearInterval(host.countdown);
    }, 1000);
  const left = host.lockedUntil - host.now();
  if (left > 0 && left < 2 ** 31)
    host.unlockTimer = setTimeout(() => element.requestUpdate(), left);
}

/** Starts the countdowns again when the retry delay or the lock changes. */
export function createController(
  element: WarPasswordInput,
): ReactiveController {
  let retryAfter: number | undefined;
  let lockedUntil: number | undefined;
  return {
    hostConnected() {
      if (element.hasUpdated) syncLockTimers(element);
    },
    hostUpdated() {
      if (
        retryAfter === element.retryAfter &&
        lockedUntil === element.lockedUntil
      )
        return;
      retryAfter = element.retryAfter;
      lockedUntil = element.lockedUntil;
      syncLockTimers(element);
    },
  };
}
