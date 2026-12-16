/** Submit guard (`submit-guard`): one successful, valid submission until the form resets. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';
import { watchForm } from './type.js';

const SUBMITTED = new WeakSet<WarButton>();

/** True (and reported) when the form was already submitted through this button. */
export function isSubmitBlocked(host: WarButton): boolean {
  if (!host.submitGuard || host.type !== 'submit' || !SUBMITTED.has(host))
    return false;
  host.onActivateIgnored?.({ reason: 'submit-guard' });
  return true;
}

/** Forgets the submission, as a form reset does. */
export function resetSubmitted(host: WarButton): void {
  SUBMITTED.delete(host);
}

/** Records submissions and resets of the button's form. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  const listeners = {
    submit: () => SUBMITTED.add(host),
    reset: () => resetSubmitted(host),
  };
  return {
    updated() {
      if (host.submitGuard) watchForm(host, 'submitGuard', listeners);
    },
    hostDisconnected() {
      watchForm(host, 'submitGuard', listeners);
    },
  };
}
