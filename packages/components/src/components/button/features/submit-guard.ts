/** Submit guard (`submit-guard`): one successful, valid submission until the form resets. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';
import { syncFormListeners } from './type.js';

const SUBMITTED = new WeakSet<WarButton>();

/** True (and reported) when the form was already submitted through this button. */
export function isSubmitBlocked(host: WarButton): boolean {
  if (!host.submitGuard || host.type !== 'submit' || !SUBMITTED.has(host))
    return false;
  host.onActivateIgnored?.({ reason: 'submit-guard' });
  return true;
}

/** Records (true) or forgets (false) the submission; a form reset forgets it. */
export function setSubmitted(host: WarButton, isSubmitted: boolean): void {
  if (isSubmitted) SUBMITTED.add(host);
  else SUBMITTED.delete(host);
}

/** Records submissions and resets of the button's form. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  const listeners = {
    submit: () => SUBMITTED.add(host),
    reset: () => setSubmitted(host, false),
  };
  return {
    updated() {
      if (host.submitGuard) syncFormListeners(host, 'submitGuard', listeners);
    },
    hostDisconnected() {
      syncFormListeners(host, 'submitGuard', listeners);
    },
  };
}
