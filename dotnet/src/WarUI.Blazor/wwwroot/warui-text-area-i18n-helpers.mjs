import { t as e } from "./warui-rolldown-runtime.mjs";
import { i as t } from "./warui-formatters.mjs";
import { r as n } from "./warui-catalog.mjs";
import { t as r } from "./warui-digits.mjs";
import { i, t as a } from "./warui-i18n-kit.mjs";
// packages/components/dist/components/text-area/text-area-i18n-types.js
var o = [
	"isolate",
	"plaintext",
	"none"
], s = ["metric", "imperial"], c = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr"
], l = new Set(o), u = new Set(s), d = new Set(c), f = {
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
}, p = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0D7F\u0E00-\u0FFF\u1000-\u109F]/u;
// packages/components/dist/components/text-area/text-area-i18n-normalize.js
function m(e) {
	if (typeof e != "string") return "isolate";
	let t = e.trim().toLowerCase();
	return l.has(t) ? t : "isolate";
}
function h(e) {
	if (typeof e != "string") return;
	let t = e.trim().toLowerCase();
	return u.has(t) ? t : void 0;
}
function g(e) {
	if (typeof e != "string") return "horizontal-tb";
	let t = e.trim().toLowerCase();
	return d.has(t) ? t : "horizontal-tb";
}
function _(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (t) try {
		return Intl.getCanonicalLocales(t)[0];
	} catch {
		return;
	}
}
function v(e, t) {
	let n = _(e) ?? "en", r = t?.trim().toLowerCase();
	if (!r || !/^[a-z0-9]{3,8}$/.test(r)) return n;
	try {
		let e = `${n.split("-u-")[0]}-u-nu-${r}`;
		return new Intl.NumberFormat(e).resolvedOptions().numberingSystem === r ? e : n;
	} catch {
		return n;
	}
}
function y(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string") return;
	let t = e.trim();
	if (!t) return;
	let n = r(t), i = Number(n);
	return Number.isFinite(i) ? i : void 0;
}
function b(e, n) {
	if (!Number.isFinite(e)) return "";
	let r = v(n.locale, n.numberingSystem), i = n.numberFormat;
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
// packages/components/dist/components/text-area/text-area-i18n-format.js
function x(e, t) {
	if (!Number.isFinite(e)) return "";
	let n = v(t.locale, t.numberingSystem), r = { ...t.numberFormat };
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
		if (t.unitSystem === "imperial" && i in f) {
			if (i === "celsius") o = e * 9 / 5 + 32, i = "fahrenheit";
			else {
				let t = f[i];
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
	return b(e, {
		locale: n,
		numberFormat: t.numberFormat
	});
}
function S(e, t) {
	if (e === void 0 || e === "") return;
	let n = e instanceof Date ? e : new Date(e);
	if (Number.isNaN(n.getTime())) return;
	let r = v(t.locale, t.numberingSystem), i = {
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
function C(e) {
	let t = _(e) ?? "en";
	try {
		let e = new Intl.Locale(t), n = e.getWeekInfo?.() ?? e.weekInfo;
		if (n?.firstDay && n.firstDay >= 1 && n.firstDay <= 7) return n.firstDay;
	} catch {}
	let n = new Intl.Locale(t).maximize().region ?? "US";
	return n === "SA" || n === "US" || n === "CA" || n === "JP" ? 7 : n === "AE" || n === "EG" || n === "IL" ? 6 : 1;
}
function w(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function T(e, t, r = {}, i = {}) {
	if (n(e).length > 0) return "";
	let a = v(t, i.numberingSystem), o = (e, t) => {
		if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, n) => {
			if (n) {
				let t = w(r, n);
				return t === void 0 ? e : typeof t == "number" ? b(t, {
					locale: a,
					numberFormat: i.numberFormat
				}) : String(t);
			}
			return t === void 0 ? e : b(t, {
				locale: a,
				numberFormat: i.numberFormat
			});
		});
		let n = w(r, e.argument);
		if (e.type === "select") {
			let r = w(e.variants, String(n)) ?? e.variants.other;
			return o(r, t);
		}
		let s = typeof n == "number" && Number.isFinite(n) ? n : 0, c = "other";
		try {
			c = new Intl.PluralRules(a, i.pluralRules ?? {}).select(s);
		} catch {
			c = new Intl.PluralRules("en").select(s);
		}
		let l = w(e.variants, `=${s}`) ?? w(e.variants, c) ?? e.variants.other;
		return o(l, s);
	};
	return o(e);
}
// packages/components/dist/components/text-area/text-area-i18n-labels.js
function E(e, t = "en") {
	if (!e) return [];
	if (typeof Intl < "u" && "Segmenter" in Intl) try {
		return [...new Intl.Segmenter(t, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		return [...e];
	}
	return [...e];
}
function D(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i = E(e, n);
	if (i.length <= r) return e;
	if (r === 1) return "…";
	let a = Math.ceil((r - 1) / 2), o = Math.floor((r - 1) / 2);
	return `${i.slice(0, a).join("")}…${o > 0 ? i.slice(-o).join("") : ""}`;
}
function O(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i = E(e, n);
	return i.length <= r ? e : r === 1 ? "…" : `${i.slice(0, r - 1).join("")}…`;
}
function k(e, t = "en", n) {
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
function A(e, t = !1) {
	if (!e) return e;
	let n = [...e].map((e) => a[e] ?? e).join(""), r = Math.max(1, Math.ceil(e.length * .3));
	return `${t ? "[!UNTRANSLATED: " : "["}${n} ${"!".repeat(r)}]`;
}
function j(e) {
	return !!(e && p.test(e));
}
// packages/components/dist/components/text-area/text-area-i18n-more.js
function M(e, t, n = "en", r) {
	return i(e, t, n, r);
}
// packages/components/dist/components/text-area/text-area-i18n-helpers.js
var N = /* @__PURE__ */ e({
	TEXT_AREA_BIDI_MODES: () => o,
	TEXT_AREA_UNIT_SYSTEMS: () => s,
	TEXT_AREA_WRITING_MODES: () => c,
	abbreviateTextAreaLabel: () => O,
	applyNumberingSystem: () => v,
	formatTextAreaDate: () => S,
	formatTextAreaMessage: () => T,
	formatTextAreaNumber: () => b,
	formatTextAreaQuantity: () => x,
	getAbbreviatedTextAreaLabel: () => O,
	getLocaleWeekStart: () => C,
	getNormalizedBidi: () => m,
	getNormalizedUnitSystem: () => h,
	getNormalizedWritingMode: () => g,
	getPseudoLocaleText: () => A,
	getSortedTextAreaLabels: () => k,
	getTruncatedBidiMiddle: () => D,
	getValidBcp47Locale: () => _,
	hasTallScript: () => j,
	normalizeBidi: () => m,
	normalizeUnitSystem: () => h,
	normalizeWritingMode: () => g,
	parseLocalizedNumber: () => y,
	sortTextAreaItemsByLocale: () => M,
	sortTextAreaLabels: () => k,
	toPseudoLocaleText: () => A,
	truncateBidiMiddle: () => D,
	validBcp47Locale: () => _,
	withNumberingSystem: () => v
});
export { _, k as a, s as b, S as c, C as d, v as f, g, h, A as i, T as l, m, M as n, D as o, b as p, O as r, j as s, N as t, x as u, y as v, c as x, o as y };
