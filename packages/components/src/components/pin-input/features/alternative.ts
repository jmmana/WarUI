/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;

export function render(host: Host) {
  if (!host.alternative) return nothing;
  return html`<button
    part="alternative"
    type="button"
    ?disabled=${host.disabled || host.disabledByForm}
    @click=${() =>
      host.emit('alternative', { value: host.value })}
  >
    ${host.alternative}
  </button>`;
}
