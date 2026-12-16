// packages/components/dist/components/bottom-sheet/features/persistence.js
var e = (e) => e, t = /* @__PURE__ */ new Map();
function n(e) {
	try {
		return e.ownerDocument.defaultView?.localStorage;
	} catch {
		return;
	}
}
function r(e, t) {
	e.storageKey && n(e)?.setItem(`war-sheet:${e.storageKey}`, JSON.stringify({
		v: 1,
		snapPoint: t
	}));
}
function i(e) {
	e.storageKey && n(e)?.removeItem(`war-sheet:${e.storageKey}`);
}
function a(e) {
	if (!e.storageKey) return "";
	try {
		let t = JSON.parse(n(e)?.getItem(`war-sheet:${e.storageKey}`) ?? "null");
		return t?.v === 1 ? String(t.snapPoint) : "";
	} catch {
		return "";
	}
}
function o(e, n) {
	e.scrollKey && t.set(e.scrollKey, n);
}
function s(n) {
	let r = e(n), i = t.get(n.scrollKey);
	n.scrollKey && r.body && (r.body.scrollTop = i ?? 0);
}
function c(t, n) {
	let r = e(t), i = n.getBoundingClientRect().top, a = [...t.children].find((e) => !e.slot && e.getBoundingClientRect().bottom > i + 1);
	r.anchor = a ? {
		element: a,
		top: a.getBoundingClientRect().top - i
	} : null;
}
function l(t) {
	let n = e(t), r = n.body, i = n.anchor;
	if (!t.preserveAnchor || !r || !i) return;
	if (!i.element.isConnected) {
		n.emit("anchor-lost", { id: i.element.id }), c(t, r);
		return;
	}
	let a = i.element.getBoundingClientRect().top - r.getBoundingClientRect().top;
	r.scrollTop += a - i.top;
}
export { i as clearSnap, c as recordAnchor, l as restoreAnchor, s as restoreScroll, o as saveScroll, r as saveSnap, a as storedSnap };
