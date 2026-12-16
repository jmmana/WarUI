/** Haptic feedback (`haptic`): a short vibration when an activation is accepted. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Vibrates briefly where the device supports it. */
export function applyHaptic(host: WarButton): void {
  if (host.haptic) host.ownerDocument.defaultView?.navigator.vibrate?.(10);
}

/** Loads the activation feature this feedback plugs into. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
