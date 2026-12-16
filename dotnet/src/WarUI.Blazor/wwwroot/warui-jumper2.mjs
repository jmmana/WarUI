import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pagination/features/jumper.js
function n(n) {
	let r = n.jumperVariant === "stepper", i = n.jumperButton === "always" || n.jumperButton === "when-dirty" && n.jumpValue !== "", a = n.disabled || n.loading;
	return e`<slot name="jumper"
    ><form
      part="jumper"
      novalidate
      @submit=${(e) => {
		e.preventDefault(), n.jumperSubmitOn !== "blur" && n.jump();
	}}
    >
      <label
        ><span>${n.jumperLabel ?? n.text("paginationJump")}</span
        ><input
          type=${r ? "number" : "text"}
          min="1"
          max=${n.unknownTotal ? t : n.pageCount}
          inputmode="numeric"
          .value=${n.jumpValue}
          ?disabled=${a}
          aria-invalid=${n.jumpError ? "true" : "false"}
          aria-describedby=${n.jumpError ? "jump-error" : t}
          title=${n.jumperErrorDisplay === "tooltip" && n.jumpError ? n.jumpError : t}
          @input=${(e) => {
		let t = e.target;
		n.jumperInputMode === "numeric" && !r && (t.value = t.value.replace(/\P{Nd}/gu, "")), n.jumpValue = t.value, n.jumpError = "";
	}}
          @keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), n.jumperSubmitOn !== "blur" && n.jump());
	}}
          @blur=${() => {
		n.jumperSubmitOn !== "enter" && n.jump();
	}}
      /></label>
      ${i ? e`<button type="submit" ?disabled=${a}>
              ${n.text("paginationGo")}
            </button>` : t}
      ${n.jumpError && n.jumperErrorDisplay === "inline" ? e`<span id="jump-error" part="error" role="alert"
              >${n.jumpError}</span
            >` : t}
    </form></slot
  >`;
}
export { n as render };
