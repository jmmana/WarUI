/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html } from 'lit';

type Host = Record<string, any>;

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
