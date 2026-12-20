import { a as e } from "./warui-features.mjs";
import { t } from "./warui-emit-button-event.mjs";
import { t as n } from "./warui-get-button-runtime.mjs";
import { t as r } from "./warui-create-press-event.mjs";
// packages/components/dist/components/button/features/long-press-ms.js
var i = /* @__PURE__ */ new WeakMap();
function a(e, a) {
	e.longPressMs > 0 && i.set(e, setTimeout(() => {
		let i = n(e);
		i.swallowClick = !0;
		let o = r(i.pointerType ?? "virtual", a);
		e.onLongPress?.(o), t(e, "long-press", o);
	}, e.longPressMs));
}
function o(e) {
	clearTimeout(i.get(e));
}
function s(t) {
	return e(t, "click"), { hostDisconnected: () => o(t) };
}
export { s as createController, o as handleLongPressEnd, a as handleLongPressStart };
