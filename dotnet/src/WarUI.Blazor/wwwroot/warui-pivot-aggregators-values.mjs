// packages/components/dist/components/pivot-grid/pivot-aggregators-values.js
var e = (e) => typeof e == "number" && Number.isFinite(e), t = (e) => e == null, n = (e) => t(e) || e === "";
function r(n, r) {
	if (e(n)) return n;
	if (n instanceof Date) return n.getTime();
	if (t(n) && !r.ignoreNulls) return 0;
}
function i(e, t) {
	let n = e instanceof Date ? e.getTime() : e, r = t instanceof Date ? t.getTime() : t;
	if (typeof n == "number" && typeof r == "number") return n - r;
	if (typeof n == "boolean" && typeof r == "boolean") return Number(n) - Number(r);
	let i = a(n), o = a(r);
	return i < o ? -1 : +(i > o);
}
function a(e) {
	return e == null ? "" : typeof e == "object" ? JSON.stringify(e) : e.toString();
}
function o(e) {
	return e instanceof Date ? `d:${e.getTime()}` : typeof e == "object" && e ? `o:${JSON.stringify(e)}` : `${typeof e}:${String(e)}`;
}
export { t as a, n as i, a as n, e as o, o as r, r as s, i as t };
