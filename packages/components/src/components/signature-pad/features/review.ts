/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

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
