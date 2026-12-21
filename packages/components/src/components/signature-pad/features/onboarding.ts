import { html, nothing } from 'lit';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders the onboarding hint with its dismiss button until it is dismissed. */
export function render(host: Host) {
  return host.hintDismissed
    ? nothing
    : html`<p part="hint" role="note">
        <slot name="hint">${host.text('signatureHint')}</slot>
        <button
          type="button"
          @click=${() => {
            host.hintDismissed = true;
            host.store(true, ':hint');
          }}
        >
          ${host.text('signatureGotIt')}
        </button>
      </p>`;
}
