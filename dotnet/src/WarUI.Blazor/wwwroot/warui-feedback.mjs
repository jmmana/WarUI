import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-features.mjs";
import { t as n } from "./warui-get-button-live-region.mjs";
import { t as r } from "./warui-get-button-runtime.mjs";
import { t as i } from "./warui-get-button-state.mjs";
import { t as a } from "./warui-get-button-string.mjs";
import { emitStateChange as o } from "./warui-state.mjs";
// packages/components/dist/components/button/features/feedback.js
var s = e`
  @layer war.components {
    [part='base'][data-state='success'] {
      outline: 2px solid var(--war-color-success);
    }

    [part='base'][data-state='error'] {
      outline: 2px dashed var(--war-color-danger);
    }
  }
`, c = /* @__PURE__ */ new WeakMap();
function l(e) {
	clearTimeout(c.get(e));
	let t = r(e);
	t.feedback = void 0, t.feedbackText = "", e.requestUpdate();
}
function u(e, t, n) {
	let r = e.copyText !== void 0;
	return t === "success" ? e.successText ?? (r ? a(e, "copied") : void 0) : typeof e.errorText == "function" ? e.errorText(n) : e.errorText ?? (r ? a(e, "copyFailed") : void 0);
}
function d(e, a, s, d) {
	if (!o(e, a, s)) return !1;
	clearTimeout(c.get(e));
	let f = r(e);
	i(e).isPending = !1, e.loading = !1, f.feedback = a;
	let p = u(e, a, d);
	return f.feedbackText = p ?? "", p && (t(e, "label"), n(e.ownerDocument, a === "error" ? "assertive" : "polite").textContent = p), e.feedbackDuration > 0 && c.set(e, setTimeout(() => {
		o(e, "idle", "timer") && l(e);
	}, e.feedbackDuration)), e.requestUpdate(), !0;
}
function f(e) {
	return t(e, "state"), { hostDisconnected() {
		clearTimeout(c.get(e));
	} };
}
export { d as applyFeedback, l as closeFeedback, f as createController, u as getFeedbackText, s as styles };
