import { t as e } from "./warui-rolldown-runtime.mjs";
import { i as t } from "./warui-formatters.mjs";
import { t as n } from "./warui-digits.mjs";
import { r } from "./warui-catalog.mjs";
// packages/components/dist/components/text-area/text-area-i18n-core.js
var i = [
	"isolate",
	"plaintext",
	"none"
], a = ["metric", "imperial"], o = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr"
], s = new Set(i), c = new Set(a), l = new Set(o), u = {
	a: "ȧ",
	b: "ƀ",
	c: "ƈ",
	d: "ḓ",
	e: "ḗ",
	f: "ƒ",
	g: "ɠ",
	h: "ħ",
	i: "ī",
	j: "ĵ",
	k: "ķ",
	l: "ŀ",
	m: "ḿ",
	n: "ƞ",
	o: "ǿ",
	p: "ƥ",
	q: "ɋ",
	r: "ř",
	s: "ş",
	t: "ŧ",
	u: "ŭ",
	v: "ṽ",
	w: "ẇ",
	x: "ẋ",
	y: "ẏ",
	z: "ẑ",
	A: "Ȧ",
	B: "Ɓ",
	C: "Ƈ",
	D: "Ḓ",
	E: "Ḗ",
	F: "Ƒ",
	G: "Ɠ",
	H: "Ħ",
	I: "Ī",
	J: "Ĵ",
	K: "Ķ",
	L: "Ŀ",
	M: "Ḿ",
	N: "Ƞ",
	O: "Ǿ",
	P: "Ƥ",
	Q: "Ɋ",
	R: "Ř",
	S: "Ş",
	T: "Ŧ",
	U: "Ŭ",
	V: "Ṽ",
	W: "Ẇ",
	X: "Ẋ",
	Y: "Ẏ",
	Z: "Ẑ"
}, d = {
	kilometer: {
		unit: "mile",
		factor: .621371
	},
	meter: {
		unit: "foot",
		factor: 3.28084
	},
	centimeter: {
		unit: "inch",
		factor: .393701
	},
	millimeter: {
		unit: "inch",
		factor: .0393701
	},
	kilogram: {
		unit: "pound",
		factor: 2.20462
	},
	gram: {
		unit: "ounce",
		factor: .035274
	},
	liter: {
		unit: "gallon",
		factor: .264172
	},
	celsius: {
		unit: "fahrenheit",
		factor: 1
	}
}, f = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0D7F\u0E00-\u0FFF\u1000-\u109F]/u;
function p(e) {
	if (typeof e != "string") return "isolate";
	let t = e.trim().toLowerCase();
	return s.has(t) ? t : "isolate";
}
function m(e) {
	if (typeof e != "string") return;
	let t = e.trim().toLowerCase();
	return c.has(t) ? t : void 0;
}
function h(e) {
	if (typeof e != "string") return "horizontal-tb";
	let t = e.trim().toLowerCase();
	return l.has(t) ? t : "horizontal-tb";
}
function g(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (t) try {
		return Intl.getCanonicalLocales(t)[0];
	} catch {
		return;
	}
}
function _(e, t) {
	let n = g(e) ?? "en", r = t?.trim().toLowerCase();
	if (!r || !/^[a-z0-9]{3,8}$/.test(r)) return n;
	try {
		let e = `${n.split("-u-")[0]}-u-nu-${r}`;
		return new Intl.NumberFormat(e).resolvedOptions().numberingSystem === r ? e : n;
	} catch {
		return n;
	}
}
function v(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string") return;
	let t = e.trim();
	if (!t) return;
	let r = n(t), i = Number(r);
	return Number.isFinite(i) ? i : void 0;
}
function y(e, n) {
	if (!Number.isFinite(e)) return "";
	let r = _(n.locale, n.numberingSystem), i = n.numberFormat;
	if (i) try {
		return t(e, r, i);
	} catch {
		let n = { ...i };
		delete n.style, delete n.currency, delete n.unit;
		try {
			return t(e, r, n);
		} catch {}
	}
	try {
		return t(e, r);
	} catch {
		return String(e);
	}
}
function b(e, t) {
	if (!Number.isFinite(e)) return "";
	let n = _(t.locale, t.numberingSystem), r = { ...t.numberFormat };
	delete r.style, delete r.currency, delete r.unit;
	let i = t.currency?.trim().toUpperCase();
	if (i) try {
		return new Intl.NumberFormat(n, {
			...r,
			style: "currency",
			currency: i,
			...t.currencyDisplay ? { currencyDisplay: t.currencyDisplay } : {}
		}).format(e);
	} catch {}
	let a = t.unit?.trim().toLowerCase();
	if (a) {
		let i = a, o = e;
		if (t.unitSystem === "imperial" && i in d) {
			if (i === "celsius") o = e * 9 / 5 + 32, i = "fahrenheit";
			else {
				let t = d[i];
				o = Math.round(e * t.factor * 10) / 10, i = t.unit;
			}
		}
		try {
			return new Intl.NumberFormat(n, {
				...r,
				style: "unit",
				unit: i,
				unitDisplay: t.unitDisplay ?? "short"
			}).format(o);
		} catch {}
	}
	return y(e, {
		locale: n,
		numberFormat: t.numberFormat
	});
}
function x(e, t) {
	if (e === void 0 || e === "") return;
	let n = e instanceof Date ? e : new Date(e);
	if (Number.isNaN(n.getTime())) return;
	let r = _(t.locale, t.numberingSystem), i = {
		dateStyle: t.dateFormat ? void 0 : "medium",
		...t.dateFormat
	};
	t.calendar?.trim() && (i.calendar = t.calendar.trim()), t.timeZone?.trim() && (i.timeZone = t.timeZone.trim());
	try {
		return new Intl.DateTimeFormat(r, i).format(n);
	} catch {
		try {
			return new Intl.DateTimeFormat(r, { dateStyle: "medium" }).format(n);
		} catch {
			return n.toISOString().slice(0, 10);
		}
	}
}
function S(e) {
	let t = g(e) ?? "en";
	try {
		let e = new Intl.Locale(t), n = e.getWeekInfo?.() ?? e.weekInfo;
		if (n?.firstDay && n.firstDay >= 1 && n.firstDay <= 7) return n.firstDay;
	} catch {}
	let n = new Intl.Locale(t).maximize().region ?? "US";
	return n === "SA" || n === "US" || n === "CA" || n === "JP" ? 7 : n === "AE" || n === "EG" || n === "IL" ? 6 : 1;
}
function C(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function w(e, t, n = {}, i = {}) {
	if (r(e).length > 0) return "";
	let a = _(t, i.numberingSystem), o = (e, t) => {
		if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, r) => {
			if (r) {
				let t = C(n, r);
				return t === void 0 ? e : typeof t == "number" ? y(t, {
					locale: a,
					numberFormat: i.numberFormat
				}) : String(t);
			}
			return t === void 0 ? e : y(t, {
				locale: a,
				numberFormat: i.numberFormat
			});
		});
		let r = C(n, e.argument);
		if (e.type === "select") {
			let n = C(e.variants, String(r)) ?? e.variants.other;
			return o(n, t);
		}
		let s = typeof r == "number" && Number.isFinite(r) ? r : 0, c = "other";
		try {
			c = new Intl.PluralRules(a, i.pluralRules ?? {}).select(s);
		} catch {
			c = new Intl.PluralRules("en").select(s);
		}
		let l = C(e.variants, `=${s}`) ?? C(e.variants, c) ?? e.variants.other;
		return o(l, s);
	};
	return o(e);
}
function T(e, t = "en") {
	if (!e) return [];
	if (typeof Intl < "u" && "Segmenter" in Intl) try {
		return [...new Intl.Segmenter(t, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		return [...e];
	}
	return [...e];
}
function E(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i = T(e, n);
	if (i.length <= r) return e;
	if (r === 1) return "…";
	let a = Math.ceil((r - 1) / 2), o = Math.floor((r - 1) / 2);
	return `${i.slice(0, a).join("")}…${o > 0 ? i.slice(-o).join("") : ""}`;
}
function D(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i = T(e, n);
	return i.length <= r ? e : r === 1 ? "…" : `${i.slice(0, r - 1).join("")}…`;
}
function O(e, t = "en", n) {
	let r;
	try {
		r = new Intl.Collator(t, {
			sensitivity: "base",
			numeric: !0,
			...n
		});
	} catch {
		r = new Intl.Collator("en", {
			sensitivity: "base",
			numeric: !0
		});
	}
	return e.map((e) => typeof e == "string" ? e : "").sort((e, t) => e && t ? r.compare(e, t) : Number(!e) - Number(!t));
}
function k(e, t = !1) {
	if (!e) return e;
	let n = [...e].map((e) => u[e] ?? e).join(""), r = Math.max(1, Math.ceil(e.length * .3));
	return `${t ? "[!UNTRANSLATED: " : "["}${n} ${"!".repeat(r)}]`;
}
function A(e) {
	return !!(e && f.test(e));
}
// packages/components/dist/components/text-area/text-area-i18n-more.js
function j(e, t, n = "en", r) {
	let i;
	try {
		i = new Intl.Collator(n, {
			sensitivity: "base",
			numeric: !0,
			...r
		});
	} catch {
		i = new Intl.Collator("en", {
			sensitivity: "base",
			numeric: !0
		});
	}
	return [...e].sort((e, n) => i.compare(t(e), t(n)));
}
// packages/components/dist/components/text-area/text-area-i18n-helpers.js
var M = /* @__PURE__ */ e({
	TEXT_AREA_BIDI_MODES: () => i,
	TEXT_AREA_UNIT_SYSTEMS: () => a,
	TEXT_AREA_WRITING_MODES: () => o,
	abbreviateTextAreaLabel: () => D,
	formatTextAreaDate: () => x,
	formatTextAreaMessage: () => w,
	formatTextAreaNumber: () => y,
	formatTextAreaQuantity: () => b,
	getLocaleWeekStart: () => S,
	hasTallScript: () => A,
	normalizeBidi: () => p,
	normalizeUnitSystem: () => m,
	normalizeWritingMode: () => h,
	parseLocalizedNumber: () => v,
	sortTextAreaItemsByLocale: () => j,
	sortTextAreaLabels: () => O,
	toPseudoLocaleText: () => k,
	truncateBidiMiddle: () => E,
	validBcp47Locale: () => g,
	withNumberingSystem: () => _
});
export { O as _, o as a, g as b, w as c, S as d, A as f, v as g, h, a as i, y as l, m, j as n, D as o, p, i as r, x as s, M as t, b as u, k as v, _ as x, E as y };
