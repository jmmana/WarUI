// packages/components/dist/components/month-year-picker/month-year-picker-model.js
var e = [
	"month",
	"year",
	"month-year",
	"quarter",
	"half-year",
	"fiscal"
], t = {
	month: "Month",
	year: "Year",
	"month-year": "Month & Year",
	quarter: "Quarter",
	"half-year": "Half-Year",
	fiscal: "Fiscal"
}, n = [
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
], r = [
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
function i(t) {
	return typeof t == "string" && e.includes(t);
}
function a(e) {
	return String(e).padStart(2, "0");
}
function o(e) {
	return e < 0 ? `-${String(Math.abs(e)).padStart(4, "0")}` : String(e).padStart(4, "0");
}
function s(e, t) {
	return new Date(Date.UTC(e, t, 0)).getUTCDate();
}
function c(e, t, n) {
	return `${o(e)}-${a(t)}-${a(n)}`;
}
function l(e, t, n) {
	let r = e * 12 + (t - 1) + n;
	return {
		year: Math.floor(r / 12),
		month: (r % 12 + 12) % 12 + 1
	};
}
function u(e, t, n) {
	if (n) return c(e, t, s(e, t));
	let r = l(e, t, 1);
	return c(r.year, r.month, 1);
}
function d(e, t, n) {
	return p(t) === 1 ? {
		calendarStartYear: e,
		calendarEndYear: e
	} : n === "start" ? {
		calendarStartYear: e,
		calendarEndYear: e + 1
	} : {
		calendarStartYear: e - 1,
		calendarEndYear: e
	};
}
function f(e, t, n) {
	return p(t) === 1 || n === "start" ? e : e + 1;
}
function p(e) {
	return Number.isInteger(e) ? Math.min(12, Math.max(1, e)) : 1;
}
function m(e) {
	return !Number.isInteger(e) || e < 1 || e > 12 ? null : {
		mode: "month",
		month: e,
		start: null,
		end: null,
		key: `M${a(e)}`
	};
}
function h(e, t = !0) {
	return Number.isInteger(e) ? {
		mode: "year",
		year: e,
		start: c(e, 1, 1),
		end: u(e, 12, t),
		key: o(e)
	} : null;
}
function g(e, t, n = !0) {
	return !Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 12 ? null : {
		mode: "month-year",
		year: e,
		month: t,
		start: c(e, t, 1),
		end: u(e, t, n),
		key: `${o(e)}-${a(t)}`
	};
}
function _(e, t, n = !0) {
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 4) return null;
	let r = (t - 1) * 3 + 1, i = r + 2;
	return {
		mode: "quarter",
		year: e,
		quarter: t,
		start: c(e, r, 1),
		end: u(e, i, n),
		key: `${o(e)}-Q${t}`
	};
}
function v(e, t, n = !0) {
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > 2) return null;
	let r = t === 1 ? 1 : 7, i = t === 1 ? 6 : 12;
	return {
		mode: "half-year",
		year: e,
		half: t,
		start: c(e, r, 1),
		end: u(e, i, n),
		key: `${o(e)}-H${t}`
	};
}
function y(e) {
	return e === "quarter" ? 4 : e === "half" ? 2 : 12;
}
function b(e, t, n, r = !0) {
	let i = y(n.fiscalGranularity);
	if (!Number.isInteger(e) || !Number.isInteger(t) || t < 1 || t > i) return null;
	let s = n.fiscalGranularity === "quarter" ? 3 : n.fiscalGranularity === "half" ? 6 : 1, f = (t - 1) * s, { calendarStartYear: m } = d(e, n.fiscalYearStartMonth, n.fiscalYearNaming), h = l(m, p(n.fiscalYearStartMonth), f), g = l(h.year, h.month, s - 1), _ = n.fiscalGranularity === "quarter" ? `Q${t}` : n.fiscalGranularity === "half" ? `H${t}` : `P${a(t)}`;
	return {
		mode: "fiscal",
		fiscalYear: e,
		fiscalPeriod: t,
		fiscalGranularity: n.fiscalGranularity,
		start: c(h.year, h.month, 1),
		end: u(g.year, g.month, r),
		key: `FY${o(e)}-${_}`
	};
}
function x(e) {
	return e ? e.key : "";
}
function S(e, t = {}, n = !0) {
	if (typeof e != "string") return null;
	let r = e.trim();
	if (!r) return null;
	let i = /^M(0[1-9]|1[0-2])$/i.exec(r);
	if (i) return m(Number(i[1]));
	let a = /^(-?\d{4})$/.exec(r);
	if (a) return h(Number(a[1]), n);
	let o = /^(-?\d{4})-(0[1-9]|1[0-2])$/.exec(r);
	if (o) return g(Number(o[1]), Number(o[2]), n);
	let s = /^(-?\d{4})-Q([1-4])$/i.exec(r);
	if (s) return _(Number(s[1]), Number(s[2]), n);
	let c = /^(-?\d{4})-H([1-2])$/i.exec(r);
	if (c) return v(Number(c[1]), Number(c[2]), n);
	let l = /^FY(-?\d{4})-(P(0[1-9]|1[0-2])|Q([1-4])|H([1-2]))$/i.exec(r);
	if (l) {
		let e = Number(l[1]), r = t.fiscalYearStartMonth ?? 1, i = t.fiscalYearNaming ?? "end";
		if (l[3]) return b(e, Number(l[3]), {
			fiscalYearStartMonth: r,
			fiscalGranularity: "month",
			fiscalYearNaming: i
		}, n);
		if (l[4]) return b(e, Number(l[4]), {
			fiscalYearStartMonth: r,
			fiscalGranularity: "quarter",
			fiscalYearNaming: i
		}, n);
		if (l[5]) return b(e, Number(l[5]), {
			fiscalYearStartMonth: r,
			fiscalGranularity: "half",
			fiscalYearNaming: i
		}, n);
	}
	return null;
}
function C(e, t, n, r = !0) {
	if (e == null || e === "") return { value: null };
	if (typeof e == "string") {
		let t = S(e, n, r);
		return t ? { value: t } : {
			value: null,
			error: `Invalid period key: "${e}"`
		};
	}
	if (typeof e != "object") return {
		value: null,
		error: "Value must be an object, key string, or null"
	};
	let a = e.mode ?? t;
	if (!i(a)) return {
		value: null,
		error: `Unknown mode: "${String(a)}"`
	};
	if (a === "month") {
		let t = e.year === void 0 ? void 0 : "Year property is ignored in month-only mode.", n = e.month;
		return typeof n != "number" || !Number.isInteger(n) || n < 1 || n > 12 ? {
			value: null,
			error: `Month out of range: ${String(n)}`
		} : {
			value: m(n),
			warning: t
		};
	}
	if (a === "year") return typeof e.year != "number" || !Number.isInteger(e.year) ? {
		value: null,
		error: `Invalid year: ${String(e.year)}`
	} : { value: h(e.year, r) };
	if (a === "month-year") return typeof e.year != "number" || !Number.isInteger(e.year) || typeof e.month != "number" || !Number.isInteger(e.month) || e.month < 1 || e.month > 12 ? {
		value: null,
		error: `Invalid month-year: year=${String(e.year)}, month=${String(e.month)}`
	} : { value: g(e.year, e.month, r) };
	if (a === "quarter") return typeof e.year != "number" || !Number.isInteger(e.year) || typeof e.quarter != "number" || !Number.isInteger(e.quarter) || e.quarter < 1 || e.quarter > 4 ? {
		value: null,
		error: `Invalid quarter: year=${String(e.year)}, quarter=${String(e.quarter)}`
	} : { value: _(e.year, e.quarter, r) };
	if (a === "half-year") return typeof e.year != "number" || !Number.isInteger(e.year) || typeof e.half != "number" || !Number.isInteger(e.half) || e.half < 1 || e.half > 2 ? {
		value: null,
		error: `Invalid half-year: year=${String(e.year)}, half=${String(e.half)}`
	} : { value: v(e.year, e.half, r) };
	let o = e.fiscalGranularity ?? n.fiscalGranularity, s = e.fiscalYear ?? e.year, c = e.fiscalPeriod;
	if (typeof s != "number" || !Number.isInteger(s) || typeof c != "number") return {
		value: null,
		error: `Invalid fiscal period: fiscalYear=${String(s)}, fiscalPeriod=${String(c)}`
	};
	let l = b(s, c, {
		...n,
		fiscalGranularity: o
	}, r);
	return l ? { value: l } : {
		value: null,
		error: `Fiscal period out of range: ${String(c)}`
	};
}
function w(e, t) {
	return !e || e.mode === "month" || !e.start || !e.end ? null : {
		start: e.start,
		end: e.end,
		inclusive: t
	};
}
function T(e, t) {
	if (e.mode === "month") return {
		year: t,
		month: e.month ?? 1
	};
	if (e.start) {
		let t = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(e.start);
		if (t) return {
			year: Number(t[1]),
			month: Number(t[2])
		};
	}
	return e.mode === "year" ? {
		year: e.year ?? t,
		month: 1
	} : e.mode === "month-year" ? {
		year: e.year ?? t,
		month: e.month ?? 1
	} : e.mode === "quarter" ? {
		year: e.year ?? t,
		month: ((e.quarter ?? 1) - 1) * 3 + 1
	} : e.mode === "half-year" ? {
		year: e.year ?? t,
		month: e.half === 2 ? 7 : 1
	} : {
		year: t,
		month: 1
	};
}
function E(e, t, n, r, i = !0) {
	if (!e) return null;
	if (e.mode === t && (t !== "fiscal" || e.fiscalGranularity === r.fiscalGranularity)) return e;
	let { year: a, month: o } = T(e, n);
	switch (t) {
		case "month": return m(o);
		case "year": return h(a, i);
		case "month-year": return g(a, o, i);
		case "quarter": return _(a, Math.ceil(o / 3), i);
		case "half-year": return v(a, o <= 6 ? 1 : 2, i);
		case "fiscal": {
			let e = p(r.fiscalYearStartMonth), t = o >= e ? a : a - 1, n = (a - t) * 12 + (o - e), s = f(t, e, r.fiscalYearNaming), c = r.fiscalGranularity === "quarter" ? 3 : r.fiscalGranularity === "half" ? 6 : 1;
			return b(s, Math.floor(n / c) + 1, r, i);
		}
	}
}
function D(e, t, n, r, i, a = !0) {
	let o = r.getFullYear(), s = r.getMonth() + 1;
	if (!e) switch (n) {
		case "month": return m(s);
		case "year": return h(o, a);
		case "month-year": return g(o, s, a);
		case "quarter": return _(o, Math.ceil(s / 3), a);
		case "half-year": return v(o, s <= 6 ? 1 : 2, a);
		case "fiscal": return E(g(o, s, a), "fiscal", o, i, a);
	}
	switch (n) {
		case "month": return m((((e.month ?? s) - 1 + t) % 12 + 12) % 12 + 1);
		case "year": return h((e.year ?? o) + t, a);
		case "month-year": {
			let n = l(e.year ?? o, e.month ?? s, t);
			return g(n.year, n.month, a);
		}
		case "quarter": {
			let n = (e.year ?? o) * 4 + ((e.quarter ?? 1) - 1) + t;
			return _(Math.floor(n / 4), (n % 4 + 4) % 4 + 1, a);
		}
		case "half-year": {
			let n = (e.year ?? o) * 2 + ((e.half ?? 1) - 1) + t;
			return v(Math.floor(n / 2), (n % 2 + 2) % 2 + 1, a);
		}
		case "fiscal": {
			let n = y(i.fiscalGranularity), r = (e.fiscalYear ?? o) * n + ((e.fiscalPeriod ?? 1) - 1) + t;
			return b(Math.floor(r / n), (r % n + n) % n + 1, i, a);
		}
	}
}
function O(e, t) {
	return e <= t ? 2e3 + e : 1900 + e;
}
function k(e) {
	let t = e.toLowerCase();
	for (let e = 0; e < 12; e++) if (n[e]?.toLowerCase() === t || r[e]?.toLowerCase() === t) return e + 1;
	let i = Number(t);
	return /^\d{1,2}$/.test(t) && i >= 1 && i <= 12 ? i : null;
}
function A(e, t) {
	return /^\d{4}$/.test(e) ? Number(e) : /^\d{2}$/.test(e) ? O(Number(e), t) : null;
}
function j(e, t, n) {
	let r = e.trim().replace(/\s+/g, " ");
	if (!r) return { value: null };
	let i = {
		fiscalYearStartMonth: t.fiscalYearStartMonth,
		fiscalGranularity: t.fiscalGranularity,
		fiscalYearNaming: t.fiscalYearNaming
	}, a = S(r, i, t.rangeEndInclusive);
	if (a) return a.mode === t.mode || n ? {
		value: a,
		detectedMode: a.mode
	} : { value: null };
	let o = /^FY\s*(\d{2}|\d{4})\s*[-/\s]?\s*(P|Q|H)\s*(\d{1,2})$/i.exec(r);
	if (o && o[1] && o[2] && o[3]) {
		let e = A(o[1], t.twoDigitYearPivot), r = o[2].toUpperCase(), a = Number(o[3]);
		if (e !== null) {
			let o = r === "Q" ? "quarter" : r === "H" ? "half" : "month", s = b(e, a, {
				...i,
				fiscalGranularity: o
			}, t.rangeEndInclusive);
			if (s && (t.mode === "fiscal" || n)) return {
				value: s,
				detectedMode: "fiscal"
			};
		}
		return { value: null };
	}
	let s = /^Q([1-4])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(r), c = /^(\d{2}|\d{4})\s*[-/\s]?\s*Q([1-4])$/i.exec(r);
	if (s || c) {
		let e = s ? s[1] : c?.[2], r = s ? s[2] : c?.[1], i = Number(e), a = r ? A(r, t.twoDigitYearPivot) : null;
		if (a !== null) {
			let e = _(a, i, t.rangeEndInclusive);
			if (e && (t.mode === "quarter" || n)) return {
				value: e,
				detectedMode: "quarter"
			};
		}
		return { value: null };
	}
	let l = /^H([1-2])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(r), u = /^(\d{2}|\d{4})\s*[-/\s]?\s*H([1-2])$/i.exec(r);
	if (l || u) {
		let e = l ? l[1] : u?.[2], r = l ? l[2] : u?.[1], i = Number(e), a = r ? A(r, t.twoDigitYearPivot) : null;
		if (a !== null) {
			let e = v(a, i, t.rangeEndInclusive);
			if (e && (t.mode === "half-year" || n)) return {
				value: e,
				detectedMode: "half-year"
			};
		}
		return { value: null };
	}
	let d = /^([a-z]+)\s*[-/\s,]\s*(\d{2}|\d{4})$/i.exec(r);
	if (d && d[1] && d[2]) {
		let e = k(d[1]), r = A(d[2], t.twoDigitYearPivot);
		if (e !== null && r !== null) {
			let i = g(r, e, t.rangeEndInclusive);
			if (i && (t.mode === "month-year" || n)) return {
				value: i,
				detectedMode: "month-year"
			};
		}
		return { value: null };
	}
	let f = /^(\d{1,2})\s*[-/]\s*(\d{2}|\d{4})$/.exec(r);
	if (f && f[1] && f[2]) {
		let e = Number(f[1]), r = A(f[2], t.twoDigitYearPivot);
		if (e >= 1 && e <= 12 && r !== null) {
			let i = g(r, e, t.rangeEndInclusive);
			if (i && (t.mode === "month-year" || n)) return {
				value: i,
				detectedMode: "month-year"
			};
		}
		return { value: null };
	}
	let p = /^(\d{4})\s*[-/]\s*(\d{1,2})$/.exec(r);
	if (p) {
		let e = Number(p[1]), r = Number(p[2]);
		if (r >= 1 && r <= 12) {
			let i = g(e, r, t.rangeEndInclusive);
			if (i && (t.mode === "month-year" || n)) return {
				value: i,
				detectedMode: "month-year"
			};
		}
		return { value: null };
	}
	if (/^\d{4}$/.test(r) || t.mode === "year" && /^\d{2}$/.test(r)) {
		let e = A(r, t.twoDigitYearPivot);
		if (e !== null) {
			let r = h(e, t.rangeEndInclusive);
			if (r && (t.mode === "year" || n)) return {
				value: r,
				detectedMode: "year"
			};
		}
		return { value: null };
	}
	let y = k(r);
	if (y !== null) {
		let e = m(y);
		if (e && (t.mode === "month" || n)) return {
			value: e,
			detectedMode: "month"
		};
	}
	return { value: null };
}
function M(e, t, n) {
	if (!e) return "";
	switch (e.mode) {
		case "month": return e.month ? r[e.month - 1] ?? "" : "";
		case "year": return e.year === void 0 ? "" : String(e.year);
		case "month-year": return e.month && e.year !== void 0 ? `${r[e.month - 1]} ${e.year}` : "";
		case "quarter": return e.quarter && e.year !== void 0 ? `Q${e.quarter} ${e.year}` : "";
		case "half-year": return e.half && e.year !== void 0 ? `H${e.half} ${e.year}` : "";
		case "fiscal": {
			if (e.fiscalYear === void 0 || e.fiscalPeriod === void 0) return "";
			let r = n ?? {
				fiscalYearStartMonth: 1,
				fiscalGranularity: e.fiscalGranularity ?? "month",
				fiscalYearNaming: "end"
			}, { calendarStartYear: i, calendarEndYear: a } = d(e.fiscalYear, r.fiscalYearStartMonth, r.fiscalYearNaming);
			return `${t ? t(e.fiscalYear, i, a) : `FY ${e.fiscalYear}`} ${e.fiscalGranularity === "quarter" ? "Q" : e.fiscalGranularity === "half" ? "H" : "P"}${e.fiscalPeriod}`;
		}
	}
}
function N(e) {
	if (!e || e.mode === "month") return null;
	if (e.mode === "year" && e.year !== void 0) return {
		start: c(e.year, 1, 1),
		end: c(e.year, 12, 31)
	};
	if (e.mode === "month-year" && e.year !== void 0 && e.month !== void 0) return {
		start: c(e.year, e.month, 1),
		end: c(e.year, e.month, s(e.year, e.month))
	};
	if (e.mode === "quarter" && e.year !== void 0 && e.quarter !== void 0) {
		let t = (e.quarter - 1) * 3 + 1, n = t + 2;
		return {
			start: c(e.year, t, 1),
			end: c(e.year, n, s(e.year, n))
		};
	}
	if (e.mode === "half-year" && e.year !== void 0 && e.half !== void 0) {
		let t = e.half === 1 ? 1 : 7, n = e.half === 1 ? 6 : 12;
		return {
			start: c(e.year, t, 1),
			end: c(e.year, n, s(e.year, n))
		};
	}
	return e.start && e.end ? {
		start: e.start,
		end: e.end
	} : null;
}
function P(e, t, n, r) {
	if (e.mode === "month") return !1;
	if (t && n && t.start > n.end) return !0;
	let i = N(e);
	return i ? !!(t && (i.end < t.start || r === "disable" && i.start < t.start) || n && (i.start > n.end || r === "disable" && i.end > n.end)) : !1;
}
export { j as C, x as D, O as E, D as O, o as S, d as T, w as _, l as a, C as b, b as c, g as d, _ as f, N as g, M as h, n as i, v as l, y as m, t as n, p as o, h as p, r, E as s, e as t, m as u, P as v, S as w, a as x, i as y };
