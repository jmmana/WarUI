import { a as e } from "./warui-variants.mjs";
var t = 100;
function n(e) {
	let n = typeof e == "string" && e.trim() !== "" ? Number(e) : e, r = typeof n == "number" ? Math.floor(n) : NaN;
	return Number.isFinite(r) && r >= 1 ? Math.min(r, t) : 5;
}
function r(e) {
	return e ? .5 : 1;
}
function i(t, n, i) {
	let a = typeof t == "number" ? t : typeof t == "string" && t.trim() !== "" ? Number(t) : NaN;
	if (!Number.isFinite(a)) return 0;
	let o = r(i);
	return e(Math.round(a / o) * o, 0, n);
}
function a(e) {
	return Array.isArray(e) ? e.map((e) => typeof e == "string" ? e : "") : [];
}
function o(e, t) {
	return t > 0 ? e[Math.ceil(t) - 1] ?? "" : "";
}
function s(e, t, n) {
	try {
		let r = typeof e == "function" ? e(t, n) : typeof e == "string" ? e.replaceAll("{value}", String(t)).replaceAll("{max}", String(n)) : "";
		return typeof r == "string" ? r.trim() : "";
	} catch {
		return "";
	}
}
var c = (e) => e !== null && e !== "false", l = (e) => e !== "false";
export { a, o as c, n as i, l as n, i as o, s as r, r as s, c as t };
