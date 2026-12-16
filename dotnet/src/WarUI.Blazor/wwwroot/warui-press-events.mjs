import { i as e } from "./warui-features.mjs";
import { t } from "./warui-emit-button-event.mjs";
// packages/components/dist/components/button/features/press-events.js
var n = {
	start: "onPressStart",
	up: "onPressUp",
	cancel: "onPressCancel",
	end: "onPressEnd"
};
function r(e, r, i) {
	e[n[r]]?.(i), t(e, `press-${r}`, i);
}
function i(t) {
	return e(t, "click"), {};
}
export { i as createController, r as emitPressEvent };
