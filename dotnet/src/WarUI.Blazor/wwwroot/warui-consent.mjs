import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/signature-pad/features/consent.js
function t(t) {
	return e`<label part="consent"
    ><input
      type="checkbox"
      .checked=${t.consented}
      ?disabled=${t.readonly || t.effectivelyDisabled}
      @change=${(e) => t.consented = e.target.checked}
    />
    ${t.consent}</label
  >`;
}
export { t as render };
