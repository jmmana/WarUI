/** Pending on submit (`pending-on-submit`): the button shows loading while its form submits. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import { watchForm } from './type.js';

/** Moves to loading on a submission through this button and to idle on reset. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  const listeners = {
    submit: () => {
      if (host.pendingOnSubmit && getButtonRuntime(host).submitting)
        host.setState('loading');
    },
    reset: () => {
      if (host.pendingOnSubmit) host.setState('idle');
    },
  };
  return {
    updated() {
      if (host.pendingOnSubmit) watchForm(host, 'pendingOnSubmit', listeners);
    },
    hostDisconnected() {
      watchForm(host, 'pendingOnSubmit', listeners);
    },
  };
}
