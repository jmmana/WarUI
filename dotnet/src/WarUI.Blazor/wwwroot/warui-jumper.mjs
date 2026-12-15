import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/data-pager/features/jumper.js
function t(t, n) {
	let r = (n.pageCount ?? 1) - 1 + n.pageBase;
	return e`<span part="jumper" class="group"
    ><label
      >${t.text("pagerJumpLabel")}
      <input
        type="number"
        part="jump-input"
        min=${n.pageBase}
        max=${r}
        aria-invalid=${t.jumpInvalid ? "true" : "false"}
        @keydown=${(e) => {
		e.key === "Enter" && t.jump(e.target);
	}}
      /> </label
    ><button
      type="button"
      part="jump-go"
      @click=${(e) => t.jump(e.target.closest("[part~=\"jumper\"]").querySelector("input"))}
    >
      ${t.text("pagerJumpGo")}
    </button>
    ${t.jumpInvalid ? e`<span part="jump-error" role="alert"
            >${t.text("pagerJumpInvalid", {
		min: n.pageBase,
		max: r
	})}</span
          >` : ""}</span
  >`;
}
export { t as render };
