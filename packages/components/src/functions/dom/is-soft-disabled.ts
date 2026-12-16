import type { WarButton } from '../../components/button/war-button.js';

/** True when the button stays focusable but blocks activation. */
export function isSoftDisabled(host: WarButton): boolean {
  return host.softDisabled || host.focusableWhenDisabled;
}
