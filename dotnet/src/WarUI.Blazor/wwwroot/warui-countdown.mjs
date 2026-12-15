import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/modal/features/countdown.js
var r = (e) => e, i = e`
  progress {
    width: 100%;
  }
`;
function a(e) {
	let t = r(e);
	clearInterval(t.ticking), t.ticking = void 0, t.held = !1;
}
function o(e) {
	let t = r(e);
	a(e), e.autoClose <= 0 || (t.left = e.autoClose, t.ticking = setInterval(() => {
		t.held || t.paused || e.ownerDocument.visibilityState === "hidden" || (t.left -= 250, t.left <= 0 ? (a(e), t.dismiss("timeout")) : t.requestUpdate());
	}, 250), t.requestUpdate());
}
function s(e, t) {
	e.noPauseOnHover || (r(e).held = t);
}
function c(e, t) {
	let n = r(e);
	n.ticking && (n.left += t, n.requestUpdate());
}
function l(e) {
	let i = r(e);
	if (e.autoClose <= 0 || !i.ticking) return n;
	let a = Math.ceil(i.left / 1e3);
	return t`<div class="hint" part="countdown">
    <span>${i.text("remaining", { count: a })}</span>
    <progress
      aria-label=${i.text("remaining", { count: a })}
      max=${e.autoClose}
      value=${Math.min(i.left, e.autoClose)}
    ></progress>
    <button type="button" @click=${() => i.extend()}>
      ${i.text("extend")}
    </button>
  </div>`;
}
export { c as extend, s as hold, l as render, o as startTimer, a as stopTimer, i as styles };
