import { c as e, l as t, r as n } from "./warui-month-year-picker-model-fiscal.mjs";
// packages/components/dist/components/month-year-picker/month-year-picker-range-points.js
function r(e, t) {
	return t === "year" ? e.year : e.year * 12 + (e.month - 1);
}
function i(e, t, n = !1) {
	return t === "year" ? {
		year: e,
		month: n ? 12 : 1
	} : {
		year: Math.floor(e / 12),
		month: (e % 12 + 12) % 12 + 1
	};
}
function a(e, t, n) {
	return r(e, n) - r(t, n);
}
function o(e, t, n) {
	return !e && !t ? !0 : !e || !t ? !1 : a(e, t, n) === 0;
}
function s(e, t, n) {
	return !e && !t ? !0 : !e || !t ? !1 : o(e.start, t.start, n) && o(e.end, t.end, n);
}
function c(e, t) {
	if (!e.start || !e.end) return null;
	let n = r(e.end, t) - r(e.start, t);
	return n >= 0 ? n + 1 : null;
}
function l(e, t, n) {
	return t === "year" ? {
		year: e.year,
		month: n ? 12 : 1
	} : {
		year: e.year,
		month: e.month
	};
}
function u(e, t, n, a) {
	if (t <= 1) return e;
	let o = a === "year" ? 0 : n - 1;
	return {
		start: e.start ? ((e) => {
			let n = r(e, a) - o;
			return i(Math.floor(n / t) * t + o, a, !1);
		})(e.start) : null,
		end: e.end ? ((e) => {
			let n = r(e, a) - o;
			return i(Math.floor(n / t) * t + t - 1 + o, a, !0);
		})(e.end) : null
	};
}
function d(e, t) {
	return e ? t === "year" ? String(e.year) : `${n[e.month - 1] ?? ""} ${e.year}` : "Open";
}
function f(n, r) {
	return n ? r === "year" ? t(n.year) : `${t(n.year)}-${e(n.month)}` : "";
}
export { i as a, o as c, d as i, s as l, c as n, l as o, f as r, r as s, a as t, u };
