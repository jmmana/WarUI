import type { WarButton } from '../../components/button/war-button.js';
import type { ButtonState } from '../../components/button/button-host.js';

/** Returns the private reactive state of a button. */
export function getButtonState(host: WarButton): ButtonState {
  return host as unknown as ButtonState;
}
