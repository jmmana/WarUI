/** The parts an attribute adds: confirm field, estimate, last use, remember, sign-in links and help. */
import type { WarPasswordInput } from '../war-password-input.js';
import {
  renderConfirm,
  renderEstimate,
  renderHelp,
  renderLastUsed,
  renderRemember,
  renderSignInLinks,
  type PasswordInputEmit,
} from '../password-input-extras.js';
import { getPasswordInputHost } from '../password-input-host.js';

export function render(
  element: WarPasswordInput,
  part: 'confirm' | 'estimate' | 'links',
  emit: PasswordInputEmit,
) {
  const host = getPasswordInputHost(element);
  if (part === 'confirm') return renderConfirm(host);
  if (part === 'estimate') return renderEstimate(host);
  return [
    renderLastUsed(host),
    renderRemember(host, emit),
    renderSignInLinks(host, emit),
    renderHelp(host),
  ];
}
