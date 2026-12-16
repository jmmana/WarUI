import { i as e } from "./warui-features.mjs";
import { syncFormListeners as t } from "./warui-type.mjs";
// packages/components/dist/components/button/features/submit-guard.js
var n = /* @__PURE__ */ new WeakSet();
function r(e) {
	return !e.submitGuard || e.type !== "submit" || !n.has(e) ? !1 : (e.onActivateIgnored?.({ reason: "submit-guard" }), !0);
}
function i(e, t) {
	t ? n.add(e) : n.delete(e);
}
function a(r) {
	e(r, "click");
	let a = {
		submit: () => n.add(r),
		reset: () => i(r, !1)
	};
	return {
		updated() {
			r.submitGuard && t(r, "submitGuard", a);
		},
		hostDisconnected() {
			t(r, "submitGuard", a);
		}
	};
}
export { a as createController, r as isSubmitBlocked, i as setSubmitted };
