// packages/components/dist/components/empty-state/features/persist.js
var e = (e) => {
	let t = typeof e.persistKey == "string" ? e.persistKey.trim() : "";
	return t ? `war-empty-state:${t}` : "";
};
function t(t, n) {
	let r = e(t);
	if (r) try {
		let e = t.ownerDocument.defaultView?.localStorage;
		n ? e?.setItem(r, "true") : e?.removeItem(r);
	} catch {}
}
function n(t) {
	let n = e(t);
	try {
		return !!n && t.ownerDocument.defaultView?.localStorage.getItem(n) === "true";
	} catch {
		return !1;
	}
}
export { n as read, t as save };
