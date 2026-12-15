import { S as e, r as t, x as n } from "./warui-month-year-picker-model.mjs";
// packages/components/dist/components/month-year-picker/month-year-picker-range.js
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
function d(e, n) {
	return e ? n === "year" ? String(e.year) : `${t[e.month - 1] ?? ""} ${e.year}` : "Open";
}
function f(t, r) {
	return t ? r === "year" ? e(t.year) : `${e(t.year)}-${n(t.month)}` : "";
}
function p(e, t, n) {
	let r = e.trim();
	if (!r) return null;
	if (t === "year") return /^\d{4}$/.test(r) ? {
		year: Number(r),
		month: n ? 12 : 1
	} : null;
	let i = /^(\d{4})[-/](\d{1,2})$/.exec(r);
	if (i && i[1] && i[2]) {
		let e = Number(i[1]), t = Number(i[2]);
		if (t >= 1 && t <= 12) return {
			year: e,
			month: t
		};
	}
	let a = /^(\d{1,2})[-/](\d{4})$/.exec(r);
	if (a && a[1] && a[2]) {
		let e = Number(a[1]), t = Number(a[2]);
		if (e >= 1 && e <= 12) return {
			year: t,
			month: e
		};
	}
	return null;
}
function m(e, t, n) {
	if (!t || t.length === 0 || !e.start || !e.end) return [];
	let i = r(e.start, n), a = r(e.end, n);
	return t.filter((e) => {
		let t = r(e, n);
		return t >= i && t <= a;
	});
}
function h(e, t) {
	let { start: n, end: r } = e;
	if (!n && !r) return t.allowOpenStart && t.allowOpenEnd ? { ok: !0 } : {
		ok: !1,
		reason: "open-range-disallowed"
	};
	if (n && !r) return t.allowOpenEnd ? t.minPoint && a(n, t.minPoint, t.granularity) < 0 || t.maxPoint && a(n, t.maxPoint, t.granularity) > 0 ? {
		ok: !1,
		reason: "out-of-bounds"
	} : { ok: !0 } : {
		ok: !1,
		reason: "open-end-disallowed"
	};
	if (!n && r) return t.allowOpenStart ? t.minPoint && a(r, t.minPoint, t.granularity) < 0 || t.maxPoint && a(r, t.maxPoint, t.granularity) > 0 ? {
		ok: !1,
		reason: "out-of-bounds"
	} : { ok: !0 } : {
		ok: !1,
		reason: "open-start-disallowed"
	};
	if (!n || !r) return {
		ok: !1,
		reason: "invalid"
	};
	let i = a(n, r, t.granularity);
	if (i > 0) return {
		ok: !1,
		reason: "reversed"
	};
	if (i === 0 && !t.allowSingleUnitRange) return {
		ok: !1,
		reason: "single-unit-disallowed"
	};
	if (t.minPoint && (a(n, t.minPoint, t.granularity) < 0 || a(r, t.minPoint, t.granularity) < 0) || t.maxPoint && (a(n, t.maxPoint, t.granularity) > 0 || a(r, t.maxPoint, t.granularity) > 0)) return {
		ok: !1,
		reason: "out-of-bounds"
	};
	let o = c(e, t.granularity);
	if (o !== null) {
		let e = t.minSpan !== null && t.maxSpan !== null && t.minSpan > t.maxSpan ? null : t.minSpan, n = t.minSpan !== null && t.maxSpan !== null && t.minSpan > t.maxSpan ? null : t.maxSpan;
		if (e !== null && o < e) return {
			ok: !1,
			reason: "min-span"
		};
		if (n !== null && o > n) return {
			ok: !1,
			reason: "max-span"
		};
	}
	let s = m(e, t.disabledMonths, t.granularity);
	return s.length > 0 && t.disabledInRange === "block" ? {
		ok: !1,
		reason: "disabled-in-range",
		disabledInSpan: s
	} : {
		ok: !0,
		disabledInSpan: s
	};
}
export { d as a, p as c, s as d, u as f, f as i, r as l, c as n, i as o, h as p, m as r, l as s, a as t, o as u };
