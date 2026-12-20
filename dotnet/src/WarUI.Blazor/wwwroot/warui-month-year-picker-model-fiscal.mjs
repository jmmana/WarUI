// packages/components/dist/components/month-year-picker/month-year-picker-model-values.js
function e(e, n, r) {
	return t(n) === 1 || r === "start" ? e : e + 1;
}
function t(e) {
	return Number.isInteger(e) ? Math.min(12, Math.max(1, e)) : 1;
}
function n(e) {
	return !Number.isInteger(e) || e < 1 || e > 12 ? null : {
		mode: "month",
		month: e,
		start: null,
		end: null,
		key: `M${v(e)}`
	};
}
function r(e, t = !0) {
	return Number.isInteger(e) ? {
		mode: "year",
		year: e,
		start: x(e, 1, 1),
		end: C(e, 12, t),
		key: y(e)
	} : null;
}
function i(e, t, n = !0) {
	return !Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 12 ? null : {
		mode: "month-year",
		year: e,
		month: t,
		start: x(e, t, 1),
		end: C(e, t, n),
		key: `${y(e)}-${v(t)}`
	};
}
function a(e, t, n = !0) {
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 4) return null;
	let r = (t - 1) * 3 + 1, i = r + 2;
	return {
		mode: "quarter",
		year: e,
		quarter: t,
		start: x(e, r, 1),
		end: C(e, i, n),
		key: `${y(e)}-Q${t}`
	};
}
function o(e, t, n = !0) {
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 2) return null;
	let r = t === 1 ? 1 : 7, i = t === 1 ? 6 : 12;
	return {
		mode: "half-year",
		year: e,
		half: t,
		start: x(e, r, 1),
		end: C(e, i, n),
		key: `${y(e)}-H${t}`
	};
}
function s(e) {
	return e === "quarter" ? 4 : e === "half" ? 2 : 12;
}
function c(e, t, n, r = !0) {
	let i = s(n.fiscalGranularity);
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > i) return null;
	let { startYm: a, endYm: o, suffix: c } = l(n, t, e);
	return {
		mode: "fiscal",
		fiscalYear: e,
		fiscalPeriod: t,
		fiscalGranularity: n.fiscalGranularity,
		start: x(a.year, a.month, 1),
		end: C(o.year, o.month, r),
		key: `FY${y(e)}-${c}`
	};
}
function l(e, n, r) {
	let i = e.fiscalGranularity === "quarter" ? 3 : e.fiscalGranularity === "half" ? 6 : 1, a = (n - 1) * i, { calendarStartYear: o } = w(r, e.fiscalYearStartMonth, e.fiscalYearNaming), s = S(o, t(e.fiscalYearStartMonth), a);
	return {
		startYm: s,
		endYm: S(s.year, s.month, i - 1),
		suffix: e.fiscalGranularity === "quarter" ? `Q${n}` : e.fiscalGranularity === "half" ? `H${n}` : `P${v(n)}`
	};
}
function u(e) {
	return e ? e.key : "";
}
function d(e, t, n) {
	let r = /^FY(-?\d{4})-(P(0[1-9]|1[0-2])|Q([1-4])|H([1-2]))$/i.exec(e);
	if (!r) return null;
	let i = Number(r[1]), a = t.fiscalYearStartMonth ?? 1, o = t.fiscalYearNaming ?? "end", s = [
		[r[3], "month"],
		[r[4], "quarter"],
		[r[5], "half"]
	];
	for (let [e, t] of s) if (e) return c(i, Number(e), {
		fiscalYearStartMonth: a,
		fiscalGranularity: t,
		fiscalYearNaming: o
	}, n);
	return null;
}
function f(e, t = {}, s = !0) {
	if (typeof e != "string") return null;
	let c = e.trim();
	if (!c) return null;
	let l = /^M(0[1-9]|1[0-2])$/i.exec(c);
	if (l) return n(Number(l[1]));
	let u = /^(-?\d{4})$/.exec(c);
	if (u) return r(Number(u[1]), s);
	let f = /^(-?\d{4})-(0[1-9]|1[0-2])$/.exec(c);
	if (f) return i(Number(f[1]), Number(f[2]), s);
	let p = /^(-?\d{4})-Q([1-4])$/i.exec(c);
	if (p) return a(Number(p[1]), Number(p[2]), s);
	let m = /^(-?\d{4})-H([1-2])$/i.exec(c);
	return m ? o(Number(m[1]), Number(m[2]), s) : d(c, t, s);
}
// packages/components/dist/components/month-year-picker/month-year-picker-model-fiscal.js
var p = [
	"month",
	"year",
	"month-year",
	"quarter",
	"half-year",
	"fiscal"
], m = {
	month: "Month",
	year: "Year",
	"month-year": "Month & Year",
	quarter: "Quarter",
	"half-year": "Half-Year",
	fiscal: "Fiscal"
}, h = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
], g = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
function _(e) {
	return typeof e == "string" && p.includes(e);
}
function v(e) {
	return String(e).padStart(2, "0");
}
function y(e) {
	return e < 0 ? `-${String(Math.abs(e)).padStart(4, "0")}` : String(e).padStart(4, "0");
}
function b(e, t) {
	return new Date(Date.UTC(e, t, 0)).getUTCDate();
}
function x(e, t, n) {
	return `${y(e)}-${v(t)}-${v(n)}`;
}
function S(e, t, n) {
	let r = e * 12 + (t - 1) + n;
	return {
		year: Math.floor(r / 12),
		month: (r % 12 + 12) % 12 + 1
	};
}
function C(e, t, n) {
	if (n) return x(e, t, b(e, t));
	let r = S(e, t, 1);
	return x(r.year, r.month, 1);
}
function w(e, n, r) {
	return t(n) === 1 ? {
		calendarStartYear: e,
		calendarEndYear: e
	} : r === "start" ? {
		calendarStartYear: e,
		calendarEndYear: e + 1
	} : {
		calendarStartYear: e - 1,
		calendarEndYear: e
	};
}
export { u as S, a as _, S as a, e as b, v as c, x as d, t as f, i as g, n as h, h as i, y as l, o as m, m as n, b as o, c as p, g as r, _ as s, p as t, w as u, r as v, f as x, s as y };
