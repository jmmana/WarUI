/** Re-arm on re-enter (`rearm-on-reenter`): a press that left and came back with the button held resumes. */
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { applyBaseListeners, getButtonRuntime } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import type * as Click from './click.js';

/** Restarts the press when the pointer re-enters with the primary button down. */
export function handlePointerEnter(host: WarButton, event: PointerEvent): void {
  const runtime = getButtonRuntime(host);
  if (!runtime.outside || !host.rearmOnReenter || event.buttons !== 1) return;
  featureModule<typeof Click>(host, 'click')?.handlePressStart(
    host,
    runtime.pointerType ?? 'virtual',
    event,
  );
}

/** Loads activation and listens for the pointer coming back. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {
    updated() {
      applyBaseListeners(host, 'rearm', {
        pointerenter: (event) => handlePointerEnter(host, event as PointerEvent),
      });
    },
  };
}
