/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

/** Renders who signed and when for a read-only signature. */
export function render(host: Host) {
  return host.readonly && host.signer && host.signedAt
    ? html`<p part="signed">
        ${host.text('signatureSigned', { name: host.signer, date: host.format(new Date(host.signedAt)) })}
      </p>`
    : nothing;
}
