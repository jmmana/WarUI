import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import "./warui-logic.mjs";
// packages/components/dist/components/radio-group/features/other.js
function n(n) {
	let r = n;
	return r.allowOther && r.value === "__other__" ? e`<input
        class="other"
        type="text"
        aria-label=${r.text("otherInput")}
        .value=${r.otherText}
        ?readonly=${r.readOnly}
        ?disabled=${r.effectivelyDisabled}
        @change=${(e) => e.stopPropagation()}
        @input=${(e) => {
		r.otherText = e.target.value;
	}}
      />` : t;
}
export { n as render };
