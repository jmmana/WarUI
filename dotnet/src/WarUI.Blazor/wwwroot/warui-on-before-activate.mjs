import { i as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-runtime.mjs";
import { t as n } from "./warui-create-press-event.mjs";
import { t as r } from "./warui-emit-veto.mjs";
import { t as i } from "./warui-is-thenable.mjs";
// packages/components/dist/components/button/features/on-before-activate.js
function a(e, a, o) {
	let s = t(e), c = n(s.pointerType ?? "virtual", a), l = e.onBeforeActivate?.(c);
	if (c.defaultPrevented || l === !1) return r(e, c.defaultPrevented ? "prevented" : "false"), "rejected";
	if (!i(l)) return;
	let u = () => {
		s.checking = !1, e.requestUpdate();
	};
	return s.checking = !0, e.requestUpdate(), l.then((t) => {
		u(), t === !1 ? r(e, "false") : o();
	}, (t) => {
		u(), r(e, "rejected", t);
	}), "deferred";
}
function o(t) {
	return e(t, "click"), {};
}
export { o as createController, a as resolveBeforeActivate };
