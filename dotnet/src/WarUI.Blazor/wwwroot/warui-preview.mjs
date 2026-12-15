import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/radio-group/features/preview.js
var r = e`
  .state {
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-xs);
  }
`;
function i(e) {
	let r = e, i = r.selected, a = i?.preview;
	return t`
    ${r.preview ? t`<div class="state" part="preview" aria-live="polite">
          ${i && r.previewTemplate ? r.previewTemplate(i) : a ?? r.labelOf(i)}
        </div>` : n}
    ${r.summary || r.summaryTemplate ? t`<output part="summary" id="summary"
          >${r.summaryTemplate ? r.summaryTemplate(i) : i ? r.text("selected", { label: r.labelOf(i) }) : ""}</output
        >` : n}
  `;
}
export { i as render, r as styles };
