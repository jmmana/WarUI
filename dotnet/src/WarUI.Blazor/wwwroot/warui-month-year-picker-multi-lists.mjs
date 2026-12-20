import { c as e, i as t, l as n, r } from "./warui-month-year-picker-model-fiscal.mjs";
// packages/components/dist/components/month-year-picker/month-year-picker-multi-values.js
function i(t, r) {
	return r === "year" ? n(t.year) : `${n(t.year)}-${e(t.month ?? 1)}`;
}
function a(e, t) {
	return t === "year" ? e.year : e.year * 12 + ((e.month ?? 1) - 1);
}
function o(e, t) {
	return t === "year" ? { year: e } : {
		year: Math.floor(e / 12),
		month: (e % 12 + 12) % 12 + 1
	};
}
function s(e, t) {
	if (typeof e == "string") {
		let n = e.trim();
		if (t === "year") {
			let e = /^(-?\d{4})(?:-\d{2})?$/.exec(n);
			return e && e[1] ? { year: Number(e[1]) } : null;
		}
		let r = /^(-?\d{4})-(0[1-9]|1[0-2])$/.exec(n);
		return r && r[1] && r[2] ? {
			year: Number(r[1]),
			month: Number(r[2])
		} : null;
	}
	if (!e || typeof e != "object" || !Number.isInteger(e.year)) return null;
	if (t === "year") return { year: e.year };
	let n = e.month;
	return typeof n != "number" || !Number.isInteger(n) || n < 1 || n > 12 ? null : {
		year: e.year,
		month: n
	};
}
// packages/components/dist/components/month-year-picker/month-year-picker-multi-lists.js
function c(e, t, n) {
	if (e == null) return [];
	let r = Array.isArray(e) ? e : [e], o = /* @__PURE__ */ new Set(), c = [];
	for (let e of r) {
		let n = s(e, t);
		if (!n) continue;
		let r = i(n, t);
		o.has(r) || (o.add(r), c.push(n));
	}
	return n === "chronological" && c.sort((e, n) => a(e, t) - a(n, t)), c;
}
function l(e, t, n) {
	return n === "iso-string" ? e.map((e) => i(e, t)) : e.map((e) => t === "year" ? { year: e.year } : {
		year: e.year,
		month: e.month ?? 1
	});
}
function u(e, n, i, a, o, s) {
	if (s) return s(e, o || "en-US");
	if (n === "year") return String(e.year);
	let c = e.month ?? 1, l;
	if (o) try {
		let t = new Date(Date.UTC(e.year, c - 1, 15));
		l = new Intl.DateTimeFormat(o, {
			month: a,
			timeZone: "UTC"
		}).format(t);
	} catch {
		l = a === "long" ? r[c - 1] ?? "" : a === "numeric" ? String(c) : t[c - 1] ?? "";
	}
	else l = a === "long" ? r[c - 1] ?? "" : a === "numeric" ? String(c) : t[c - 1] ?? "";
	return i ? `${l} ${e.year}` : l;
}
function d(e, t, n) {
	if (t === "year") return String(e.year);
	let i = e.month ?? 1;
	if (n) try {
		let t = new Date(Date.UTC(e.year, i - 1, 15));
		return new Intl.DateTimeFormat(n, {
			month: "long",
			year: "numeric",
			timeZone: "UTC"
		}).format(t);
	} catch {}
	return `${r[i - 1] ?? ""} ${e.year}`;
}
function f(e) {
	let t = Math.min(12, Math.max(1, e)), n = (e, n) => Array.from({ length: n }, (n, r) => (t - 1 + e + r) % 12 + 1);
	return [
		{
			id: "q1",
			label: "Q1",
			months: n(0, 3)
		},
		{
			id: "q2",
			label: "Q2",
			months: n(3, 3)
		},
		{
			id: "q3",
			label: "Q3",
			months: n(6, 3)
		},
		{
			id: "q4",
			label: "Q4",
			months: n(9, 3)
		},
		{
			id: "h1",
			label: "H1",
			months: n(0, 6)
		},
		{
			id: "h2",
			label: "H2",
			months: n(6, 6)
		}
	];
}
function p(e, t, n, r) {
	let i = t && e === 0, a = n !== null && e < n, o = r !== null && e > r;
	return {
		valid: !i && !a && !o,
		valueMissing: i,
		rangeUnderflow: a,
		rangeOverflow: o
	};
}
function m(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = new Set(e.map((e) => i(e, n)));
	for (let e of t) if (!r.has(i(e, n))) return !1;
	return !0;
}
export { l as a, o as c, s as d, u as i, a as l, f as n, m as o, d as r, c as s, p as t, i as u };
