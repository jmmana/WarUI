// packages/components/dist/base/locale-watch.js
var e = /* @__PURE__ */ new Map(), t;
function n(e) {
	let t = [], n = e;
	for (; n;) n.nodeType === 1 && t.push(n), n = n.parentNode ?? n.host ?? null;
	return t;
}
function r(e, t, r = () => !0, i = !0) {
	for (let a of n(e).slice(+!i)) {
		let e = a.getAttribute(t)?.trim();
		if (e && r(e)) return e;
	}
}
function i() {
	if (t?.disconnect(), e.size === 0) {
		t = void 0;
		return;
	}
	if (typeof MutationObserver != "function") return;
	t ??= new MutationObserver(() => {
		for (let t of [...e.values()]) t();
	});
	let r = /* @__PURE__ */ new Set();
	for (let t of e.keys()) for (let e of n(t)) r.add(e);
	for (let e of r) t.observe(e, {
		attributes: !0,
		attributeFilter: ["lang", "dir"]
	});
}
function a(t, n) {
	return e.set(t, n), i(), () => {
		e.delete(t) && i();
	};
}
export { a as n, r as t };
