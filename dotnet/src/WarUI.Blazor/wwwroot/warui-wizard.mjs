import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/wizard.js
var n = (e) => e;
function r(e) {
	let t = n(e), r = e.querySelectorAll(`:scope > [slot="step-${e.step}"] :is(input, select, textarea)`);
	for (let e of r) if (!e.reportValidity()) return !1;
	return e.step >= e.steps.length - 1 ? (t.activate("finish"), !0) : (e.step++, t.errors = [], t.say(t.text("step", {
		step: e.step + 1,
		total: e.steps.length
	})), !0);
}
function i(e) {
	e.step > 0 && e.step--;
}
function a(a, o) {
	let s = n(a);
	return a.steps.length ? o === "body" ? e`<ol part="steps">
        ${a.steps.map((n, r) => e`<li aria-current=${r === a.step ? "step" : t}>
              ${n}
            </li>`)}
      </ol>
      <slot name="step-${a.step}"></slot>` : e`<button
      type="button"
      ?disabled=${a.step === 0}
      @click=${() => i(a)}
    >
      ${s.text("back")}
    </button>
    <button
      type="button"
      data-variant="primary"
      data-step-next
      ?disabled=${a.busy}
      @click=${() => r(a)}
    >
      ${s.text(a.step >= a.steps.length - 1 ? "finish" : "next")}
    </button>` : t;
}
export { i as back, r as next, a as render };
