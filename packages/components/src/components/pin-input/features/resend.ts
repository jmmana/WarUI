/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;

export function render(host: Host) {
  if (!(host.resendIn > 0)) return nothing;
  return html`<button
    part="resend"
    type="button"
    ?disabled=${host.resendLeft > 0 || host.lockedOut || host.disabled}
    @click=${() => {
      host.emit('resend', { value: host.value });
      host.restartResend();
    }}
  >
    ${
      host.resendLeft > 0
        ? host.t('pinResendIn', { s: host.resendLeft })
        : host.t('pinResend')
    }
  </button>`;
}
