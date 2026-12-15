import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pin-input/features/alternative.js
function n(n) {
	return n.alternative ? e`<button
    part="alternative"
    type="button"
    ?disabled=${n.disabled || n.disabledByForm}
    @click=${() => n.emit("alternative", { value: n.value })}
  >
    ${n.alternative}
  </button>` : t;
}
export { n as render };
