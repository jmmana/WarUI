import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/popover/features/picker.js
function n(n) {
	return n.picker === "none" ? t : e`<input
    part="picker"
    type=${n.picker}
    aria-label=${n.text("popoverValue")}
    .value=${n.value}
    @change=${(e) => {
		e.stopPropagation(), n.value = e.target.value, n.fire("change", { value: n.value });
	}}
  />`;
}
export { n as render };
