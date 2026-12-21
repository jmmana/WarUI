// packages/components/dist/components/tooltip/tooltip-parse-positive-integer.js
var e = (e, t) => typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.floor(e) : t;
// packages/components/dist/components/tooltip/tooltip-geometry.js
function t(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? Math.max(0, Math.min(6e4, e)) : t;
}
function n(e, t) {
	if (typeof t == "string") try {
		let n = e.getRootNode().querySelector(t) ?? e.ownerDocument.querySelector(t);
		return n instanceof HTMLElement && n !== e ? n : void 0;
	} catch {
		return;
	}
	return t instanceof HTMLElement && t.isConnected && t.ownerDocument === e.ownerDocument && t !== e ? t : void 0;
}
function r(e) {
	return e instanceof Element && e.assignedSlot ? e.assignedSlot : e.parentNode ?? e.host ?? null;
}
function i(e, t) {
	for (let n = t; n; n = r(n)) if (n === e) return !0;
	return !1;
}
var a = /* @__PURE__ */ new WeakMap();
function o(e, t) {
	let n = t ? a.get(e)?.get(t) : void 0;
	return !!n && (n.active > 0 || n.until > Date.now());
}
function s(e, t, n) {
	if (!t || !n) return () => {};
	let r = a.get(e);
	r || (r = /* @__PURE__ */ new Map(), a.set(e, r));
	let i = r, o = i.get(t);
	o || (o = {
		active: 0,
		until: 0
	}, i.set(t, o));
	let s = o;
	return clearTimeout(s.expiry), s.active++, () => {
		s.active--, s.until = Date.now() + n, s.active || (s.expiry = setTimeout(() => {
			!s.active && s.until <= Date.now() && i.delete(t);
		}, n));
	};
}
// packages/components/dist/components/tooltip/tooltip-integration.js
function c(e, t, n, r) {
	let i, a = 1e400;
	for (let o of e) {
		if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.y) || o.x < 0 || o.x > 1 || o.y < 0 || o.y > 1) continue;
		let e = Math.hypot(o.x * r.width - t, o.y * r.height - n);
		e < a && (i = o, a = e);
	}
	return i;
}
function l(e, t) {
	for (; e;) {
		if (e instanceof Element && t(e)) return e;
		e = r(e);
	}
}
export { o as a, s as c, i, e as l, l as n, t as o, r, n as s, c as t };
