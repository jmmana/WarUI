import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/pagination/features/jumper.js
function n(e, t, n) {
	let r = t.target;
	e.jumperInputMode === "numeric" && !n && (r.value = r.value.replace(/\P{Nd}/gu, "")), e.jumpValue = r.value, e.jumpError = "";
}
function r(n, r) {
	return n.jumperButton === "always" || n.jumperButton === "when-dirty" && n.jumpValue !== "" ? e`<button type="submit" ?disabled=${r}>${n.text("paginationGo")}</button>` : t;
}
function i(n) {
	return n.jumpError && n.jumperErrorDisplay === "inline" ? e`<span id="jump-error" part="error" role="alert">${n.jumpError}</span>` : t;
}
function a(a) {
	let o = a.jumperVariant === "stepper", s = !!(a.disabled || a.loading);
	return e`<slot name="jumper"
    ><form
      part="jumper"
      novalidate
      @submit=${(e) => {
		e.preventDefault(), a.jumperSubmitOn !== "blur" && a.jump();
	}}
    >
      <label
        ><span>${a.jumperLabel ?? a.text("paginationJump")}</span
        ><input
          type=${o ? "number" : "text"}
          min="1"
          max=${a.unknownTotal ? t : a.pageCount}
          inputmode="numeric"
          .value=${a.jumpValue}
          ?disabled=${s}
          aria-invalid=${a.jumpError ? "true" : "false"}
          aria-describedby=${a.jumpError ? "jump-error" : t}
          title=${a.jumperErrorDisplay === "tooltip" && a.jumpError ? a.jumpError : t}
          @input=${(e) => n(a, e, o)}
          @keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), a.jumperSubmitOn !== "blur" && a.jump());
	}}
          @blur=${() => {
		a.jumperSubmitOn !== "enter" && a.jump();
	}}
      /></label>
      ${r(a, s)}
      ${i(a)}
    </form></slot
  >`;
}
export { a as render };
