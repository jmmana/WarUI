import { a as e } from "./warui-features.mjs";
import { t } from "./warui-emit-button-event.mjs";
import { getState as n } from "./warui-state.mjs";
// packages/components/dist/components/button/features/state-change.js
function r(e, r, i) {
	let a = {
		from: n(e).state,
		to: r,
		source: i
	};
	return t(e, "before-state-change", a, { cancelable: !0 }) ? (queueMicrotask(() => t(e, "state-change", a)), !0) : !1;
}
function i(t) {
	return e(t, "state"), {};
}
export { i as createController, r as emitStateChange };
