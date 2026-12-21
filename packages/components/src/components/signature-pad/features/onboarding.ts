/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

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
