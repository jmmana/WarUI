import { n as e } from "./warui-dev-warn.mjs";
import { o as t } from "./warui-variants.mjs";
import { a as n, g as r, h as i } from "./warui-backdrop-values.mjs";
// packages/components/dist/components/backdrop/features/spotlight.js
var a = (e) => e, o = {
	capture: !0,
	passive: !0
}, s = /* @__PURE__ */ new WeakMap();
function c(e) {
	let t = s.get(e);
	return t || s.set(e, t = {}), t;
}
function l(t) {
	let n = t.spotlight;
	if (n instanceof HTMLElement) return n;
	if (typeof n == "string" && n.trim()) try {
		return t.getRootNode().querySelector(n) ?? void 0;
	} catch {
		e("war-backdrop", `invalid spotlight selector "${n}".`);
		return;
	}
}
function u(e) {
	let t = a(e), n = l(e), i = e.renderRoot.querySelector("[part=\"base\"]");
	if (!n || !i || !e.visible) {
		t.hole &&= void 0;
		return;
	}
	if (!n.isConnected) {
		t.hole = void 0;
		return;
	}
	let o = n.getBoundingClientRect(), s = i.getBoundingClientRect(), c = Math.max(r(e.spotlightPadding) ?? 8, 0), u = {
		x: o.left - s.left - c,
		y: o.top - s.top - c,
		width: o.width + c * 2,
		height: o.height + c * 2
	}, d = t.hole;
	d && d.x === u.x && d.y === u.y && d.width === u.width && d.height === u.height || (t.hole = u);
}
function d(e) {
	let t = a(e), n = s.get(e);
	if (n) {
		n.untrack?.(), n.untrack = void 0, n.observer?.disconnect(), n.observer = void 0;
		let t = e.ownerDocument.defaultView;
		n.measureFrame !== void 0 && t?.cancelAnimationFrame?.(n.measureFrame), n.measureFrame = void 0;
	}
	t.hole &&= void 0;
}
function f(e) {
	d(e);
	let t = c(e), n = e.ownerDocument.defaultView, r = () => {
		if (t.measureFrame !== void 0) return;
		let r = n?.requestAnimationFrame?.bind(n);
		if (!r) return u(e);
		t.measureFrame = r(() => {
			t.measureFrame = void 0, u(e);
		});
	};
	n?.addEventListener("resize", r), n?.addEventListener("scroll", r, o);
	let i = l(e);
	typeof ResizeObserver < "u" && (t.observer = new ResizeObserver(r), i && t.observer.observe(i), t.observer.observe(e)), t.untrack = () => {
		n?.removeEventListener("resize", r), n?.removeEventListener("scroll", r, o);
	}, u(e);
}
function p(e) {
	let o = a(e);
	if (o.hole && e.spotlight) return i(o.hole, t(e.spotlightShape, n, "rounded"), Math.max(r(e.spotlightRadius) ?? 8, 0));
}
export { p as clipPath, u as measure, f as startTracking, d as stopTracking };
