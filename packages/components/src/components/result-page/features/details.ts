import { css, html, nothing } from 'lit';
import type { WarResultPage } from '../war-result-page.js';

const on = css`:host(:not([unstyled]))`;

export const styles = css`
  ${on} pre {
    align-self: stretch;
    max-block-size: var(--war-resu-details-height, 16rem);
    margin: 0;
    padding: 0.75rem;
    overflow: auto;
    border: 1px solid var(--war-color-border-subtle, var(--war-color-border));
    border-radius: 0.5rem;
    font-family: var(--war-resu-mono-font, ui-monospace, monospace);
    font-size: 0.8125rem;
    text-align: left;
    white-space: pre-wrap;
  }
  @media print {
    .details-toggle {
      display: none !important;
    }
    ${on} pre.details[hidden] {
      display: block !important;
    }
    ${on} pre.details {
      max-block-size: none;
    }
  }
`;

/** The collapsible diagnostic text under the actions. */
export function render(
  host: WarResultPage,
  details: string,
  uid: string,
  label: string,
) {
  if (!details) return nothing;
  return html`<button
      type="button"
      class="details-toggle"
      part="details-toggle"
      data-war-details-toggle
      aria-expanded=${host.detailsExpanded ? 'true' : 'false'}
      aria-controls=${`${uid}-details`}
      @click=${() => host.toggleDetails()}
    >
      ${host.detailsLabel || label}
    </button>
    <pre
      class="details"
      part="details"
      id=${`${uid}-details`}
      dir="ltr"
      tabindex="0"
      ?hidden=${!host.detailsExpanded}
    >
${details}</pre
    >`;
}
