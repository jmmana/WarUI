// packages/components/dist/components/radio-group/features/persistence.js
var e = /* @__PURE__ */ new WeakSet(), t = (e) => e;
function n(e) {
	try {
		return e.ownerDocument.defaultView?.localStorage;
	} catch {
		return;
	}
}
function r(e, r) {
	let i = t(e);
	if (i.persistKey && !i.sensitive) try {
		n(e)?.setItem(i.persistKey, r);
	} catch (e) {
		i.emit("error", {
			source: "storage",
			error: e
		});
	}
}
function i(e) {
	let r = t(e);
	r.persistKey && n(e)?.removeItem(r.persistKey);
}
function a(r) {
	let i = t(r);
	if (e.has(r) || !i.persistKey || (e.add(r), i.sensitive || i.value)) return;
	let a = n(r)?.getItem(i.persistKey);
	a && (i.value = a);
}
export { i as forget, r as persist, a as restore, n as storage };
