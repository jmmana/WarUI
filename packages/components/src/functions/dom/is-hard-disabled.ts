import type { WarButton } from '../../components/button/war-button.js';
import { getButtonState } from './get-button-state.js';

/** True when the button is disabled natively or by its form. */
export function isHardDisabled(host: WarButton): boolean {
  return host.disabled || getButtonState(host).isDisabledByForm;
}
