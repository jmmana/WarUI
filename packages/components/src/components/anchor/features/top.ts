/** `back-to-top`: the button that goes back to the start. */
import { html, nothing } from 'lit';
import type { AnchorHost } from '../anchor-host.js';

export function render(host: AnchorHost): unknown {
  return host.backToTop
    ? html`<button
        type="button"
        part="top"
        @click=${() => void host.applyGlide(host.scroller, 0)}
      >
        ↑ ${host.getText('top')}
      </button>`
    : nothing;
}
