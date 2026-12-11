import { t as e } from "./warui-digits.mjs";
import { n as t, o as n, r, u as i } from "./warui-catalog.mjs";
// packages/components/dist/components/slider/slider-i18n.js
var a = {
	sliderField: "Curseur",
	sliderReset: "Réinitialisé à {value}",
	sliderInvalidInput: "Saisissez une valeur valide.",
	sliderDisabled: "Désactivé",
	sliderReadOnly: "Lecture seule",
	sliderDecrease: "Diminuer",
	sliderIncrease: "Augmenter",
	sliderEmpty: "Aucune valeur sélectionnée",
	sliderSelected: "Sélectionné",
	sliderLoading: "Enregistrement…",
	sliderRetry: "Réessayer",
	sliderResetButton: "Réinitialiser",
	sliderMute: "Couper le son",
	sliderUnmute: "Activer le son",
	sliderMuted: "Muet",
	sliderLocaleChanged: "Langue changée en {locale}",
	sliderItemsCount: {
		type: "plural",
		argument: "count",
		variants: {
			"=0": "Aucun élément",
			one: "# élément",
			other: "# éléments"
		}
	},
	sliderHours: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# heure",
			other: "# heures"
		}
	},
	sliderMinutes: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# minute",
			other: "# minutes"
		}
	},
	sliderSeconds: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# seconde",
			other: "# secondes"
		}
	},
	sliderHour: "1 heure",
	sliderMinute: "1 minute",
	sliderSecond: "1 seconde"
}, o = {
	sliderField: "Schieberegler",
	sliderReset: "Zurückgesetzt auf {value}",
	sliderInvalidInput: "Geben Sie einen gültigen Wert ein.",
	sliderDisabled: "Deaktiviert",
	sliderReadOnly: "Schreibgeschützt",
	sliderDecrease: "Verringern",
	sliderIncrease: "Erhöhen",
	sliderEmpty: "Kein Wert ausgewählt",
	sliderSelected: "Ausgewählt",
	sliderLoading: "Speichern…",
	sliderRetry: "Erneut versuchen",
	sliderResetButton: "Zurücksetzen",
	sliderMute: "Stummschalten",
	sliderUnmute: "Ton einschalten",
	sliderMuted: "Stumm",
	sliderLocaleChanged: "Sprache geändert zu {locale}",
	sliderItemsCount: {
		type: "plural",
		argument: "count",
		variants: {
			"=0": "Keine Elemente",
			one: "# Element",
			other: "# Elemente"
		}
	},
	sliderHour: "1 Stunde",
	sliderHours: "{count} Stunden",
	sliderMinute: "1 Minute",
	sliderMinutes: "{count} Minuten",
	sliderSecond: "1 Sekunde",
	sliderSeconds: "{count} Sekunden"
}, s = {
	sliderField: "شريط التمرير",
	sliderReset: "إعادة التعيين إلى {value}",
	sliderInvalidInput: "أدخل قيمة صالحة.",
	sliderDisabled: "معطّل",
	sliderReadOnly: "للقراءة فقط",
	sliderDecrease: "إنقاص",
	sliderIncrease: "زيادة",
	sliderEmpty: "لم يتم تحديد قيمة",
	sliderSelected: "محدّد",
	sliderLoading: "جارٍ الحفظ…",
	sliderRetry: "إعادة المحاولة",
	sliderResetButton: "إعادة تعيين",
	sliderMute: "كتم الصوت",
	sliderUnmute: "إلغاء كتم الصوت",
	sliderMuted: "مكتوم",
	sliderLocaleChanged: "تم تغيير اللغة إلى {locale}",
	sliderItemsCount: {
		type: "plural",
		argument: "count",
		variants: {
			"=0": "لا توجد عناصر",
			one: "عنصر واحد",
			two: "عنصران",
			few: "# عناصر",
			many: "# عنصراً",
			other: "# عنصر"
		}
	},
	sliderHour: "ساعة واحدة",
	sliderHours: "{count} ساعات",
	sliderMinute: "دقيقة واحدة",
	sliderMinutes: "{count} دقائق",
	sliderSeconds: "{count} ثوانٍ",
	sliderSecond: "ثانية واحدة"
}, c = {
	sliderField: "スライダー",
	sliderReset: "{value} にリセット",
	sliderInvalidInput: "有効な値を入力してください。",
	sliderDisabled: "無効",
	sliderReadOnly: "読み取り専用",
	sliderDecrease: "減らす",
	sliderIncrease: "増やす",
	sliderEmpty: "値が選択されていません",
	sliderSelected: "選択済み",
	sliderLoading: "保存中…",
	sliderRetry: "再試行",
	sliderResetButton: "リセット",
	sliderMute: "ミュート",
	sliderUnmute: "ミュート解除",
	sliderMuted: "ミュート中",
	sliderLocaleChanged: "言語が {locale} に変更されました",
	sliderItemsCount: {
		type: "plural",
		argument: "count",
		variants: {
			"=0": "項目なし",
			other: "# 件"
		}
	},
	sliderHour: "1 時間",
	sliderHours: "{count} 時間",
	sliderMinute: "1 分",
	sliderMinutes: "{count} 分",
	sliderSecond: "1 秒",
	sliderSeconds: "{count} 秒"
}, l = {
	sliderField: "Suwak",
	sliderReset: "Przywrócono {value}",
	sliderInvalidInput: "Wprowadź prawidłową wartość.",
	sliderDisabled: "Wyłączony",
	sliderReadOnly: "Tylko do odczytu",
	sliderDecrease: "Zmniejsz",
	sliderIncrease: "Zwiększ",
	sliderEmpty: "Nie wybrano wartości",
	sliderSelected: "Wybrano",
	sliderLoading: "Zapisywanie…",
	sliderRetry: "Ponów",
	sliderResetButton: "Resetuj",
	sliderMute: "Wycisz",
	sliderUnmute: "Wyłącz wyciszenie",
	sliderMuted: "Wyciszony",
	sliderLocaleChanged: "Zmieniono język na {locale}",
	sliderItemsCount: {
		type: "plural",
		argument: "count",
		variants: {
			"=0": "Brak elementów",
			one: "# element",
			few: "# elementy",
			many: "# elementów",
			other: "# elementu"
		}
	},
	sliderHour: "1 godzina",
	sliderHours: "{count} godz.",
	sliderMinute: "1 minuta",
	sliderMinutes: "{count} min.",
	sliderSecond: "1 sekunda",
	sliderSeconds: "{count} sek."
}, u = {
	fr: () => Promise.resolve(a),
	de: () => Promise.resolve(o),
	ar: () => Promise.resolve(s),
	ja: () => Promise.resolve(c),
	pl: () => Promise.resolve(l)
};
function d(e) {
	let t = e.trim();
	if (!t.startsWith("{") || !t.endsWith("}")) return null;
	let n = t.slice(1, -1), r = n.indexOf(",");
	if (r === -1) return null;
	let i = n.indexOf(",", r + 1);
	if (i === -1) return null;
	let a = n.slice(0, r).trim(), o = n.slice(r + 1, i).trim();
	if (!a || o !== "plural" && o !== "select") return null;
	let s = n.slice(i + 1), c = {}, l = 0;
	for (; l < s.length;) {
		for (; l < s.length && /\s/.test(s[l]);) l += 1;
		if (l >= s.length) break;
		let e = l;
		for (; l < s.length && !/\s|\{/.test(s[l]);) l += 1;
		let t = s.slice(e, l).trim();
		for (; l < s.length && /\s/.test(s[l]);) l += 1;
		if (!t || s[l] !== "{") return null;
		l += 1;
		let n = l, r = 1;
		for (; l < s.length && r > 0;) s[l] === "{" ? r += 1 : s[l] === "}" && --r, l += 1;
		if (r !== 0) return null;
		let i = s.slice(n, l - 1);
		c[t] = d(i) ?? i;
	}
	return Object.hasOwn(c, "other") ? {
		type: o,
		argument: a,
		variants: c
	} : null;
}
function f(e) {
	if (typeof e == "string") {
		let t = r(e);
		if (t.length > 0) return t;
		if (/^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(e)) {
			let t = d(e);
			return t ? r(t) : ["Invalid ICU plural/select message"];
		}
		return [];
	}
	return r(e);
}
function p(e, t = "en", r) {
	let i = n(t);
	if (typeof r == "function") try {
		return r(e, i) || "other";
	} catch {
		return "other";
	}
	try {
		return new Intl.PluralRules(i, r ?? void 0).select(e);
	} catch {
		return e === 1 ? "one" : "other";
	}
}
function m(e, t, n, r, a) {
	let o = a ? { numberingSystem: a } : {}, s = (e) => {
		try {
			return i(e, t, o);
		} catch {
			return String(e);
		}
	};
	if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, t) => {
		if (t) {
			let r = Object.hasOwn(n, t) ? n[t] : void 0;
			return r === void 0 ? e : typeof r == "number" && a ? s(r) : String(r);
		}
		let r = typeof n.count == "number" ? n.count : typeof n.raw == "number" ? n.raw : void 0;
		return r === void 0 ? e : s(r);
	});
	let c = Object.hasOwn(n, e.argument) ? n[e.argument] : void 0;
	if (e.type === "select") return m((c !== void 0 && Object.hasOwn(e.variants, String(c)) ? e.variants[String(c)] : void 0) ?? e.variants.other, t, n, r, a);
	let l = typeof c == "number" && Number.isFinite(c) ? c : 0, u = `=${l}`, d = p(l, t, r), f = (Object.hasOwn(e.variants, u) ? e.variants[u] : void 0) ?? (Object.hasOwn(e.variants, d) ? e.variants[d] : void 0) ?? e.variants.other;
	return f === void 0 ? s(l) : m(f, t, {
		...n,
		count: l
	}, r, a);
}
function h(e, i = "en", a = {}, o, s) {
	let c = n(i);
	if (typeof e == "string") {
		let n = /^\s*\{[^,]+,\s*(plural|select)\s*,/i.test(e) ? d(e) : null;
		return n ? m(n, c, a, o, s) : !o && !s ? t(e, c, a) : m(e, c, a, o, s);
	}
	if (e && typeof e == "object") {
		if (r(e).length === 0) return m(e, c, a, o, s);
		let n = e.variants;
		if (n && typeof n.other == "string") return t(n.other, c, a);
	}
	return "";
}
function g(e, t) {
	try {
		let r = Intl;
		if (typeof r.Segmenter == "function") {
			let i = new r.Segmenter(n(t), { granularity: "grapheme" });
			return Array.from(i.segment(e), (e) => e.segment);
		}
	} catch {}
	return Array.from(e);
}
function _(e, t, n = "en") {
	if (!e || !Number.isFinite(t) || t <= 0) return e;
	let r = Math.max(3, Math.floor(t)), i = g(e, n);
	if (i.length <= r) return e;
	let a = r - 1, o = Math.ceil(a / 2), s = Math.floor(a / 2);
	return `${i.slice(0, o).join("")}…${s > 0 ? i.slice(-s).join("") : ""}`;
}
function v(e, t = "en", n = 12) {
	let r = e.trim();
	if (!r) return e;
	let i = Math.max(3, Math.floor(n)), a = g(r, t);
	if (a.length <= i) return r;
	let o = r.split(/\s+/).filter(Boolean);
	if (o.length >= 2) {
		let e = o.map((e, n) => n === o.length - 1 ? e : `${g(e, t)[0] ?? ""}.`).join(" ");
		if (g(e, t).length <= i) return e;
	}
	return `${a.slice(0, i - 1).join("").trimEnd()}…`;
}
function y(e, t, r = "en", i) {
	let a = n(r);
	try {
		return new Intl.Collator(a, i).compare(e, t);
	} catch {
		return e.localeCompare(t);
	}
}
function b(e, t, r = "en", i) {
	let a = n(r), o = [...e].sort((e, n) => y(t(e), t(n), a, i)), s = /* @__PURE__ */ new Map();
	for (let e of o) {
		let n = g(t(e).trim(), a)[0]?.toLocaleUpperCase(a) || "#", r = n;
		for (let e of s.keys()) if (y(e, n, a, {
			sensitivity: "base",
			...i
		}) === 0) {
			r = e;
			break;
		}
		let o = s.get(r);
		o ? o.push(e) : s.set(r, [e]);
	}
	return Array.from(s.entries()).map(([e, t]) => ({
		key: e,
		items: t
	}));
}
var x = {
	a: "äá",
	e: "ëé",
	i: "ïí",
	o: "öó",
	u: "üú",
	A: "Ä",
	E: "Ë",
	I: "Ï",
	O: "Ö",
	U: "Ü",
	c: "ç",
	n: "ñ",
	s: "š",
	y: "ÿ",
	z: "ž"
};
function S(e, t = {}) {
	if (!e) return e;
	let { expand: n = !0, accent: r = !0, markUntranslated: i = !0, translated: a = !1 } = t, o = e.replace(/(\{[\w-]+\})|([^{]+)/g, (e, t) => {
		if (t) return t;
		if (!r && !n) return e;
		let i = "";
		for (let t of e) r && Object.hasOwn(x, t) ? i += x[t] : i += t;
		if (n) {
			let t = Math.max(2, Math.ceil(e.trim().length * .25));
			e.trim().length > 0 && (i = `${i}${"~".repeat(Math.min(6, t))}`);
		}
		return i;
	});
	return i && !a ? `[!! ${o} !!]` : `[${o}]`;
}
function C(e = "en") {
	let t = n(e);
	try {
		let e = new Intl.Locale(t), n = e.getWeekInfo?.() ?? e.weekInfo;
		if (n && typeof n.firstDay == "number") return n.firstDay;
	} catch {}
	let r = new Intl.Locale(t).maximize().region ?? "";
	return [
		"SA",
		"AE",
		"EG",
		"KW",
		"QA",
		"OM",
		"BH",
		"JO",
		"SY",
		"IQ"
	].includes(r) ? 6 : [
		"US",
		"CA",
		"JP",
		"IL",
		"BR",
		"MX",
		"TW",
		"HK",
		"PH",
		"CO"
	].includes(r) ? 7 : 1;
}
function w(e, t) {
	if (e !== "auto") return e;
	let r = new Intl.Locale(n(t)).maximize().region ?? "";
	return r === "US" || r === "LR" || r === "MM" ? "us" : r === "GB" ? "uk" : "metric";
}
var T = [
	{
		metric: "kilometer",
		imperial: "mile",
		toImperial: (e) => e * .621371,
		toMetric: (e) => e / .621371
	},
	{
		metric: "meter",
		imperial: "foot",
		toImperial: (e) => e * 3.28084,
		toMetric: (e) => e / 3.28084
	},
	{
		metric: "centimeter",
		imperial: "inch",
		toImperial: (e) => e * .393701,
		toMetric: (e) => e / .393701
	},
	{
		metric: "kilogram",
		imperial: "pound",
		toImperial: (e) => e * 2.20462,
		toMetric: (e) => e / 2.20462
	},
	{
		metric: "gram",
		imperial: "ounce",
		toImperial: (e) => e * .035274,
		toMetric: (e) => e / .035274
	},
	{
		metric: "liter",
		imperial: "gallon",
		toImperial: (e) => e * .264172,
		toMetric: (e) => e / .264172
	},
	{
		metric: "milliliter",
		imperial: "fluid-ounce",
		toImperial: (e) => e * .033814,
		toMetric: (e) => e / .033814
	},
	{
		metric: "celsius",
		imperial: "fahrenheit",
		toImperial: (e) => e * 9 / 5 + 32,
		toMetric: (e) => (e - 32) * 5 / 9
	},
	{
		metric: "kilometer-per-hour",
		imperial: "mile-per-hour",
		toImperial: (e) => e * .621371,
		toMetric: (e) => e / .621371
	}
];
function ee(e, t, n) {
	let r = t.trim();
	if (!r || n === "auto") return {
		value: e,
		unit: r,
		converted: !1,
		originalUnit: r
	};
	let i = n === "imperial" || n === "us", a = n === "metric", o = T.find((e) => e.metric === r || e.imperial === r);
	return o ? i && r === o.metric || n === "uk" && r === o.metric && o.metric === "kilometer" ? {
		value: o.toImperial(e),
		unit: o.imperial,
		converted: !0,
		originalUnit: r
	} : a && r === o.imperial ? {
		value: o.toMetric(e),
		unit: o.metric,
		converted: !0,
		originalUnit: r
	} : {
		value: e,
		unit: r,
		converted: !1,
		originalUnit: r
	} : {
		value: e,
		unit: r,
		converted: !1,
		originalUnit: r
	};
}
// packages/components/dist/components/slider/slider-reliability.js
var E = 16, D = [
	{
		area: "Intl formatting & whitespace",
		difference: "ICU data across V8, SpiderMonkey, and JavaScriptCore may emit U+202F narrow no-break spaces or slightly different compact suffixes.",
		mitigation: "Set `fixedLocale` (e.g. \"en-US\") and explicit `precision`/`numberFormat` for reproducible text snapshots."
	},
	{
		area: "Timers & animation frames",
		difference: "Timer clamping (4ms minimum in nested timers) and `requestAnimationFrame` cadence vary across browsers and headless environments.",
		mitigation: "Inject `clock` (e.g. `createWarSliderFakeClock()`) or disable motion via `animate=\"false\"` / `motion=\"reduce\"`."
	},
	{
		area: "Subpixel layout measurements",
		difference: "Subpixel rounding of `getBoundingClientRect()` differs slightly across DPR/zoom levels and rendering engines.",
		mitigation: "Step snapping and `precision` rounding ensure logical values remain identical across engines."
	}
], O = [
	{
		id: "default",
		label: "Default",
		attrs: {
			label: "Volume",
			min: 0,
			max: 100,
			value: 40
		}
	},
	{
		id: "with-value",
		label: "With value readout",
		attrs: {
			label: "Volume",
			min: 0,
			max: 100,
			value: 65,
			"show-value": !0
		}
	},
	{
		id: "ticks-marks",
		label: "Ticks & marks",
		attrs: {
			label: "Quality",
			min: 0,
			max: 100,
			step: 25,
			ticks: 25,
			value: 50
		}
	},
	{
		id: "disabled",
		label: "Disabled",
		attrs: {
			label: "Locked",
			min: 0,
			max: 100,
			value: 30,
			disabled: !0
		}
	},
	{
		id: "readonly",
		label: "Read-only",
		attrs: {
			label: "Status",
			min: 0,
			max: 100,
			value: 75,
			readonly: !0
		}
	},
	{
		id: "loading",
		label: "Loading",
		attrs: {
			label: "Saving",
			min: 0,
			max: 100,
			value: 50,
			loading: !0
		}
	},
	{
		id: "error",
		label: "Error state",
		attrs: {
			label: "Gain",
			min: 0,
			max: 100,
			value: 50,
			"loading-error": "Save failed"
		}
	},
	{
		id: "invalid",
		label: "Invalid",
		attrs: {
			label: "Limit",
			min: 0,
			max: 100,
			value: 50,
			invalid: !0,
			error: "Value required"
		}
	},
	{
		id: "empty",
		label: "Empty state",
		attrs: {
			label: "Empty",
			min: 0,
			max: 100,
			"empty-message": "No value selected"
		}
	},
	{
		id: "vertical",
		label: "Vertical",
		attrs: {
			label: "Fader",
			min: 0,
			max: 100,
			value: 60,
			orientation: "vertical"
		}
	},
	{
		id: "rtl",
		label: "RTL",
		attrs: {
			label: "RTL",
			min: 0,
			max: 100,
			value: 35,
			dir: "rtl"
		}
	},
	{
		id: "compact",
		label: "Compact resize",
		attrs: {
			label: "Compact",
			min: 0,
			max: 100,
			value: 50,
			"resize-mode": "compact"
		}
	},
	{
		id: "dark",
		label: "Dark theme",
		attrs: {
			label: "Dark",
			min: 0,
			max: 100,
			value: 55,
			theme: "dark"
		},
		theme: "dark"
	},
	{
		id: "high-contrast",
		label: "High contrast",
		attrs: {
			label: "Contrast",
			min: 0,
			max: 100,
			value: 55,
			theme: "high-contrast"
		},
		theme: "high-contrast"
	},
	{
		id: "reduced-motion",
		label: "Reduced motion",
		attrs: {
			label: "Static",
			min: 0,
			max: 100,
			value: 45,
			motion: "reduce"
		}
	},
	{
		id: "selected",
		label: "Selected",
		attrs: {
			label: "Active",
			min: 0,
			max: 100,
			value: 80,
			selected: !0
		}
	}
];
function k(e) {
	if (!e || !Array.isArray(e) || e.length === 0) return {
		validValues: [],
		invalidCount: 0,
		totalCount: 0,
		partial: !1
	};
	let t = e, n = [], r = 0;
	for (let e = 0; e < t.length; e += 1) {
		let i = t[e];
		typeof i == "number" && Number.isFinite(i) ? n.push(i) : r += 1;
	}
	return {
		validValues: n,
		invalidCount: r,
		totalCount: t.length,
		partial: r > 0 && n.length > 0
	};
}
function A(e, t) {
	let n = e === "aggregate" ? "Bucket means preserve overall distribution shape; narrow single-bin spikes are averaged." : e === "min-max" ? "Bucket min/max pairs preserve extreme peaks and troughs while bounding DOM elements." : e === "uniform" ? "Uniform stride sampling preserves endpoints and spacing; intermediate points between strides are omitted." : "All points are rendered without downsampling.";
	return t ? `${n} Windowing restricts the rendered range to the region surrounding the current value.` : n;
}
function j(e, t, n = "auto", r = {}) {
	if (!e || !Array.isArray(e) || e.length === 0) return {
		values: [],
		summary: {
			totalPoints: 0,
			renderedPoints: 0,
			hiddenPoints: 0,
			method: n,
			windowed: !1,
			windowStart: 0,
			windowEnd: 0,
			accuracyNote: "No data points supplied."
		}
	};
	let i = e, a = i.length, o = Number.isFinite(t) && t >= 2 ? Math.floor(t) : 200, s = n === "auto" ? r.defaultMethod ?? "aggregate" : n;
	if (s === "none" || a <= o) {
		let e = Array(a);
		for (let t = 0; t < a; t += 1) {
			let n = i[t] ?? 0;
			e[t] = Number.isFinite(n) ? n : 0;
		}
		return {
			values: e,
			summary: {
				totalPoints: a,
				renderedPoints: a,
				hiddenPoints: 0,
				method: s,
				windowed: !1,
				windowStart: 0,
				windowEnd: a,
				accuracyNote: A(s, !1)
			}
		};
	}
	if (r.windowing) {
		let e = Number.isFinite(r.focusRatio) ? Math.min(1, Math.max(0, r.focusRatio ?? .5)) : .5, t = Math.round(e * (a - 1)), n = Math.floor(o / 2), c = Math.max(0, t - n), l = c + o;
		l > a && (l = a, c = Math.max(0, l - o));
		let u = [];
		for (let e = c; e < l; e += 1) {
			let t = i[e] ?? 0;
			u.push(Number.isFinite(t) ? t : 0);
		}
		return {
			values: u,
			summary: {
				totalPoints: a,
				renderedPoints: u.length,
				hiddenPoints: Math.max(0, a - u.length),
				method: s,
				windowed: !0,
				windowStart: c,
				windowEnd: l,
				accuracyNote: A(s, !0)
			}
		};
	}
	let c = [];
	if (s === "uniform") {
		let e = Math.max(1, o - 1);
		for (let t = 0; t < o; t += 1) {
			let n = i[Math.min(a - 1, Math.round(t / e * (a - 1)))] ?? 0;
			c.push(Number.isFinite(n) ? n : 0);
		}
	} else if (s === "min-max") {
		let e = Math.max(1, Math.floor(o / 2));
		for (let t = 0; t < e; t += 1) {
			let n = Math.floor(t * a / e), r = Math.max(n + 1, Math.floor((t + 1) * a / e)), s = 1e400, l = -1e400;
			for (let e = n; e < r && e < a; e += 1) {
				let t = i[e] ?? 0, n = Number.isFinite(t) ? t : 0;
				n < s && (s = n), n > l && (l = n);
			}
			Number.isFinite(s) && c.push(s), Number.isFinite(l) && l !== s && c.length < o && c.push(l);
		}
	} else for (let e = 0; e < o; e += 1) {
		let t = Math.floor(e * a / o), n = Math.max(t + 1, Math.floor((e + 1) * a / o)), r = 0, s = 0;
		for (let e = t; e < n && e < a; e += 1) {
			let t = i[e] ?? 0;
			Number.isFinite(t) && (r += t, s += 1);
		}
		c.push(s > 0 ? r / s : 0);
	}
	return {
		values: c,
		summary: {
			totalPoints: a,
			renderedPoints: c.length,
			hiddenPoints: Math.max(0, a - c.length),
			method: s,
			windowed: !1,
			windowStart: 0,
			windowEnd: a,
			accuracyNote: A(s, !1)
		}
	};
}
function M(e, t, n = "auto", r = {}) {
	let i = e.length, a = Number.isFinite(t) && t >= 2 ? Math.floor(t) : 200, o = n === "auto" ? "uniform" : n;
	if (o === "none" || i <= a) return {
		items: [...e],
		summary: {
			totalPoints: i,
			renderedPoints: i,
			hiddenPoints: 0,
			method: o,
			windowed: !1,
			windowStart: 0,
			windowEnd: i,
			accuracyNote: A(o, !1)
		}
	};
	let s = 0;
	if (typeof r.activeValue == "number" && Number.isFinite(r.activeValue)) {
		let t = 1e400;
		for (let n = 0; n < i; n += 1) {
			let i = e[n]?.rawValue ?? e[n]?.index ?? n, a = Math.abs(i - r.activeValue);
			a < t && (t = a, s = n);
		}
	}
	if (r.windowing) {
		let t = Math.floor(a / 2), n = Math.max(0, s - t), r = n + a;
		r > i && (r = i, n = Math.max(0, r - a));
		let c = e.slice(n, r);
		return {
			items: c,
			summary: {
				totalPoints: i,
				renderedPoints: c.length,
				hiddenPoints: Math.max(0, i - c.length),
				method: o,
				windowed: !0,
				windowStart: n,
				windowEnd: r,
				accuracyNote: A(o, !0)
			}
		};
	}
	let c = /* @__PURE__ */ new Set([
		0,
		i - 1,
		s
	]), l = Math.max(1, a - 1);
	for (let e = 0; e < a && c.size < a; e += 1) {
		let t = Math.min(i - 1, Math.round(e / l * (i - 1)));
		c.add(t);
	}
	let u = Array.from(c).sort((e, t) => e - t).map((t) => e[t]);
	return {
		items: u,
		summary: {
			totalPoints: i,
			renderedPoints: u.length,
			hiddenPoints: Math.max(0, i - u.length),
			method: o,
			windowed: !1,
			windowStart: 0,
			windowEnd: i,
			accuracyNote: A(o, !1)
		}
	};
}
var N = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), te = 128;
function F(e, t) {
	let n = `${e}|${t ? JSON.stringify(t) : ""}`, r = N.get(n);
	if (!r) {
		if (N.size >= te) {
			let e = N.keys().next().value;
			e !== void 0 && N.delete(e);
		}
		r = new Intl.NumberFormat(e, t), N.set(n, r);
	}
	return r;
}
function I(e, t) {
	let n = `${e}|${t ? JSON.stringify(t) : ""}`, r = P.get(n);
	if (!r) {
		if (P.size >= te) {
			let e = P.keys().next().value;
			e !== void 0 && P.delete(e);
		}
		r = new Intl.DateTimeFormat(e, t), P.set(n, r);
	}
	return r;
}
function ne() {
	N.clear(), P.clear();
}
var L = /* @__PURE__ */ new Map(), R = null, z = 0, B = /* @__PURE__ */ new Map(), V = null, H = 0;
function re(e, t) {
	return typeof ResizeObserver > "u" ? () => {} : (R || (R = new ResizeObserver((e) => {
		for (let t of e) {
			let e = L.get(t.target);
			e && e(t);
		}
	}), z += 1), L.set(e, t), R.observe(e), () => {
		L.delete(e), R?.unobserve(e), L.size === 0 && R && (R.disconnect(), R = null);
	});
}
function ie(e, t) {
	return typeof IntersectionObserver > "u" ? (t(!0), () => {}) : (V || (V = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = B.get(t.target);
			e && e(t.isIntersecting);
		}
	}), H += 1), B.set(e, t), V.observe(e), () => {
		B.delete(e), V?.unobserve(e), B.size === 0 && V && (V.disconnect(), V = null);
	});
}
function ae() {
	return {
		resizeObserversCreated: z,
		resizeObservedElements: L.size,
		intersectionObserversCreated: H,
		intersectionObservedElements: B.size,
		sharedFormatterCacheSize: N.size + P.size
	};
}
function oe() {
	R?.disconnect(), R = null, L.clear(), z = 0, V?.disconnect(), V = null, B.clear(), H = 0;
}
function se(e = 17e11) {
	let t = Number.isFinite(e) ? e : 0, n = 1, r = /* @__PURE__ */ new Map(), i = () => {
		let e = 0;
		for (;;) {
			let n = null;
			for (let e of r.values()) e.runAt <= t && (!n || e.runAt < n.runAt || e.runAt === n.runAt && e.id < n.id) && (n = e);
			if (!n) break;
			n.intervalMs === null ? r.delete(n.id) : n.runAt += n.intervalMs, e += 1, n.callback();
		}
		return e;
	};
	return {
		now: () => t,
		setTimeout(e, i) {
			let a = n++, o = Number.isFinite(i) && i > 0 ? i : 0;
			return r.set(a, {
				id: a,
				runAt: t + o,
				intervalMs: null,
				callback: e
			}), a;
		},
		clearTimeout(e) {
			typeof e == "number" && r.delete(e);
		},
		setInterval(e, i) {
			let a = n++, o = Number.isFinite(i) && i > 0 ? i : 1;
			return r.set(a, {
				id: a,
				runAt: t + o,
				intervalMs: o,
				callback: e
			}), a;
		},
		clearInterval(e) {
			typeof e == "number" && r.delete(e);
		},
		advanceBy(e) {
			return t += Number.isFinite(e) && e > 0 ? e : 0, i();
		},
		setNow(e) {
			Number.isFinite(e) && (t = e, i());
		},
		runAll() {
			let e = 0, n = 0;
			for (; r.size > 0 && n < 100;) {
				n += 1;
				let a = null;
				for (let e of r.values()) e.intervalMs === null && (!a || e.runAt < a.runAt) && (a = e);
				if (!a) break;
				a.runAt > t && (t = a.runAt), e += i();
			}
			return e;
		},
		get pendingTimers() {
			return r.size;
		}
	};
}
function ce(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n += 1) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function le(e, t = 0, n = 100, r = 1) {
	let i = String(e ?? "default-seed"), a = ce(i) || 1, o = () => (a ^= a << 13, a ^= a >>> 17, a ^= a << 5, (a >>> 0) / 4294967296), s = Number.isFinite(t) ? t : 0, c = Number.isFinite(n) && n > s ? n : s + 100, l = Number.isFinite(r) && r > 0 ? r : 1, u = s, d = 0, f = [];
	for (let e = 0; e < 12; e += 1) {
		let t = s + o() * (c - s), n = s + Math.round((t - s) / l) * l;
		u = Math.min(c, Math.max(s, n)), Number.isFinite(u) || (f.push(`Step ${e}: non-finite value`), u = s), d = d * 31 + Math.round(u * 1e3) >>> 0;
	}
	return {
		seed: i,
		steps: 12,
		finalValue: u,
		checksum: d,
		anomalies: f
	};
}
async function ue(e, t) {
	if (typeof t == "function") return await t(e);
	switch (e) {
		case "zoom":
		case "export": return await import("./warui-dist.mjs").then((e) => e.Pr);
		case "editor": return await import("./warui-slider-theme.mjs").then((e) => e.S);
		case "diagnostics": return await import("./warui-dist.mjs").then((e) => e.Wr);
	}
}
// packages/components/dist/components/slider/slider-model.js
var de = {
	fromAttribute: (e) => {
		if (e === null) return null;
		let t = e.trim().toLowerCase();
		if (t === "" || t === "true") return !0;
		if (t === "false") return !1;
		let n = Number(t);
		return Number.isFinite(n) && n > 0 ? n : null;
	},
	toAttribute: (e) => e === null || e === !1 ? null : e === !0 ? "" : String(e)
}, fe = {
	fromAttribute: (e) => e === null || e.trim().toLowerCase() !== "false",
	toAttribute: (e) => e ? null : "false"
}, U = 864e5, pe = Date.UTC(2025, 0, 1), me = Date.UTC(2025, 11, 31);
function he(e, t = "label", n = "value") {
	return !Array.isArray(e) || e.length === 0 ? [] : e.map((e, r) => {
		if (typeof e == "string" || typeof e == "number") return {
			index: r,
			key: e,
			label: String(e)
		};
		let i = e && typeof e == "object" ? e : {}, a = i[n] ?? i.key ?? i.value ?? i[t] ?? r, o = typeof a == "string" || typeof a == "number" ? a : String(r), s = i[t] ?? i.label ?? o;
		return {
			index: r,
			key: o,
			label: String(typeof s == "string" || typeof s == "number" ? s : o)
		};
	});
}
function W(e) {
	if (!Number.isFinite(e)) return 0;
	let t = String(e).toLowerCase(), n = t.indexOf("e");
	if (n !== -1) {
		let e = t.slice(0, n), r = Number(t.slice(n + 1)), i = e.indexOf("."), a = i === -1 ? 0 : e.length - i - 1;
		return Math.max(0, a - r);
	}
	let r = t.indexOf(".");
	return r === -1 ? 0 : t.length - r - 1;
}
function G(t, n) {
	if (t == null) return null;
	if (n === "number") {
		if (typeof t == "number") return Number.isFinite(t) ? t : null;
		if (typeof t == "string") {
			let n = e(t).replace(/\u2212/g, "-").replace(/\u066B/g, ".").trim();
			if (!n) return null;
			let r = Number(n);
			return Number.isFinite(r) ? r : null;
		}
		return null;
	}
	if (n === "date") {
		if (t instanceof Date) {
			let e = t.getTime();
			return Number.isFinite(e) ? e : null;
		}
		if (typeof t == "number") return Number.isFinite(t) ? t : null;
		if (typeof t == "string") {
			let n = e(t).trim();
			if (!n) return null;
			if (/^-?\d+(\.\d+)?$/.test(n)) {
				let e = Number(n);
				return Number.isFinite(e) ? e : null;
			}
			let r = Date.parse(n);
			return Number.isFinite(r) ? r : null;
		}
		return null;
	}
	if (n === "time") {
		if (typeof t == "number") return Number.isFinite(t) ? t : null;
		if (t instanceof Date) return t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds();
		if (typeof t == "string") {
			let n = e(t).trim();
			if (!n) return null;
			let r = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(n);
			if (r) {
				let e = Number(r[1]), t = Number(r[2]), n = r[3] ? Number(r[3]) : 0;
				return e * 3600 + t * 60 + n;
			}
			let i = Number(n);
			return Number.isFinite(i) ? i : null;
		}
		return null;
	}
	if (typeof t == "number") return Number.isFinite(t) ? t : null;
	if (typeof t == "string") {
		let n = e(t).trim();
		if (!n) return null;
		let r = /^(\d+):(\d{2}):(\d{2})$/.exec(n);
		if (r) return Number(r[1]) * 3600 + Number(r[2]) * 60 + Number(r[3]);
		let i = /^(\d+):(\d{2})$/.exec(n);
		if (i) return Number(i[1]) * 60 + Number(i[2]);
		let a = Number(n);
		return Number.isFinite(a) ? a : null;
	}
	return null;
}
function ge(t, n) {
	let r = e(t).replace(/\u066B/g, ".").replace(/\u066C/g, ",").replace(/\u066A/g, "%").trim();
	if (!r) return null;
	let i = ",", a = ".";
	try {
		let e = new Intl.NumberFormat(n).formatToParts(12345.6);
		for (let t of e) t.type === "group" && (i = t.value), t.type === "decimal" && (a = t.value);
	} catch {}
	let o = r.replace(/\u2212/g, "-").replace(/[\s\u00a0\u202f%+$€£¥]/g, "");
	if (!o || o === "-" || o === "." || o === ",") return null;
	let s = i && o.includes(i), c = a && o.includes(a);
	if (a === "," && i === ".") {
		if (c) o = o.split(i).join("").replace(a, ".");
		else if (s) {
			let e = o.split(".");
			e.length === 2 && e[1] && e[1].length !== 3 || (o = e.join(""));
		}
	} else s && (o = o.split(i).join("")), a !== "." && c && (o = o.replace(a, "."));
	if (!/^-?\d+(\.\d+)?$/.test(o)) return null;
	let l = Number(o);
	return Number.isFinite(l) ? l : null;
}
function _e(e, t, n, r) {
	if (r > 0) return {
		min: 0,
		max: Math.max(0, r - 1),
		reversedBounds: !1
	};
	let i = n === "date" ? pe : 0, a = n === "date" ? me : n === "time" ? 86400 : n === "duration" ? 3600 : 100, o = G(e, n) ?? i, s = G(t, n) ?? a;
	return o > s ? {
		min: s,
		max: o,
		reversedBounds: !0
	} : {
		min: o,
		max: s,
		reversedBounds: !1
	};
}
function ve(e, t, n) {
	return n > 0 ? 1 : typeof e == "number" && Number.isFinite(e) && e > 0 ? e : t === "date" ? U : t === "time" ? 900 : t === "duration" ? 60 : 1;
}
function K(e, t, n, r) {
	return typeof e == "number" && Number.isInteger(e) && e >= 0 ? Math.min(e, 10) : r === "number" ? Math.min(Math.max(W(t), W(n)), 10) : 0;
}
function q(e, t, n, r, i) {
	if (!Number.isFinite(e)) return {
		value: Number.isFinite(t) ? t : 0,
		clamped: !0,
		bound: "min"
	};
	let a = Number.isFinite(t) ? t : 0, o = Number.isFinite(n) && n >= a ? n : a, s = Number.isFinite(r) && r > 0 ? r : 1, c = null, l = e;
	l < a ? (l = a, c = "min") : l > o && (l = o, c = "max");
	let u = a + Math.round((l - a) / s) * s;
	u < a && (u = a), u > o && (u = o);
	let d = Math.min(10, Math.max(0, Math.floor(i))), f = Number(u.toFixed(d));
	return {
		value: Object.is(f, -0) ? 0 : f,
		clamped: c !== null,
		bound: c
	};
}
function ye(e, t, n, r = "linear", i = 2, a) {
	let o = n - t;
	if (o <= 0) return 0;
	let s = Math.min(n, Math.max(t, e));
	if (r === "custom" && a && typeof a.toPosition == "function") try {
		let e = a.toPosition(s, t, n);
		if (Number.isFinite(e)) return Math.min(1, Math.max(0, e));
	} catch {}
	if (r === "log") {
		if (t > 0 && n > t) {
			let e = Math.log(s / t) / Math.log(n / t);
			return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
		}
		let e = Math.log10(1 + o);
		if (e <= 0) return 0;
		let r = Math.log10(1 + (s - t)) / e;
		return Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : 0;
	}
	if (r === "power") {
		let e = Number.isFinite(i) && i > 0 ? i : 2, n = ((s - t) / o) ** (1 / e);
		return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
	}
	return Math.min(1, Math.max(0, (s - t) / o));
}
function J(e, t, n, r = "linear", i = 2, a) {
	let o = n - t;
	if (o <= 0) return t;
	let s = Math.min(1, Math.max(0, e));
	if (r === "custom" && a && typeof a.fromPosition == "function") try {
		let e = a.fromPosition(s, t, n);
		if (Number.isFinite(e)) return Math.min(n, Math.max(t, e));
	} catch {}
	if (r === "log") {
		if (t > 0 && n > t) {
			let e = t * (n / t) ** +s;
			return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
		}
		let e = t + (10 ** (s * Math.log10(1 + o)) - 1);
		return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
	}
	if (r === "power") {
		let e = t + s ** +(Number.isFinite(i) && i > 0 ? i : 2) * o;
		return Number.isFinite(e) ? Math.min(n, Math.max(t, e)) : t;
	}
	return t + s * o;
}
function Y(e, t, n, r = "linear", i = 2, a) {
	return ye(e, t, n, r, i, a) * 100;
}
function be(e, t) {
	return t ? t.startsWith("%") || t.startsWith("°") ? `${e}${t}` : `${e} ${t}` : e;
}
function X(e, t, n, r) {
	let i = r ? {
		...n,
		numberingSystem: r
	} : n;
	try {
		return F(t, i).format(e);
	} catch {
		if (r) try {
			return F(t, n).format(e);
		} catch {}
		let i = typeof n.maximumFractionDigits == "number" ? n.maximumFractionDigits : 0;
		return e.toFixed(Math.min(20, Math.max(0, i)));
	}
}
function xe(e, t, n, r, i) {
	let a = Math.round((e - t) / 1e3), o = Math.abs(a), s = "second", c = a;
	o >= 31536e3 ? (s = "year", c = Math.round(a / 31536e3)) : o >= 2592e3 ? (s = "month", c = Math.round(a / 2592e3)) : o >= 604800 ? (s = "week", c = Math.round(a / 604800)) : o >= 86400 ? (s = "day", c = Math.round(a / 86400)) : o >= 3600 ? (s = "hour", c = Math.round(a / 3600)) : o >= 60 && (s = "minute", c = Math.round(a / 60));
	let l = i ? `${n}-u-nu-${i}` : n;
	try {
		return new Intl.RelativeTimeFormat(l, {
			numeric: "auto",
			style: r ? "long" : "short"
		}).format(c, s);
	} catch {
		try {
			return new Intl.RelativeTimeFormat(n, {
				numeric: "auto",
				style: r ? "long" : "short"
			}).format(c, s);
		} catch {
			return `${c} ${s}`;
		}
	}
}
function Se(e) {
	let { rawValue: t, min: n, max: r, type: i, displayAs: a, relativeBase: o, precision: s, precisionExplicit: c = !1, locale: l, timeZone: u, format: d, numberFormat: f = null, dateFormat: p = null, calendar: m = "", numberingSystem: h = "", unit: g = "", unitSystem: _ = "auto", abbreviate: v = !1, currency: y = "", notation: b = "standard", axis: x = "none", stops: S, spoken: C = !1, durationUnit: w, nowMs: T } = e, E = f && typeof f == "object" ? f : {}, D = typeof f == "string" ? f.trim() : "", O = h.trim(), k = m.trim(), A = !!v && !C;
	if (S.length > 0) return S[Math.min(S.length - 1, Math.max(0, Math.round(t)))]?.label ?? String(t);
	if (a === "percentage") {
		let e = r - n;
		return X(e <= 0 ? 0 : (t - n) / e, l, {
			style: "percent",
			maximumFractionDigits: Math.min(s, 2),
			...E
		}, O);
	}
	if (a === "relative") {
		let e = Number((t - o).toFixed(s)), n = Object.is(e, -0) ? 0 : e, r = X(n, l, {
			signDisplay: n === 0 ? "auto" : "always",
			minimumFractionDigits: s,
			maximumFractionDigits: s,
			...E
		}, O);
		return g ? be(r, g) : r;
	}
	if (typeof d == "function") try {
		let e = d(i === "date" ? new Date(t) : t, l);
		if (typeof e == "string" && e.length > 0) return e;
	} catch {}
	if (i === "date") {
		if (!Number.isFinite(t)) return "";
		let e = new Date(t);
		if (Number.isNaN(e.getTime())) return "";
		let n = u || "UTC";
		if (p === "relative") return xe(t, Number.isFinite(o) && o !== 0 ? o : typeof T == "number" && Number.isFinite(T) ? T : Date.now(), l, C, O);
		let r = {
			timeZone: n,
			...k ? { calendar: k } : {},
			...O ? { numberingSystem: O } : {}
		}, i = (t) => {
			try {
				return I(l, {
					...r,
					...t
				}).format(e);
			} catch {
				try {
					return I(l, {
						timeZone: n,
						...t
					}).format(e);
				} catch {
					return e.toISOString().slice(0, 10);
				}
			}
		};
		if (p && typeof p == "object") return i(p);
		if (p === "short" || p === "medium" || p === "long" || p === "full") {
			let e = C && p === "short" ? "long" : p;
			return i(x === "datetime" ? {
				dateStyle: e,
				timeStyle: e === "full" || e === "long" ? "long" : "short"
			} : { dateStyle: e });
		}
		return x === "datetime" ? i({
			dateStyle: C ? "full" : A ? "short" : "medium",
			timeStyle: C ? "long" : "short"
		}) : C && x === "date" ? `${i({ dateStyle: "full" })} (${n})` : i({ dateStyle: C ? "long" : A ? "short" : "medium" });
	}
	if (i === "time") {
		let e = Math.max(0, Math.round(t)), n = new Date(Date.UTC(2e3, 0, 1, 0, 0, e)), r = u || "UTC", i = p === "short" || p === "medium" || p === "long" || p === "full" ? p : e % 60 == 0 ? "short" : "medium";
		try {
			let e = I(l, {
				...p && typeof p == "object" ? p : { timeStyle: i },
				timeZone: r,
				...k ? { calendar: k } : {},
				...O ? { numberingSystem: O } : {}
			}).format(n);
			return C && x === "time" ? `${e} (${r})` : e;
		} catch {
			try {
				let t = I(l, {
					timeStyle: e % 60 == 0 ? "short" : "medium",
					timeZone: r
				}).format(n);
				return C && x === "time" ? `${t} (${r})` : t;
			} catch {
				let t = Math.floor(e / 3600) % 24, n = Math.floor(e % 3600 / 60);
				return `${String(t).padStart(2, "0")}:${String(n).padStart(2, "0")}`;
			}
		}
	}
	if (i === "duration") {
		let e = Math.max(0, Math.round(t)), n = Math.floor(e / 3600), r = Math.floor(e % 3600 / 60), i = e % 60, a = (e) => X(e, l, {
			minimumIntegerDigits: 2,
			useGrouping: !1
		}, O);
		if (d === "clock" && !C) return n > 0 ? `${a(n)}:${a(r)}:${a(i)}` : `${a(r)}:${a(i)}`;
		if (C && w) {
			let e = [];
			return n > 0 && e.push(w("hour", n)), r > 0 && e.push(w("minute", r)), (i > 0 || e.length === 0) && e.push(w("second", i)), e.join(", ");
		}
		let o = (e) => X(e, l, {
			maximumFractionDigits: 0,
			useGrouping: !1
		}, O), s = [];
		return n > 0 && s.push(`${o(n)}h`), r > 0 && s.push(`${o(r)}m`), (i > 0 || s.length === 0) && s.push(`${o(i)}s`), s.join(" ");
	}
	let j = typeof d == "string" ? d.trim() : "", M = j === "compact" ? "compact" : D === "compact" || D === "scientific" || D === "engineering" || D === "standard" ? D : E.notation ?? b, N = y.trim().toUpperCase();
	if (j === "currency" || j.startsWith("currency:") || N && j !== "percent") {
		let e = j.includes(":") ? j.split(":")[1]?.trim().toUpperCase() || N || "USD" : N || "USD", n = M === "compact" ? 0 : s, r = M === "compact" ? Math.max(s, 1) : s;
		if (!c && M === "standard") try {
			new Intl.NumberFormat(l, {
				style: "currency",
				currency: e
			}).resolvedOptions().maximumFractionDigits === 0 && (n = 0, r = 0);
		} catch {}
		let i = {
			style: "currency",
			currency: e,
			currencyDisplay: C ? "name" : A ? "narrowSymbol" : "symbol",
			notation: M,
			minimumFractionDigits: n,
			maximumFractionDigits: r,
			...E
		};
		try {
			return X(t, l, i, O);
		} catch {
			return `${e} ${t.toFixed(s)}`;
		}
	}
	if (j === "percent") return X(r > 1 || n < 0 ? t / 100 : t, l, {
		style: "percent",
		notation: M,
		minimumFractionDigits: M === "compact" ? 0 : s,
		maximumFractionDigits: M === "compact" ? Math.max(s, 1) : s,
		...E
	}, O);
	let P = g.trim();
	if (P) {
		let e = ee(t, P, _), n = e.value, r = e.unit, i = e.converted ? Math.max(s, 1) : s, a = {
			style: "unit",
			unit: r,
			unitDisplay: C ? "long" : A ? "narrow" : "short",
			notation: M,
			minimumFractionDigits: M === "compact" ? 0 : i,
			maximumFractionDigits: M === "compact" ? Math.max(i, 1) : i,
			...E,
			...O ? { numberingSystem: O } : {}
		};
		try {
			return new Intl.NumberFormat(l, a).format(n);
		} catch {
			if (O) try {
				let e = { ...a };
				return delete e.numberingSystem, new Intl.NumberFormat(l, e).format(n);
			} catch {}
			return be(X(n, l, {
				notation: M,
				minimumFractionDigits: M === "compact" ? 0 : i,
				maximumFractionDigits: M === "compact" ? Math.max(i, 1) : i,
				...E
			}, O), r);
		}
	}
	return M !== "standard" || Object.keys(E).length > 0 ? X(t, l, {
		notation: M,
		minimumFractionDigits: M === "compact" ? 0 : s,
		maximumFractionDigits: M === "compact" ? Math.max(s, 1) : s,
		...E
	}, O) : X(t, l, {
		minimumFractionDigits: s,
		maximumFractionDigits: s
	}, O);
}
function Ce(e, t, n, r) {
	if (!e || !Array.isArray(e) || e.length === 0) return [];
	let i = [];
	for (let a of e) {
		let e = typeof a == "number" ? a : a && typeof a == "object" ? t(a.value) : null;
		if (e === null || !Number.isFinite(e) || e < n || e > r) continue;
		let o = typeof a == "object" && a && typeof a.label == "string" ? a.label : "";
		i.push({
			rawValue: e,
			label: o
		});
	}
	return i.sort((e, t) => e.rawValue - t.rawValue), i;
}
function we(e, t, n) {
	if (t.length === 0 || !Number.isFinite(n) || n <= 0) return {
		value: e,
		snapped: !1,
		target: null
	};
	let r = null, i = 1e400;
	for (let a of t) {
		let t = Math.abs(e - a.rawValue);
		t <= n && t < i && (i = t, r = a);
	}
	return r ? {
		value: r.rawValue,
		snapped: !0,
		target: r
	} : {
		value: e,
		snapped: !1,
		target: null
	};
}
function Te(e, t, n, r) {
	if (r > 0) return 1;
	if (typeof e == "number" && Number.isFinite(e) && e > 0) return e;
	if (n === "number") {
		let e = t / 10, n = Math.min(10, W(t) + 1);
		return Number(e.toFixed(n));
	}
	return Math.max(1, Math.round(t / 10));
}
function Ee(e, t, n, r) {
	return typeof e == "number" && Number.isFinite(e) && e > 0 ? e : r > 0 ? 1 : n <= 0 ? t : Math.min(n, t * 10);
}
function De(e, t, n, r) {
	let i = t?.[e], a = i === "increment" || i === "decrement" || i === "pageUp" || i === "pageDown" || i === "min" || i === "max" || i === "reset" || i === "dismiss" || i === "tooltip" ? i : null;
	if (a) return a;
	switch (e) {
		case "ArrowRight": return !n && r ? "decrement" : "increment";
		case "ArrowLeft": return !n && r ? "increment" : "decrement";
		case "ArrowUp": return n && r ? "decrement" : "increment";
		case "ArrowDown": return n && r ? "increment" : "decrement";
		case "PageUp": return "pageUp";
		case "PageDown": return "pageDown";
		case "Home": return "min";
		case "End": return "max";
		default: return null;
	}
}
function Oe(e, t) {
	switch (t) {
		case "none": return !0;
		case "shift": return e.shiftKey;
		case "alt": return e.altKey;
		case "ctrl": return e.ctrlKey;
		case "meta": return e.metaKey;
		default: return !1;
	}
}
function ke(e, t) {
	let n = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1, r = -e.deltaY * n, i = (t ? -e.deltaX : e.deltaX) * n;
	return Math.abs(r) >= Math.abs(i) ? r : i;
}
function Ae(e, t) {
	return e.replace(/\{value\}/g, t.value).replace(/\{raw\}/g, t.raw === void 0 ? t.value : String(t.raw)).replace(/\{percent\}/g, t.percent ?? "").replace(/\{min\}/g, t.min ?? "").replace(/\{max\}/g, t.max ?? "").replace(/\{zone\}/g, t.zone ?? "");
}
function je(e, t, n, r, i) {
	let a = i || "UTC";
	if (t === "time") {
		let t = Math.max(0, Math.round(e)), n = new Date(Date.UTC(2e3, 0, 1, 0, 0, t));
		try {
			return new Intl.DateTimeFormat(r, {
				hour: "2-digit",
				minute: "2-digit",
				timeZone: a
			}).format(n);
		} catch {
			let e = Math.floor(t / 3600) % 24, n = Math.floor(t % 3600 / 60);
			return `${String(e).padStart(2, "0")}:${String(n).padStart(2, "0")}`;
		}
	}
	let o = new Date(e);
	try {
		return t === "datetime" && n <= U * 2 ? new Intl.DateTimeFormat(r, {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			timeZone: a
		}).format(o) : n >= U * 365 * 2 ? new Intl.DateTimeFormat(r, {
			year: "numeric",
			timeZone: a
		}).format(o) : n >= U * 60 ? new Intl.DateTimeFormat(r, {
			month: "short",
			year: n >= U * 300 ? "numeric" : void 0,
			timeZone: a
		}).format(o) : new Intl.DateTimeFormat(r, {
			month: "short",
			day: "numeric",
			timeZone: a
		}).format(o);
	} catch {
		return o.toISOString().slice(0, 10);
	}
}
function Me(e, t) {
	let n = t - e;
	if (n <= 0) return [e];
	if (n >= U * 365 * 2) {
		let n = new Date(e).getUTCFullYear(), r = new Date(t).getUTCFullYear(), i = Math.max(1, r - n), a = i > 10 ? Math.ceil(i / 6) : 1, o = [];
		for (let i = n; i <= r; i += a) {
			let n = Date.UTC(i, 0, 1);
			n >= e && n <= t && o.push(n);
		}
		return (o.length === 0 || o[0] > e) && o.unshift(e), o[o.length - 1] < t && o.push(t), o;
	}
	if (n >= U * 60) {
		let n = new Date(e), r = n.getUTCFullYear(), i = n.getUTCMonth(), a = [], o = 0;
		for (; o < 48;) {
			o += 1;
			let n = Date.UTC(r, i, 1);
			if (n > t) break;
			n >= e && a.push(n), i += 1, i >= 12 && (i = 0, r += 1);
		}
		return (a.length === 0 || a[0] > e) && a.unshift(e), a[a.length - 1] < t && a.push(t), a;
	}
	if (n >= U * 14) {
		let n = [], r = U * 7;
		for (let i = e; i <= t + 1 && (n.push(Math.min(t, i)), !(i >= t)); i += r);
		return n[n.length - 1] < t && n.push(t), n;
	}
	if (n >= U * 2) {
		let n = [];
		for (let r = e; r <= t + 1 && (n.push(Math.min(t, r)), !(r >= t)); r += U);
		return n[n.length - 1] < t && n.push(t), n;
	}
	let r = 36e5, i = n > U ? r * 6 : r * 4, a = [];
	for (let n = e; n <= t + 1 && (a.push(Math.min(t, n)), !(n >= t)); n += i);
	return a[a.length - 1] < t && a.push(t), a;
}
function Ne(e, t) {
	let n = t - e;
	if (n <= 0) return [e];
	let r = 21600;
	n <= 3600 ? r = 900 : n <= 10800 ? r = 1800 : n <= 28800 ? r = 3600 : n <= 57600 ? r = 7200 : n <= 86400 && (r = 14400);
	let i = [], a = Math.ceil(e / r) * r;
	a > e && i.push(e);
	for (let e = a; e <= t && (i.push(e), !(i.length > 60)); e += r);
	return i[i.length - 1] < t && i.push(t), i;
}
function Pe(e) {
	let { ticks: t, minorTicks: n, min: r, max: i, step: a, scale: o, scaleExponent: s, scaleFn: c, axis: l, type: u, locale: d, timeZone: f, trackWidth: p, formatTick: m, tickFormat: h } = e, g = l === "date" || l === "time" || l === "datetime";
	if (!(t !== null && t !== !1 && t !== 0 || g) || i <= r) return [];
	let _ = i - r, v = [];
	if (typeof t == "number" && Number.isFinite(t) && t > 0) {
		let e = Math.min(200, Math.floor(_ / t));
		for (let n = 0; n <= e; n += 1) {
			let e = Number((r + n * t).toFixed(8));
			e <= i + 1e-9 && v.push(Math.min(i, e));
		}
		(v.length === 0 || Math.abs(v[v.length - 1] - i) > 1e-6) && v.push(i);
	} else if (g) v = l === "time" ? Ne(r, i) : Me(r, i);
	else if (o === "log" && r > 0 && i > r) {
		let e = Math.floor(Math.log10(r)), t = Math.ceil(Math.log10(i)), n = /* @__PURE__ */ new Set();
		n.add(r);
		for (let a = e; a <= t; a += 1) {
			let e = 10 ** a;
			e > r && e < i && n.add(e);
		}
		n.add(i), v = Array.from(n).sort((e, t) => e - t);
	} else if (o !== "linear") for (let e = 0; e <= 4; e += 1) {
		let t = e / 4;
		v.push(J(t, r, i, o, s, c));
	}
	else {
		let e = _ / 5, t = a > 0 && _ / a <= 10 ? a : Math.max(a, e), n = Math.min(20, Math.max(1, Math.round(_ / t)));
		for (let e = 0; e <= n; e += 1) {
			let t = e === n ? i : Number((r + _ * e / n).toFixed(8));
			v.push(t);
		}
	}
	let y = [];
	for (let e of v) {
		let t = y[y.length - 1];
		(t === void 0 || Math.abs(e - t) > 1e-9) && y.push(e);
	}
	let b = Math.max(2, Math.floor((p > 0 ? p : 320) / 56)), x = y.length > b ? Math.ceil((y.length - 1) / (b - 1)) : 1, S = (e) => {
		if (typeof h == "function") try {
			let t = u === "date" || l === "date" || l === "datetime" ? new Date(e) : e, n = h(t, d);
			if (typeof n == "string") return n;
		} catch {}
		return g ? je(e, l, _, d, f) : m(e);
	}, C = [], w = Number.isInteger(n) && n > 0 ? Math.min(n, 10) : 0;
	for (let e = 0; e < y.length; e += 1) {
		let t = y[e], n = Y(t, r, i, o, s, c), a = e === y.length - 1, l = e % x === 0 || a;
		if (C.push({
			rawValue: t,
			percent: n,
			major: !0,
			label: S(t),
			showLabel: l
		}), w > 0 && e < y.length - 1) {
			let t = Y(y[e + 1], r, i, o, s, c);
			for (let e = 1; e <= w; e += 1) {
				let a = e / (w + 1), l = n + (t - n) * a, u = J(l / 100, r, i, o, s, c);
				C.push({
					rawValue: u,
					percent: l,
					major: !1,
					label: "",
					showLabel: !1
				});
			}
		}
	}
	return C;
}
function Fe(e, t, n, r) {
	if (!Array.isArray(e) || e.length === 0 || r <= n) return [];
	let i = /* @__PURE__ */ new Set([
		"neutral",
		"info",
		"success",
		"warning",
		"danger"
	]), a = [];
	for (let o of e) {
		if (!o || typeof o != "object") continue;
		let e = t(o.from), s = t(o.to);
		if (e === null || s === null) continue;
		let c = Math.min(e, s), l = Math.max(e, s), u = Math.min(r, Math.max(n, c)), d = Math.min(r, Math.max(n, l));
		if (d <= u) continue;
		let f = o.tone && i.has(o.tone) ? o.tone : "neutral";
		a.push({
			from: u,
			to: d,
			label: typeof o.label == "string" ? o.label : "",
			tone: f
		});
	}
	return a.sort((e, t) => e.from - t.from || e.to - t.to), a;
}
function Ie(e, t) {
	let n = null;
	for (let r of t) e >= r.from && e <= r.to && (n = r);
	return n;
}
function Le(e, t, n, r) {
	if (!Array.isArray(e) || e.length === 0) return [];
	let i = [];
	for (let a of e) {
		if (!a || typeof a != "object") continue;
		let e = t(a.value);
		if (e === null || !Number.isFinite(e) || e < n || e > r) continue;
		let o = a.kind === "default" || a.kind === "recommended" || a.kind === "reference" ? a.kind : "reference";
		i.push({
			rawValue: e,
			label: typeof a.label == "string" ? a.label : "",
			snap: !!a.snap,
			kind: o
		});
	}
	return i.sort((e, t) => e.rawValue - t.rawValue), i;
}
function Re(e) {
	if (!Array.isArray(e) || e.length === 0) return {
		heights: [],
		maxVal: 0,
		peakIndex: -1
	};
	let t = e.map((e) => Number.isFinite(e) && e > 0 ? e : 0), n = 0, r = 0;
	for (let e = 0; e < t.length; e += 1) t[e] > n && (n = t[e], r = e);
	return {
		heights: t.map((e) => n > 0 ? e / n : 0),
		maxVal: n,
		peakIndex: r
	};
}
function ze(e, t, n) {
	let r = Number.isFinite(t) ? t : -135;
	if (e === "circle") {
		let e = Number.isFinite(t) ? t : 0, r = n !== null && Number.isFinite(n) ? n : e + 360, i = Math.max(15, Math.min(360, Math.abs(r - e)));
		return {
			startDeg: e,
			endDeg: e + i,
			sweepDeg: i,
			isFullCircle: i >= 359.9
		};
	}
	let i = (n !== null && Number.isFinite(n) ? n : 135) - r, a = Math.max(15, Math.min(360, i > 0 ? i : 270));
	return {
		startDeg: r,
		endDeg: r + a,
		sweepDeg: a,
		isFullCircle: a >= 359.9
	};
}
function Z(e, t, n, r) {
	let i = (r - 90) * Math.PI / 180;
	return {
		x: e + n * Math.cos(i),
		y: t + n * Math.sin(i)
	};
}
function Be(e, t, n, r, i) {
	let a = i - r;
	if (Math.abs(a) < .01) return "";
	if (Math.abs(a) >= 359.9) {
		let i = r + 180, a = Z(e, t, n, r), o = Z(e, t, n, i);
		return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${n} ${n} 0 1 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)} A ${n} ${n} 0 1 1 ${a.x.toFixed(2)} ${a.y.toFixed(2)}`;
	}
	let o = Z(e, t, n, r), s = Z(e, t, n, i), c = +(Math.abs(a) > 180), l = +(a >= 0);
	return `M ${o.x.toFixed(2)} ${o.y.toFixed(2)} A ${n} ${n} 0 ${c} ${l} ${s.x.toFixed(2)} ${s.y.toFixed(2)}`;
}
function Ve(e, t, n, r, i, a) {
	let o = n.left + n.width / 2, s = n.top + n.height / 2, c = e - o, l = t - s, u = Math.atan2(l, c) * 180 / Math.PI + 90, d = Math.max(1, i - r), f = ((u - r) % 360 + 360) % 360, p;
	if (d >= 359.9) p = f / 360;
	else if (f <= d) p = f / d;
	else {
		let e = 360 - d;
		p = +(f - d < e / 2);
	}
	let m = Math.max(0, Math.min(1, p));
	return a ? 1 - m : m;
}
function He(e) {
	let t = (e || "").trim();
	if (!t) return {
		kind: "none",
		url: ""
	};
	let n = t.toLowerCase();
	if (n === "hue" || n === "spectrum") return {
		kind: "hue",
		url: ""
	};
	if (n === "opacity" || n === "alpha") return {
		kind: "opacity",
		url: ""
	};
	if (n === "checkerboard") return {
		kind: "checkerboard",
		url: ""
	};
	let r = /^url\(\s*['"]?([^'")]+)['"]?\s*\)$/i.exec(t), i = r ? r[1].trim() : t;
	return /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(i) && !/["'()]/.test(i) ? {
		kind: "url",
		url: i
	} : {
		kind: "none",
		url: ""
	};
}
var Ue = {
	fromAttribute(e) {
		if (e === null) return !1;
		let t = e.trim().toLowerCase();
		if (t === "" || t === "true") return !0;
		if (t === "false") return !1;
		let n = Number(t);
		return !Number.isFinite(n) || n;
	},
	toAttribute(e) {
		return e === !0 ? "" : typeof e == "number" && Number.isFinite(e) ? String(e) : null;
	}
};
function We(e, t, n, r) {
	if (e == null || e === !1) return {
		active: !1,
		message: ""
	};
	if (e === !0) return {
		active: !0,
		message: r
	};
	if (typeof e == "number") return Number.isFinite(e) && n >= e ? {
		active: !0,
		message: r
	} : {
		active: !1,
		message: ""
	};
	if (typeof e == "function") {
		try {
			let i = e(t, n);
			if (typeof i == "string" && i.trim().length > 0) return {
				active: !0,
				message: i.trim()
			};
			if (i === !0) return {
				active: !0,
				message: r
			};
		} catch {
			return {
				active: !1,
				message: ""
			};
		}
		return {
			active: !1,
			message: ""
		};
	}
	if (typeof e == "object") {
		let t = typeof e.min == "number" && Number.isFinite(e.min) && n < e.min, i = typeof e.max == "number" && Number.isFinite(e.max) && n > e.max;
		if (t || i) return {
			active: !0,
			message: r
		};
	}
	return {
		active: !1,
		message: ""
	};
}
function Ge(e, t, n, r, i, a, o) {
	let s = a.filter((e) => e.locked).reduce((e, t) => e + t.value, 0), c = a.filter((e) => !e.locked), l = c.reduce((e, t) => e + t.min, 0), u = c.reduce((e, t) => e + t.max, 0), d = Math.max(t, o - s - u), f = Math.min(n, o - s - l), p = e, m = !1;
	d > f ? (p = q(e, t, n, r, i).value, m = !0) : (p < d - 1e-9 ? (p = d, m = !0) : p > f + 1e-9 && (p = f, m = !0), p = q(p, d, f, r, i).value);
	let h = a.map((e) => e.value);
	if (c.length === 0) return {
		activeValue: p,
		peerValues: h,
		constrained: m
	};
	let g = o - s - p - c.reduce((e, t) => e + t.value, 0);
	if (Math.abs(g) < 1e-9) return {
		activeValue: p,
		peerValues: h,
		constrained: m
	};
	let _ = [];
	for (let e = 0; e < a.length; e += 1) a[e].locked || _.push(e);
	let v = h.slice(), y = g, b = _.slice();
	for (let e = 0; e < _.length + 2 && !(Math.abs(y) < 1e-9 || b.length === 0); e += 1) {
		let e = b.map((e) => {
			let t = a[e];
			return y < 0 ? Math.max(0, v[e] - t.min) : Math.max(0, t.max - v[e]);
		}), t = e.reduce((e, t) => e + t, 0);
		if (t <= 1e-9) break;
		let n = [], r = 0;
		for (let i = 0; i < b.length; i += 1) {
			let o = b[i], s = a[o], c = y * e[i] / t, l = v[o] + c, u = Math.min(s.max, Math.max(s.min, l));
			r += u - v[o], v[o] = u, (y < 0 && u > s.min + 1e-9 || y > 0 && u < s.max - 1e-9) && n.push(o);
		}
		y -= r, b = n;
	}
	for (let e of _) {
		let t = a[e];
		v[e] = q(v[e], t.min, t.max, t.step, t.precision).value;
	}
	let x = p + v.reduce((e, t) => e + t, 0), S = Number((o - x).toFixed(6));
	if (Math.abs(S) > 1e-9) for (let e = _.length - 1; e >= 0; --e) {
		let t = _[e], n = a[t], r = q(v[t] + S, n.min, n.max, n.step, n.precision).value;
		if (Math.abs(r - v[t] - S) < 1e-6) {
			v[t] = r;
			break;
		}
	}
	return {
		activeValue: p,
		peerValues: v,
		constrained: m
	};
}
function Ke(e, t = "perceptual") {
	let n = Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
	return n <= 0 ? 0 : n >= 1 ? 1 : t === "linear" ? n : t === "logarithmic" ? Math.min(1, Math.max(0, 10 ** ((n - 1) * 2))) : Math.min(1, Math.max(0, n * n));
}
function qe(e, t = "perceptual") {
	let n = Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
	return n <= 0 ? 0 : n >= 1 ? 1 : t === "linear" ? n : t === "logarithmic" ? Math.min(1, Math.max(0, 1 + Math.log10(n) / 2)) : Math.min(1, Math.max(0, Math.sqrt(n)));
}
var Je = {
	fromAttribute(e) {
		if (e === null) return null;
		let t = e.trim();
		if (!t) return null;
		if (t.startsWith("[")) try {
			let e = JSON.parse(t);
			return Array.isArray(e) ? e : null;
		} catch {
			return null;
		}
		let n = Number(t);
		return Number.isFinite(n) ? n : null;
	},
	toAttribute(e) {
		return typeof e == "number" && Number.isFinite(e) ? String(e) : Array.isArray(e) ? JSON.stringify(e) : null;
	}
};
function Ye(e, t, n) {
	if (e == null || n <= t) return [];
	if (typeof e == "number") {
		if (!Number.isFinite(e)) return [];
		let r = Math.min(n, Math.max(t, e));
		return r > t ? [{
			start: t,
			end: r
		}] : [];
	}
	if (!Array.isArray(e)) return [];
	let r = e, i = [];
	for (let e of r) {
		if (!e || typeof e != "object") continue;
		let r = e, a = Number(r.start), o = Number(r.end);
		if (!Number.isFinite(a) || !Number.isFinite(o)) continue;
		let s = Math.min(n, Math.max(t, a)), c = Math.min(n, Math.max(t, o));
		c > s && i.push({
			start: s,
			end: c
		});
	}
	return i;
}
function Xe(e, t, n) {
	if (!Array.isArray(e) || n < t) return [];
	let r = e, i = [];
	for (let e of r) {
		if (!e || typeof e != "object") continue;
		let r = e, a = Number(r.time);
		if (!Number.isFinite(a)) continue;
		let o = Math.min(n, Math.max(t, a));
		i.push({
			time: o,
			label: typeof r.label == "string" ? r.label : "",
			thumbnail: typeof r.thumbnail == "string" ? r.thumbnail : void 0
		});
	}
	return i.sort((e, t) => e.time - t.time);
}
function Ze(e, t) {
	if (!Number.isFinite(e) || t.length === 0) return null;
	let n = null;
	for (let r of t) if (e >= r.time - 1e-6) n = r;
	else break;
	return n;
}
function Qe(e) {
	if (!Number.isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
	return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
}
var $e = /* @__PURE__ */ new Set([
	"brightness",
	"contrast",
	"saturate",
	"hue",
	"temperature",
	"opacity",
	"custom"
]);
function et(e) {
	return typeof e == "string" && $e.has(e);
}
var tt = {
	fromAttribute(e) {
		if (e === null) return null;
		let t = e.trim();
		if (!t) return null;
		if (t.startsWith("[") || t.startsWith("{")) try {
			return JSON.parse(t);
		} catch {
			return t;
		}
		return t;
	},
	toAttribute(e) {
		return typeof e == "string" && e || null;
	}
};
function nt(e, t, n, r, i) {
	let a = r - n, o = a > 0 ? Math.min(1, Math.max(0, (t - n) / a)) : .5, s = r <= 3 && n >= 0 ? t : t / 100, c = Math.max(0, Number.isFinite(s) ? s : 1);
	switch (e) {
		case "brightness": return {
			filter: `brightness(${c.toFixed(3)})`,
			opacity: "1"
		};
		case "contrast": return {
			filter: `contrast(${c.toFixed(3)})`,
			opacity: "1"
		};
		case "saturate": return {
			filter: `saturate(${c.toFixed(3)})`,
			opacity: "1"
		};
		case "hue": {
			let e = r <= 1 ? o * 360 : t;
			return {
				filter: `hue-rotate(${Math.round(e)}deg)`,
				opacity: "1"
			};
		}
		case "temperature": {
			let e = Math.max(0, (o - .5) * 2), t = Math.max(0, (.5 - o) * 2);
			return {
				filter: `sepia(${Math.round(e * 60)}%) hue-rotate(${Math.round(t * -24)}deg) saturate(${Math.round(100 + e * 35)}%)`,
				opacity: "1"
			};
		}
		case "opacity": return {
			filter: "none",
			opacity: (r > 1 ? Math.min(1, Math.max(0, t / r)) : Math.min(1, Math.max(0, t))).toFixed(3)
		};
		case "custom": {
			let e = "none";
			if (typeof i == "function") try {
				e = i(t, o) || "none";
			} catch {
				e = "none";
			}
			return {
				filter: e,
				opacity: "1"
			};
		}
	}
}
var rt = [
	25,
	50,
	75,
	100,
	125,
	150,
	200,
	300,
	400
];
function Q(e) {
	if (e === null) return !1;
	let t = e.trim(), n = t.toLowerCase();
	if (n === "" || n === "true") return !0;
	if (n === "false") return !1;
	if (t.startsWith("{") || t.startsWith("[")) try {
		return JSON.parse(t);
	} catch {
		return !0;
	}
	return !0;
}
var it = {
	fromAttribute: (e) => Q(e),
	toAttribute: (e) => e ? "" : null
};
function at(e, t, n, r) {
	if (!e) return {
		enabled: !1,
		fitValue: r,
		defaultValue: r,
		snapLevels: [],
		snapRadius: 0,
		showFit: !1,
		showReset: !1
	};
	let i = typeof e == "object" ? e : {}, a = (e) => Math.min(n, Math.max(t, e)), o = a(t <= 100 && n >= 100 ? 100 : r), s = typeof i.defaultValue == "number" && Number.isFinite(i.defaultValue) ? a(i.defaultValue) : o, c = typeof i.fitValue == "number" && Number.isFinite(i.fitValue) ? a(i.fitValue) : s, l = (Array.isArray(i.snapLevels) ? i.snapLevels : rt).filter((e) => typeof e == "number" && Number.isFinite(e) && e >= t && e <= n).sort((e, t) => e - t), u = n - t;
	return {
		enabled: !0,
		fitValue: c,
		defaultValue: s,
		snapLevels: l,
		snapRadius: typeof i.snapRadius == "number" && Number.isFinite(i.snapRadius) && i.snapRadius > 0 ? i.snapRadius : u > 0 ? Math.max(2, u * .025) : 0,
		showFit: i.showFit !== !1,
		showReset: i.showReset !== !1
	};
}
var ot = {
	fromAttribute(e) {
		if (e === null) return !1;
		let t = e.trim().toLowerCase();
		return t === "" || t === "true";
	},
	toAttribute(e) {
		return e === !0 ? "" : null;
	}
};
function st(e) {
	return !Number.isFinite(e) || e <= 0 ? "0:00" : Qe(Math.ceil(e / 1e3));
}
var ct = {
	fromAttribute: (e) => Q(e),
	toAttribute: (e) => e ? "" : null
}, lt = [
	"😠",
	"🙁",
	"😐",
	"🙂",
	"😄"
], ut = {
	fromAttribute: (e) => Q(e),
	toAttribute: (e) => e ? "" : null
}, dt = [
	{
		label: "0.25x",
		value: .25
	},
	{
		label: "0.5x",
		value: .5
	},
	{
		label: "1x",
		value: 1
	},
	{
		label: "1.5x",
		value: 1.5
	},
	{
		label: "2x",
		value: 2
	}
], ft = {
	fromAttribute: (e) => Q(e),
	toAttribute: (e) => e ? "" : null
};
function pt(e, t) {
	return !Number.isFinite(e) || e <= 0 ? t : `${Number(e.toFixed(2))}x`;
}
function $(e) {
	return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function mt(e = {}) {
	let t = typeof e.min == "number" && Number.isFinite(e.min) ? e.min : 0, n = typeof e.max == "number" && Number.isFinite(e.max) && e.max > t ? e.max : 100, r = typeof e.step == "number" && Number.isFinite(e.step) && e.step > 0 ? e.step : 1, i = e.value === void 0 ? e.defaultValue === void 0 ? t : Number(e.defaultValue) : Number(e.value), a = q(Number.isFinite(i) ? i : t, t, n, r, K(null, r, t, "number")).value, o = n === t ? 0 : (a - t) / (n - t) * 100, s = e.label ?? "Slider", c = e.unit ?? "", l = e.locale ?? "", u = e.timeZone ?? "", d = e.type ?? "number", f = !!(l || u || e.currency || d !== "number" || e.notation && e.notation !== "standard"), p = K(null, r, t, d), m = e.empty ? "" : f ? Se({
		rawValue: a,
		min: t,
		max: n,
		type: d,
		displayAs: "value",
		relativeBase: t,
		precision: p,
		locale: l || "en-US",
		timeZone: u || "UTC",
		format: null,
		unit: c,
		currency: e.currency ?? "",
		notation: e.notation ?? "standard",
		stops: []
	}) : `${a}${c}`, h = e.orientation === "vertical" ? "vertical" : "horizontal", g = [
		"ssr",
		`value="${$(String(a))}"`,
		`min="${$(String(t))}"`,
		`max="${$(String(n))}"`,
		`step="${$(String(r))}"`,
		`data-ssr-value="${$(String(a))}"`,
		`data-ssr-min="${$(String(t))}"`,
		`data-ssr-max="${$(String(n))}"`,
		`data-ssr-step="${$(String(r))}"`
	];
	e.id && g.push(`id="${$(e.id)}"`), e.name && g.push(`name="${$(e.name)}"`), e.label && g.push(`label="${$(e.label)}"`), e.defaultValue !== void 0 && g.push(`default-value="${$(String(e.defaultValue))}"`), e.unit && g.push(`unit="${$(e.unit)}"`), l && (g.push(`locale="${$(l)}"`), g.push(`data-ssr-locale="${$(l)}"`)), u && (g.push(`time-zone="${$(u)}"`), g.push(`data-ssr-timezone="${$(u)}"`)), d !== "number" && g.push(`type="${$(d)}"`), e.currency && g.push(`currency="${$(e.currency)}"`), e.notation && e.notation !== "standard" && g.push(`notation="${$(e.notation)}"`), e.empty && g.push("data-ssr-empty=\"true\""), e.disabled && g.push("disabled"), e.readOnly && g.push("readonly"), e.selected && g.push("selected"), e.loading && g.push("loading"), e.theme && e.theme !== "auto" && (g.push(`theme="${$(e.theme)}"`), g.push(`data-war-theme="${$(e.theme)}"`)), e.density && e.density !== "default" && (g.push(`density="${$(e.density)}"`), g.push(`data-density="${$(e.density)}"`));
	let _ = [];
	return e.selected && _.push("selected"), e.disabled && _.push("disabled"), e.loading && _.push("loading"), e.empty && _.push("empty"), e.readOnly && _.push("readonly"), _.length > 0 && g.push(`data-state="${$(_.join(" "))}"`), h === "vertical" && g.push("orientation=\"vertical\""), e.reverse && g.push("reverse"), [
		`<war-slider ${g.join(" ")}>`,
		`<div class="war-slider-ssr" data-ssr-fallback role="group" aria-label="${$(s)}">`,
		`<div class="war-slider-ssr-header"><span>${$(s)}</span><span>${$(m)}</span></div>`,
		`<div class="war-slider-ssr-track" role="slider" tabindex="${e.disabled ? "-1" : "0"}" aria-label="${$(s)}" aria-valuemin="${t}" aria-valuemax="${n}" aria-valuenow="${a}" aria-valuetext="${$(m)}" aria-orientation="${h}"${e.disabled ? " aria-disabled=\"true\"" : ""}${e.readOnly ? " aria-readonly=\"true\"" : ""}>`,
		`<span class="war-slider-ssr-fill" style="width:${o.toFixed(4)}%"></span>`,
		`<span class="war-slider-ssr-thumb" style="left:${o.toFixed(4)}%"></span>`,
		"</div>",
		"</div>",
		"</war-slider>"
	].join("");
}
function ht(e) {
	let t = e.getAttribute("data-ssr-value") ?? e.getAttribute("value"), n = e.getAttribute("data-ssr-min") ?? e.getAttribute("min"), r = e.getAttribute("data-ssr-max") ?? e.getAttribute("max"), i = e.getAttribute("data-ssr-step") ?? e.getAttribute("step"), a = e.getAttribute("data-ssr-locale") ?? e.getAttribute("locale"), o = e.getAttribute("data-ssr-timezone") ?? e.getAttribute("time-zone"), s = (e) => {
		if (e === null || e.trim() === "") return null;
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}, c = {
		value: s(t),
		min: s(n),
		max: s(r),
		step: s(i)
	};
	return a && a.trim() !== "" && (c.locale = a.trim()), o && o.trim() !== "" && (c.timeZone = o.trim()), c.value === null && c.min === null && c.max === null && c.step === null && !c.locale && !c.timeZone ? null : c;
}
function gt(e) {
	let { customKeymap: t, vertical: n, visuallyReversed: r, holdToFill: i, descriptions: a } = e, o = (e) => {
		switch (e) {
			case "increment": return a.increment;
			case "decrement": return a.decrement;
			case "pageUp": return a.pageUp;
			case "pageDown": return a.pageDown;
			case "min": return a.min;
			case "max": return a.max;
			case "reset": return a.reset;
			case "dismiss": return a.dismiss;
			case "tooltip": return a.tooltip;
			default: return e;
		}
	}, s = [
		"ArrowRight",
		"ArrowLeft",
		"ArrowUp",
		"ArrowDown",
		"PageUp",
		"PageDown",
		"Home",
		"End"
	], c = [], l = /* @__PURE__ */ new Set();
	for (let e of s) {
		let i = De(e, t, n, r);
		i && (l.add(e), c.push({
			key: e,
			action: i,
			description: o(i)
		}));
	}
	if (t) for (let [e, n] of Object.entries(t)) e && n && !l.has(e) && (l.add(e), c.push({
		key: e,
		action: n,
		description: o(n)
	}));
	return c.push({
		key: "Shift + Arrow",
		action: "pageUp",
		description: a.coarse
	}), c.push({
		key: "Alt + Arrow",
		action: "increment",
		description: a.fine
	}), i && c.push({
		key: "Space / Enter",
		action: "hold",
		description: a.hold
	}), l.has("Escape") || c.push({
		key: "Escape",
		action: "dismiss",
		description: a.dismiss
	}), c;
}
function _t(e) {
	let t = [e.summary];
	if (e.marks.length > 0) {
		let n = e.marks.slice(0, 8).map((t) => t.label ? `${t.label} (${e.formatMarkValue(t.rawValue)})` : e.formatMarkValue(t.rawValue)).join(", "), r = e.marks.length > 8 ? e.moreMarksTemplate(n, e.marks.length - 8) : n;
		t.push(e.marksTemplate(r));
	} else t.push(e.noMarksLabel);
	if (e.tooltipText && t.push(e.tooltipTemplate(e.tooltipText)), e.extraNotes) for (let n of e.extraNotes) n && !t.includes(n) && t.push(n);
	return t.join(". ");
}
function vt(e) {
	if (e.length === 0) return "";
	let t = null, n = [];
	for (let r of e) {
		let e = r.text.trim();
		e && (r.category === "value" ? t = e : n.includes(e) || n.push(e));
	}
	let r = [];
	t && r.push(t);
	for (let e of n) e !== t && r.push(e);
	return r.join(". ");
}
function yt(e) {
	return e == null ? null : typeof e == "number" ? Number.isFinite(e) ? e : null : e instanceof Date ? Number.isFinite(e.getTime()) ? e : null : typeof e == "string" ? e : null;
}
function bt(e, t) {
	return {
		name: `flat:${e}`,
		fromModel(t) {
			return !t || typeof t != "object" ? null : yt(t[e]);
		},
		toModel(t, n) {
			let r = n && typeof n == "object" ? { ...n } : {};
			return r[e] = t, r;
		},
		extractBounds(e) {
			if (!e || typeof e != "object" || !t) return null;
			let n = {};
			return t.minKey && typeof e[t.minKey] == "number" && (n.min = e[t.minKey]), t.maxKey && typeof e[t.maxKey] == "number" && (n.max = e[t.maxKey]), t.stepKey && typeof e[t.stepKey] == "number" && (n.step = e[t.stepKey]), Object.keys(n).length > 0 ? n : null;
		}
	};
}
function xt(e, t) {
	let n = e;
	for (let e of t) {
		if (!n || typeof n != "object") return;
		n = n[e];
	}
	return n;
}
function St(e, t, n) {
	let r = e && typeof e == "object" ? { ...e } : {}, i = r;
	for (let e = 0; e < t.length - 1; e += 1) {
		let n = t[e];
		if (!n) continue;
		let r = i[n], a = r && typeof r == "object" && !Array.isArray(r) ? { ...r } : {};
		i[n] = a, i = a;
	}
	let a = t[t.length - 1];
	return a && (i[a] = n), r;
}
function Ct(e) {
	let t = e.split(".").map((e) => e.trim()).filter(Boolean);
	return {
		name: `nested:${e}`,
		fromModel(e) {
			return !e || typeof e != "object" || t.length === 0 ? null : yt(xt(e, t));
		},
		toModel(e, n) {
			return t.length === 0 ? n ?? {} : St(n, t, e);
		}
	};
}
function wt(e = {}) {
	let t = e.valueKey ?? "value", n = (e.dataPath ?? "data").split(".").map((e) => e.trim()).filter(Boolean), r = [...n, t], i = typeof e.scaleFactor == "number" && Number.isFinite(e.scaleFactor) && e.scaleFactor !== 0 ? e.scaleFactor : 1, a = (t) => typeof e.precision == "number" && e.precision >= 0 ? Number(t.toFixed(e.precision)) : t;
	return {
		name: `api:${r.join(".")}`,
		fromModel(e) {
			if (!e || typeof e != "object") return null;
			let n = xt(e, r), o = e[t], s = typeof n == "number" ? n : typeof o == "number" ? o : NaN;
			return Number.isFinite(s) ? a(s * i) : null;
		},
		toModel(e, t) {
			let n = typeof e == "number" ? e : Number(e), o = Number.isFinite(n) ? a(n / i) : 0;
			return St(t, r, o);
		},
		extractBounds(t) {
			if (!t || typeof t != "object") return null;
			let r = (n.length > 0 ? xt(t, n) : t) ?? t;
			if (!r || typeof r != "object") return null;
			let o = {};
			return e.minKey && typeof r[e.minKey] == "number" && (o.min = a(r[e.minKey] * i)), e.maxKey && typeof r[e.maxKey] == "number" && (o.max = a(r[e.maxKey] * i)), e.stepKey && typeof r[e.stepKey] == "number" && (o.step = a(r[e.stepKey] * i)), Object.keys(o).length > 0 ? o : null;
		}
	};
}
function Tt(e) {
	let t = Number.isFinite(e.scale) && e.scale !== 0 ? e.scale : 1, n = Number.isFinite(e.offset) ? e.offset ?? 0 : 0, r = (t) => {
		let n = t;
		return typeof e.min == "number" && (n = Math.max(e.min, n)), typeof e.max == "number" && (n = Math.min(e.max, n)), typeof e.precision == "number" && e.precision >= 0 && (n = Number(n.toFixed(e.precision))), n;
	};
	return {
		name: `scale:${t}`,
		fromModel(e) {
			return typeof e != "number" || !Number.isFinite(e) ? null : r((e - n) * t);
		},
		toModel(r) {
			let i = typeof r == "number" ? r : Number(r);
			if (!Number.isFinite(i)) return n;
			let a = i / t + n;
			return typeof e.precision == "number" && e.precision >= 0 ? Number(a.toFixed(e.precision)) : a;
		}
	};
}
var Et = [
	{
		key: "core",
		entrypoint: "@warlockcode/warui/components/slider/war-slider",
		sideEffects: !0,
		approxBytes: 18400,
		description: "Core <war-slider> custom element and shadow DOM template."
	},
	{
		key: "model",
		entrypoint: "@warlockcode/warui/components/slider/slider-model",
		sideEffects: !1,
		approxBytes: 6200,
		description: "Value parsing, scaling, bounds, SSR markup, and data adapters."
	},
	{
		key: "i18n",
		entrypoint: "@warlockcode/warui/components/slider/slider-i18n",
		sideEffects: !1,
		approxBytes: 3800,
		description: "ICU formatting, unit conversion, collation, and locale loaders."
	},
	{
		key: "theme",
		entrypoint: "@warlockcode/warui/components/slider/slider-theme",
		sideEffects: !1,
		approxBytes: 4100,
		description: "Design tokens, contrast checks, and scoped theme provider."
	},
	{
		key: "integrations",
		entrypoint: "@warlockcode/warui/components/slider/slider-integrations",
		sideEffects: !1,
		approxBytes: 2400,
		description: "Form library bindings, store sync, and lazy loader."
	},
	{
		key: "testing",
		entrypoint: "@warlockcode/warui/components/slider/slider-testing",
		sideEffects: !1,
		approxBytes: 2600,
		description: "Framework-agnostic and accessible DOM test utilities."
	}
];
function Dt(e) {
	let t = /* @__PURE__ */ new Set(["core", ...e]), n = Et.filter((e) => t.has(e.key)), r = Et.reduce((e, t) => e + t.approxBytes, 0), i = n.reduce((e, t) => e + t.approxBytes, 0);
	return {
		totalBytes: i,
		modules: n,
		treeShakenPercent: r > 0 ? Math.round((r - i) / r * 100) : 0
	};
}
export { K as $, Ye as A, y as At, G as B, f as Bt, Qe as C, le as Ct, vt as D, k as Dt, pt as E, j as Et, he as F, b as Ft, J as G, Z as H, ke as I, d as It, ze as J, Ge as K, Fe as L, S as Lt, Re as M, h as Mt, Le as N, p as Nt, et as O, u as Ot, Ce as P, C as Pt, De as Q, ge as R, w as Rt, Ie as S, re as St, Se as T, M as Tt, tt as U, Ve as V, ut as W, Ee as X, _e as Y, Te as Z, Be as _, I as _t, Ae as a, q as at, ht as b, ue as bt, _t as c, ye as ct, ot as d, it as dt, nt as et, wt as f, E as ft, fe as g, se as gt, Tt as h, ne as ht, we as i, Ke as it, Xe as j, ee as jt, Oe as k, v as kt, ct as l, qe as lt, Ct as m, O as mt, dt as n, at as nt, Je as o, ft as ot, bt as p, D as pt, mt as q, Et as r, Y as rt, gt as s, de as st, lt as t, ve as tt, Pe as u, Ue as ut, Dt as v, F as vt, st as w, oe as wt, Ze as x, ie as xt, We as y, ae as yt, He as z, _ as zt };
