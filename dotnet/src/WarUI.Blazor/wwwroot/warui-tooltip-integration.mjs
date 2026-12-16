// packages/components/dist/components/tooltip/tooltip-geometry.js
function e(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? Math.max(0, Math.min(6e4, e)) : t;
}
function t(e, t) {
	if (typeof t == "string") try {
		let n = e.getRootNode().querySelector(t) ?? e.ownerDocument.querySelector(t);
		return n instanceof HTMLElement && n !== e ? n : void 0;
	} catch {
		return;
	}
	return t instanceof HTMLElement && t.isConnected && t.ownerDocument === e.ownerDocument && t !== e ? t : void 0;
}
function n(e) {
	return e instanceof Element && e.assignedSlot ? e.assignedSlot : e.parentNode ?? e.host ?? null;
}
function r(e, t) {
	for (let r = t; r; r = n(r)) if (r === e) return !0;
	return !1;
}
var i = /* @__PURE__ */ new WeakMap();
function a(e, t) {
	let n = t ? i.get(e)?.get(t) : void 0;
	return !!n && (n.active > 0 || n.until > Date.now());
}
function o(e, t, n) {
	if (!t || !n) return () => {};
	let r = i.get(e);
	r || (r = /* @__PURE__ */ new Map(), i.set(e, r));
	let a = r, o = a.get(t);
	o || (o = {
		active: 0,
		until: 0
	}, a.set(t, o));
	let s = o;
	return clearTimeout(s.expiry), s.active++, () => {
		s.active--, s.until = Date.now() + n, s.active || (s.expiry = setTimeout(() => {
			!s.active && s.until <= Date.now() && a.delete(t);
		}, n));
	};
}
// packages/components/dist/components/tooltip/tooltip-integration.js
function s(e, t, n, r) {
	let i, a = 1e400;
	for (let o of e) {
		if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.y) || o.x < 0 || o.x > 1 || o.y < 0 || o.y > 1) continue;
		let e = Math.hypot(o.x * r.width - t, o.y * r.height - n);
		e < a && (i = o, a = e);
	}
	return i;
}
function c(e, t) {
	for (; e;) {
		if (e instanceof Element && t(e)) return e;
		e = n(e);
	}
}
export { a, o as c, r as i, c as n, e as o, n as r, t as s, s as t };
