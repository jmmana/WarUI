import { i as e } from "./warui-features.mjs";
// packages/components/dist/components/button/features/defer-action.js
function t(e, t) {
	let n = e.ownerDocument.defaultView;
	!e.deferAction || !n ? t() : n.requestAnimationFrame(() => n.setTimeout(t));
}
function n(t) {
	return e(t, "click"), {};
}
export { n as createController, t as handleDeferredActivation };
