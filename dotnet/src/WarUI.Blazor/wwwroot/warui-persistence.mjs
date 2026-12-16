// packages/components/dist/features/shared/persistence.js
function e(e, t, n) {
	return `${e}:${t}${n ? `:${n}` : ""}`;
}
function t(e, t) {
	try {
		return e?.getItem(t) ?? null;
	} catch {
		return null;
	}
}
function n(e, t, n) {
	try {
		return e ? (n === null ? e.removeItem(t) : e.setItem(t, n), !0) : !1;
	} catch {
		return !1;
	}
}
function r(e, n) {
	let r = t(e, n);
	if (r === null) return null;
	try {
		return JSON.parse(r);
	} catch {
		return null;
	}
}
export { n as i, t as n, e as r, r as t };
