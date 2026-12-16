/** Throttle (`throttle-ms`): at most one activation per interval. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import { emitIgnored } from '../button-press.js';
import type { WarButton } from '../war-button.js';

/** True (and reported) while the throttle interval since the last activation runs. */
export function isRateLimited(host: WarButton): boolean {
  const since = Date.now() - (getButtonRuntime(host).lastAccepted ?? -Infinity);
  if (!(host.throttleMs > 0 && since < host.throttleMs)) return false;
  emitIgnored(host, 'throttle');
  return true;
}

/** Loads the activation feature this guard plugs into. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
