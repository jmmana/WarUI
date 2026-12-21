/* eslint-disable @typescript-eslint/no-explicit-any */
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
