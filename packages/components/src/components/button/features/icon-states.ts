/** Icons per state (`icon-states`, `icon-pressed`): default, pressed, loading, success, error. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime, isButtonBusy } from '../button-host.js';
import type { WarButton } from '../war-button.js';

/** The icon of the current state, if one is set. */
export function getStateIcon(host: WarButton): string | undefined {
  const states = host.iconStates;
  const key = isButtonBusy(host)
    ? 'loading'
    : (getButtonRuntime(host).feedback ?? (host.pressed ? 'pressed' : 'default'));
  return (
    states?.[key] ??
    (host.pressed ? host.iconPressed : undefined) ??
    states?.['default']
  );
}

/** Loads the icon feature that draws the state icons. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'icon');
  return {};
}
