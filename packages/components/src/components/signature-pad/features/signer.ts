import { html, nothing } from 'lit';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders who signed and when for a read-only signature. */
export function render(host: Host) {
  return host.readonly && host.signer && host.signedAt
    ? html`<p part="signed">
        ${host.text('signatureSigned', { name: host.signer, date: host.format(new Date(host.signedAt)) })}
      </p>`
    : nothing;
}
