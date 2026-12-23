/** Control reference (`controlRef`): hands the rendered control to a callback or `{ current }`. */
import type { WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

/** Assigns the control to a callback or ref object. */
export function applyControlRef(host: WarButton, element: HTMLElement | null): void {
  const ref = host.controlRef;
  if (typeof ref === 'function') ref(element);
  else if (ref) ref.current = element;
}

/** Assigns after every render and clears on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated: () => applyControlRef(host, host.control),
    hostDisconnected: () => applyControlRef(host, null),
  };
}
