/** Cooldown: the button stays inert for `cooldown-ms` after an activation settles. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';

const COOLDOWN_TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();

/** Starts the cooldown after an activation. */
export function applyCooldown(host: WarButton): void {
  if (host.cooldownMs <= 0) return;
  clearTimeout(COOLDOWN_TIMERS.get(host));
  const runtime = getButtonRuntime(host);
  runtime.cooling = true;
  host.requestUpdate();
  COOLDOWN_TIMERS.set(
    host,
    setTimeout(() => {
      runtime.cooling = false;
      COOLDOWN_TIMERS.delete(host);
      host.requestUpdate();
    }, host.cooldownMs),
  );
}

/** Loads the state feature and ends the cooldown on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    hostDisconnected() {
      clearTimeout(COOLDOWN_TIMERS.get(host));
      COOLDOWN_TIMERS.delete(host);
      getButtonRuntime(host).cooling = false;
    },
  };
}
