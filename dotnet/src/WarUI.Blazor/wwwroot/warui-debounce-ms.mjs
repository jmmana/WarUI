import { a as e } from "./warui-features.mjs";
// packages/components/dist/components/button/features/debounce-ms.js
var t = /* @__PURE__ */ new WeakMap();
function n(e, n) {
	let { debounceMs: r, debounceMode: i } = e;
	if (!(r > 0)) {
		n();
		return;
	}
	let a = t.get(e);
	a || t.set(e, a = {});
	let o = a.timer === void 0;
	clearTimeout(a.timer), o && i !== "trailing" ? n() : i !== "leading" && (a.run = n), a.timer = setTimeout(() => {
		let e = a.run;
		a.timer = a.run = void 0, e?.();
	}, r);
}
function r(n) {
	return e(n, "click"), { hostDisconnected() {
		clearTimeout(t.get(n)?.timer), t.delete(n);
	} };
}
export { r as createController, n as handleDebouncedActivation };
