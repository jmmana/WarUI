/** Double-click guard (`double-click-guard`): drops a second activation within the window. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import { emitIgnored } from '../button-press.js';
import type { WarButton } from '../war-button.js';

/** True (and reported) when the last accepted activation is too recent. */
export function isRateLimited(host: WarButton): boolean {
  const since = Date.now() - (getButtonRuntime(host).lastAccepted ?? -Infinity);
  if (!(host.doubleClickGuard > 0 && since < host.doubleClickGuard)) return false;
  emitIgnored(host, 'double-click');
  return true;
}

/** Loads the activation feature this guard plugs into. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
