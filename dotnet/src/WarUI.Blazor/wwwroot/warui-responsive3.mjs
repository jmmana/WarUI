import { c as e, o as t } from "./warui-skeleton-loading.mjs";
// packages/components/dist/components/skeleton/features/responsive.js
var n = /* @__PURE__ */ new WeakMap(), r = (e) => e.getBoundingClientRect?.().width ?? 0, i = (e) => {
	let t = e.containerWidth;
	return t > 0 ? t : globalThis.innerWidth ?? 0;
};
function a(n, r) {
	let a = t(n.responsiveLines);
	return a ? e(a, i(n), r) : r;
}
function o(e) {
	let i = e;
	if (!(e.isConnected && t(e.responsiveLines) !== void 0)) return s(e);
	if (n.get(e)) return;
	let a = {};
	n.set(e, a), i.containerWidth = r(e);
	let o = globalThis.ResizeObserver;
	if (typeof o == "function") try {
		a.observer = new o((e) => {
			let t = e[e.length - 1]?.contentRect.width;
			typeof t == "number" && (i.containerWidth = t);
		}), a.observer.observe(e);
		return;
	} catch {
		a.observer = void 0;
	}
	a.onResize = () => {
		i.containerWidth = r(e);
	}, globalThis.addEventListener?.("resize", a.onResize);
}
function s(e) {
	let t = n.get(e);
	t && (t.observer?.disconnect(), t.onResize && globalThis.removeEventListener?.("resize", t.onResize), n.delete(e));
}
export { a as lines, s as stop, o as sync };
