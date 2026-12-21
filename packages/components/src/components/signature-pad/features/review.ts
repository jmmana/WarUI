import { html, nothing } from 'lit';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders the accept and redo buttons shown before the signature is accepted. */
export function render(host: Host) {
  return !host.isEmpty() && !host.accepted
    ? html`<div class="toolbar" part="review">
        <button
          type="button"
          data-action="accept"
          @click=${() => host.accept()}
        >
          ${host.text('signatureAccept')}
        </button>
        <button type="button" @click=${() => host.clear()}>
          ${host.text('signatureRedoSign')}
        </button>
      </div>`
    : nothing;
}
