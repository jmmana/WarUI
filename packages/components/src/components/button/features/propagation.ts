/** Event containment (`propagation="stop"`): press and click events stop at the button. */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

const EVENTS = ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup'];

/** Stops the propagation of press and click events while `propagation` is `stop`. */
export function createController(host: WarButton): WarFeatureController {
  const handleEvent = (event: Event) => {
    if (host.propagation === 'stop') event.stopPropagation();
  };
  return {
    hostConnected() {
      for (const type of EVENTS) host.addEventListener(type, handleEvent);
    },
    hostDisconnected() {
      for (const type of EVENTS) host.removeEventListener(type, handleEvent);
    },
  };
}
