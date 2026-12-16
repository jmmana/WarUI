import type { WarButton } from '../../components/button/war-button.js';
import { getButtonState } from './get-button-state.js';

/** True while the button is loading or an activation is pending. */
export function isButtonBusy(host: WarButton): boolean {
  return host.loading || getButtonState(host).isPending;
}
