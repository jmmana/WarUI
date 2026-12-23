import type { WarButton } from '../../components/button/war-button.js';
import { isDevMode } from '../../base/dev-warn.js';

/** True while development warnings are on for buttons. */
export function isButtonDevelopment(host: WarButton): boolean {
  return (host.constructor as typeof WarButton).development || isDevMode();
}
