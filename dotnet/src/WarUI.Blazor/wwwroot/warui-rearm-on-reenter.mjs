import { i as e, n as t } from "./warui-features.mjs";
import { t as n } from "./warui-apply-base-listeners.mjs";
import { t as r } from "./warui-get-button-runtime.mjs";
// packages/components/dist/components/button/features/rearm-on-reenter.js
function i(e, n) {
	let i = r(e);
	i.outside && e.rearmOnReenter && n.buttons === 1 && t(e, "click")?.handlePressStart(e, i.pointerType ?? "virtual", n);
}
function a(t) {
	return e(t, "click"), { updated() {
		n(t, "rearm", { pointerenter: (e) => i(t, e) });
	} };
}
export { a as createController, i as handlePointerEnter };
