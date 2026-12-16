// packages/components/dist/components/button/features/icon-class.js
var e = /* @__PURE__ */ new WeakMap();
function t(t) {
	e.get(t)?.remove(), e.delete(t);
	let n = t.iconClass?.trim();
	if (!n) return;
	let r = t.ownerDocument.createElement("i");
	r.className = n, r.slot = "start", r.setAttribute("aria-hidden", "true"), t.append(r), e.set(t, r);
}
function n(e) {
	return { willUpdate(n) {
		n.has("iconClass") && t(e);
	} };
}
export { n as createController, t as syncClassIcon };
