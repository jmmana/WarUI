import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/result-page/features/details.js
var r = e`:host(:not([unstyled]))`, i = e`
  ${r} pre {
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
    ${r} pre.details[hidden] {
      display: block !important;
    }
    ${r} pre.details {
      max-block-size: none;
    }
  }
`;
function a(e, r, i, a) {
	return r ? t`<button
      type="button"
      class="details-toggle"
      part="details-toggle"
      data-war-details-toggle
      aria-expanded=${e.detailsExpanded ? "true" : "false"}
      aria-controls=${`${i}-details`}
      @click=${() => e.toggleDetails()}
    >
      ${e.detailsLabel || a}
    </button>
    <pre
      class="details"
      part="details"
      id=${`${i}-details`}
      dir="ltr"
      tabindex="0"
      ?hidden=${!e.detailsExpanded}
    >
${r}</pre
    >` : n;
}
export { a as render, i as styles };
