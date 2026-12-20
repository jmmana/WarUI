import { a as e } from "./warui-features.mjs";
import { t } from "./warui-get-button-runtime.mjs";
import { t as n } from "./warui-is-button-busy.mjs";
// packages/components/dist/components/button/features/icon-states.js
function r(e) {
	let r = e.iconStates, i = n(e) ? "loading" : t(e).feedback ?? (e.pressed ? "pressed" : "default");
	return r?.[i] ?? (e.pressed ? e.iconPressed : void 0) ?? r?.default;
}
function i(t) {
	return e(t, "icon"), {};
}
export { i as createController, r as getStateIcon };
