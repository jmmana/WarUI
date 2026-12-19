import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseActions } from './password-input-base-actions.js';

/** Timers and the breach check of the password input. */
export abstract class PasswordInputBaseCheck extends PasswordInputBaseActions {
  private startTimers(): void {
    const host = getPasswordInputHost(this);
    clearInterval(host.countdown);
    clearTimeout(host.unlockTimer);
    if (host.waiting > 0)
      host.countdown = setInterval(() => {
        host.waiting--;
        if (host.waiting <= 0) clearInterval(host.countdown);
      }, 1000);
    const left = host.lockedUntil - host.now();
    if (left > 0 && left < 2 ** 31)
      host.unlockTimer = setTimeout(() => this.requestUpdate(), left);
  }


  private async runCheck(): Promise<void> {
    const host = getPasswordInputHost(this);
    const request = ++host.checkRequest;
    if (!host.breachCheck || !host.value) {
      host.check = 'idle';
      return;
    }
    host.check = 'checking';
    try {
      const found = await host.breachCheck(host.value);
      if (request === host.checkRequest) host.check = found ? 'found' : 'ok';
    } catch {
      if (request === host.checkRequest) host.check = 'failed';
    }
  }
}
