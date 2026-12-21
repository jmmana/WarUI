import { html } from 'lit';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders the consent checkbox that must be ticked before signing. */
export function render(host: Host) {
  return html`<label part="consent"
    ><input
      type="checkbox"
      .checked=${host.consented}
      ?disabled=${host.readonly || host.effectivelyDisabled}
      @change=${(e: Event) => (host.consented = (e.target as HTMLInputElement).checked)}
    />
    ${host.consent}</label
  >`;
}
