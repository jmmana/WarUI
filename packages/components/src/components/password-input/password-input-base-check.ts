import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseActions } from './password-input-base-actions.js';

/** Timers and the breach check of the password input. */
export abstract class PasswordInputBaseCheck extends PasswordInputBaseActions {
  /** Runs the breach check for the current value and keeps only the latest result. @exception default-path */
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
