import { i as e } from "./warui-features.mjs";
// packages/components/dist/components/button/features/haptic.js
function t(e) {
	e.haptic && e.ownerDocument.defaultView?.navigator.vibrate?.(10);
}
function n(t) {
	return e(t, "click"), {};
}
export { t as applyHaptic, n as createController };
