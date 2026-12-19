// packages/components/dist/components/backdrop/backdrop-format.js
function e(e, t) {
	if (!Number.isFinite(e)) return "";
	let n = {};
	t.numberingSystem && (n.numberingSystem = t.numberingSystem), t.compact && (n.notation = "compact"), t.percent && (n.style = "percent", n.maximumFractionDigits = 0);
	try {
		return new Intl.NumberFormat(t.locale, n).format(t.percent ? e / 100 : e);
	} catch {
		return String(e);
	}
}
function t(e, t) {
	if (e === void 0 || e === "") return;
	let n = e instanceof Date ? e : new Date(e);
	if (Number.isNaN(n.getTime())) return;
	if (t.relative) {
		let e = Math.round((n.getTime() - (t.now ?? Date.now())) / 1e3), r = [
			["day", 86400],
			["hour", 3600],
			["minute", 60],
			["second", 1]
		], [i, a] = r.find(([, t]) => Math.abs(e) >= t) ?? r[3];
		try {
			return new Intl.RelativeTimeFormat(t.locale, { numeric: "auto" }).format(Math.round(e / a), i);
		} catch {
			return n.toISOString();
		}
	}
	let r = {
		dateStyle: "medium",
		timeStyle: "short"
	};
	t.calendar && (r.calendar = t.calendar), t.timeZone && (r.timeZone = t.timeZone);
	try {
		return new Intl.DateTimeFormat(t.locale, r).format(n);
	} catch {
		try {
			return new Intl.DateTimeFormat(t.locale, r.dateStyle ? { dateStyle: "medium" } : {}).format(n);
		} catch {
			return n.toISOString();
		}
	}
}
var n = {
	kilometer: {
		unit: "mile",
		factor: .621371
	},
	meter: {
		unit: "foot",
		factor: 3.28084
	},
	kilogram: {
		unit: "pound",
		factor: 2.20462
	}
};
function r(e, t) {
	if (!Number.isFinite(e)) return "";
	let r = {};
	if (t.numberingSystem && (r.numberingSystem = t.numberingSystem), t.currency) try {
		return new Intl.NumberFormat(t.locale, {
			...r,
			style: "currency",
			currency: t.currency.trim().toUpperCase()
		}).format(e);
	} catch {}
	if (t.unit) {
		let i = t.unit.trim().toLowerCase(), a = e;
		if (t.unitSystem === "imperial" && i in n) {
			let t = n[i];
			a = Math.round(e * t.factor * 10) / 10, i = t.unit;
		}
		try {
			return new Intl.NumberFormat(t.locale, {
				...r,
				style: "unit",
				unit: i,
				unitDisplay: "short"
			}).format(a);
		} catch {}
	}
	try {
		return new Intl.NumberFormat(t.locale, r).format(e);
	} catch {
		return String(e);
	}
}
function i(e, t, n = "en") {
	let r;
	try {
		r = new Intl.Collator(n, {
			sensitivity: "base",
			numeric: !0
		});
	} catch {
		r = new Intl.Collator("en", {
			sensitivity: "base",
			numeric: !0
		});
	}
	return [...e].sort((e, n) => r.compare(t(e), t(n)));
}
function a(e, t) {
	if (typeof Intl < "u" && "Segmenter" in Intl) try {
		return [...new Intl.Segmenter(t, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {}
	return [...e];
}
function o(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 1) return e;
	let i = a(e, n);
	return i.length <= r ? e : `${i.slice(0, r - 1).join("")}…`;
}
function s(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 2) return e;
	let i = a(e, n);
	if (i.length <= r) return e;
	let o = Math.ceil((r - 1) / 2), s = r - 1 - o;
	return `${i.slice(0, o).join("")}…${s ? i.slice(-s).join("") : ""}`;
}
// packages/components/dist/components/backdrop/backdrop-plurals.js
var c = [
	48,
	1632,
	1776,
	1984,
	2406,
	2534,
	2662,
	2790,
	2918,
	3046,
	3174,
	3302,
	3430,
	3664,
	3792,
	3872,
	4160,
	6112,
	6160,
	65296
];
function l(e) {
	return [...e].map((e) => {
		let t = e.codePointAt(0), n = c.find((e) => t >= e && t <= e + 9);
		return n === void 0 ? e : String(t - n);
	}).join("");
}
function u(e) {
	return `⁨${e}⁩`;
}
function d(e, t = {}) {
	return e.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e);
}
var f = /\{(\w+),\s*plural,((?:\s*(?:=\d+|zero|one|two|few|many|other)\s*\{[^{}]*\})+)\s*\}/g, p = /(=\d+|zero|one|two|few|many|other)\s*\{([^{}]*)\}/g;
function m(e, t, n, r) {
	return d(e.replace(f, (e, i, a) => {
		let o = Number(t[i]), s = /* @__PURE__ */ new Map();
		for (let e of a.matchAll(p)) s.set(e[1], e[2]);
		let c = "other";
		try {
			c = new Intl.PluralRules(n).select(o);
		} catch {}
		return (s.get(`=${o}`) ?? s.get(c) ?? s.get("other") ?? "").replace(/#/g, r ? r(o) : String(o));
	}), t);
}
function h(e) {
	let t = [], n = 0;
	for (let t of e) if (t === "{" && n++, t === "}" && n--, n < 0) break;
	if (n !== 0) return t.push("unbalanced braces"), t;
	for (let n of e.matchAll(/\{(\w+),\s*(\w+),/g)) {
		let r = n[1];
		if (n[2] !== "plural") {
			t.push("only plural selectors are supported");
			continue;
		}
		let i = (n.index ?? 0) + n[0].length, a = 1, o = i;
		for (; i < e.length && a > 0;) e[i] === "{" && a++, e[i] === "}" && a--, i++;
		let s = e.slice(o, i - 1);
		/(^|\s)other\s*\{/.test(s) || t.push(`"${r}" has no other branch`);
	}
	return t;
}
var g = "ȧƀƈḓḗƒɠħīĵķŀḿƞǿƥɋřşŧŭṽẇẋẏẑ";
function _(e) {
	return e && `[${[...e].map((e) => {
		let t = e.toLowerCase().charCodeAt(0) - 97;
		return e >= "a" && e <= "z" ? g[t] : e >= "A" && e <= "Z" ? g[t].toUpperCase() : e;
	}).join("")} ${"!".repeat(Math.max(1, Math.ceil(e.length * .3)))}]`;
}
export { d as a, t as c, o as d, s as f, m as i, e as l, u as n, h as o, l as r, i as s, _ as t, r as u };
