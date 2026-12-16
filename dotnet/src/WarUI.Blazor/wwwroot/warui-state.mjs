import { t as e } from "./warui-attributes.mjs";
import { i as t, n } from "./warui-features.mjs";
import { t as r } from "./warui-get-button-base.mjs";
import { t as i } from "./warui-get-button-runtime.mjs";
import { t as a } from "./warui-is-button-blocked.mjs";
import { t as o } from "./warui-is-button-busy.mjs";
import { t as s } from "./warui-is-hard-disabled.mjs";
import { t as c } from "./warui-is-soft-disabled.mjs";
import { t as l } from "./warui-get-button-state.mjs";
// packages/components/dist/functions/misc/resolve-button-state.js
function u(e) {
	return e.disabled ? "disabled" : e.softDisabled ? "soft-disabled" : e.loading ? "loading" : e.cooldown ? "cooldown" : e.feedback ? e.feedback : e.readOnly ? "readonly" : e.selected ? "selected" : "idle";
}
// packages/components/dist/components/button/features/state.js
function d(e) {
	let t = i(e), n = {
		disabled: s(e),
		softDisabled: c(e),
		loading: o(e),
		cooldown: !!t.cooling,
		feedback: t.feedback,
		readOnly: e.readOnly,
		selected: e.pressed === !0
	};
	return {
		...n,
		state: u(n),
		spinnerVisible: !!t.spinnerShown
	};
}
function f(e, t, r) {
	return n(e, "stateChange")?.emitStateChange(e, t, r) ?? !0;
}
function p(e, r, i, a) {
	let o = n(e, "feedback");
	return o ? o.applyFeedback(e, r, i, a) : (t(e, "feedback").then((t) => t?.applyFeedback(e, r, i, a)), !0);
}
function m(e, t) {
	return t === "success" || t === "error" ? p(e, t, "api", void 0) : f(e, t, "api") ? (n(e, "feedback")?.closeFeedback(e), l(e).isPending = t === "loading", t === "idle" && (e.loading = !1), !0) : !1;
}
function h(e) {
	let t = i(e);
	t.activation?.abort(), t.activation = void 0, n(e, "submitGuard")?.setSubmitted(e, !1), n(e, "loading")?.closeSpinnerTimer(e), l(e).isPending = !1, e.loading = !1, t.spinnerShown = !1, n(e, "feedback")?.closeFeedback(e), e.requestUpdate();
}
function g(t) {
	let n = r(t), i = d(t);
	e(n, "aria-busy", String(o(t))), e(n, "aria-disabled", String(a(t))), e(n, "data-state", i.state), e(t, "data-war-state", i.state);
}
function _(e) {
	return {
		willUpdate() {
			let t = l(e).requestedState;
			t !== void 0 && (l(e).requestedState = void 0, m(e, t));
		},
		updated() {
			g(e);
		}
	};
}
export { p as applyFeedbackSoon, h as applyReset, _ as createController, f as emitStateChange, d as getState, m as setState, g as syncStateAttributes };
