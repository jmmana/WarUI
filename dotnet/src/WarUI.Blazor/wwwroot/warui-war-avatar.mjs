import { r as e } from "./warui-lit.mjs";
import { a as t, s as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { t as a } from "./warui-keyed.mjs";
import { t as o } from "./warui-style-map.mjs";
import { n as s, r as c, t as l } from "./warui-dev-warn.mjs";
import { t as u } from "./warui-registration.mjs";
import { t as d } from "./warui-live-region.mjs";
import { t as f } from "./warui-localize-controller.mjs";
import { t as p } from "./warui-war-element.mjs";
import { a as m, i as h, o as g, s as _, t as v } from "./warui-variants.mjs";
import { a as ee } from "./warui-war-badge.mjs";
import { n as y, r as te, t as b } from "./warui-catalog.mjs";
import { Dn as ne, En as re, On as x, Sn as S, hn as C, qt as w } from "./warui-window.mjs";
import { i as ie } from "./warui-formatters.mjs";
import { t as T } from "./warui-digits.mjs";
// packages/components/dist/components/chip/chip-color.js
var E = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, D = /^var\(--[\w-]+(?:\s*,\s*[^;{}<>"'\\()]+)?\)$/, ae = /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, oe = /^(?:repeating-)?(?:linear|radial|conic)-gradient\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, se = /url\s*\(|expression\s*\(|javascript:|@import|[;{}<>"'\\]/i;
function ce(e) {
	let t = 0;
	for (let n of e) if (n === "(") t += 1;
	else if (n === ")" && (--t, t < 0)) return !1;
	return t === 0;
}
function le(e) {
	if (!E.test(e)) return;
	let t = e.slice(1);
	return t.length === 3 || t.length === 4 ? [
		parseInt(t[0] + t[0], 16),
		parseInt(t[1] + t[1], 16),
		parseInt(t[2] + t[2], 16)
	] : [
		parseInt(t.slice(0, 2), 16),
		parseInt(t.slice(2, 4), 16),
		parseInt(t.slice(4, 6), 16)
	];
}
function ue(e) {
	let t = /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i.exec(e);
	if (!t) return;
	let n = (e) => {
		let t = parseFloat(e), n = e.endsWith("%") ? t / 100 * 255 : t;
		return Math.max(0, Math.min(255, Math.round(n)));
	};
	return [
		n(t[1]),
		n(t[2]),
		n(t[3])
	];
}
function de(e) {
	let t = /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i.exec(e);
	if (!t) return;
	let n = (parseFloat(t[1]) % 360 + 360) % 360 / 360, r = Math.max(0, Math.min(1, parseFloat(t[2]) / 100)), i = Math.max(0, Math.min(1, parseFloat(t[3]) / 100));
	if (r === 0) {
		let e = Math.round(i * 255);
		return [
			e,
			e,
			e
		];
	}
	let a = i < .5 ? i * (1 + r) : i + r - i * r, o = 2 * i - a, s = (e) => {
		let t = e;
		return t < 0 && (t += 1), t > 1 && --t, t < 1 / 6 ? o + (a - o) * 6 * t : t < .5 ? a : t < 2 / 3 ? o + (a - o) * (2 / 3 - t) * 6 : o;
	};
	return [
		Math.round(s(n + 1 / 3) * 255),
		Math.round(s(n) * 255),
		Math.round(s(n - 1 / 3) * 255)
	];
}
function O(e) {
	let t = e.trim();
	return le(t) ?? ue(t) ?? de(t);
}
function fe([e, t, n]) {
	let r = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * r(e) + .7152 * r(t) + .0722 * r(n);
}
function k(e, t) {
	let n = fe(e), r = fe(t), i = Math.max(n, r), a = Math.min(n, r);
	return Math.round((i + .05) / (a + .05) * 100) / 100;
}
function pe(e) {
	let t = [
		255,
		255,
		255
	], n = [
		0,
		0,
		0
	], r = 1e400, i = 1e400;
	for (let a of e) r = Math.min(r, k(a, t)), i = Math.min(i, k(a, n));
	return r >= i ? {
		foregroundTone: "light",
		ratio: r
	} : {
		foregroundTone: "dark",
		ratio: i
	};
}
function me(e) {
	let t = e.indexOf("("), n = e.slice(t + 1, -1), r = [], i = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|(?:rgba?|hsla?)\([^)]*\)/gi, a;
	for (; (a = i.exec(n)) !== null;) {
		let e = O(a[0]);
		e && r.push(e);
	}
	return r;
}
function he(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!(!t || t.length > 400) && !se.test(t) && ce(t)) {
		if (D.test(t)) return {
			value: t,
			kind: "token",
			lowContrast: !1
		};
		if (oe.test(t)) {
			let e = t.indexOf("(");
			if (!t.slice(e + 1, -1).trim().includes(",")) return;
			let n = me(t);
			if (n.length === 0) return {
				value: t,
				kind: "gradient",
				lowContrast: !1
			};
			let { foregroundTone: r, ratio: i } = pe(n);
			return {
				value: t,
				kind: "gradient",
				foregroundTone: r,
				contrastRatio: i,
				passesAA: i >= 4.5,
				lowContrast: i < 4.5
			};
		}
		if (E.test(t) || ae.test(t)) {
			let e = O(t);
			if (!e) return {
				value: t,
				kind: "solid",
				lowContrast: !1
			};
			let { foregroundTone: n, ratio: r } = pe([e]);
			return {
				value: t,
				kind: "solid",
				foregroundTone: n,
				contrastRatio: r,
				passesAA: r >= 4.5,
				lowContrast: r < 4.5
			};
		}
	}
}
// packages/components/dist/components/chip/chip-i18n.js
var ge = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr"
], _e = ["metric", "imperial"], ve = {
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
};
function ye(e, t) {
	if (e === void 0 || e === "") return;
	let n = e instanceof Date ? e : new Date(e);
	if (Number.isNaN(n.getTime())) return;
	let r = {
		dateStyle: "medium",
		...t.dateFormat
	};
	t.calendar && (r.calendar = t.calendar), t.timeZone && (r.timeZone = t.timeZone);
	try {
		return new Intl.DateTimeFormat(t.locale, r).format(n);
	} catch {
		try {
			return new Intl.DateTimeFormat(t.locale, { dateStyle: "medium" }).format(n);
		} catch {
			return n.toISOString().slice(0, 10);
		}
	}
}
var be = {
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
	},
	celsius: {
		unit: "fahrenheit",
		factor: 1
	}
};
function xe(e, t) {
	if (!Number.isFinite(e)) return "";
	let { locale: n, currency: r, unit: i, unitSystem: a, numberingSystem: o } = t, s = {};
	if (o && (s.numberingSystem = o), r) try {
		return new Intl.NumberFormat(n, {
			...s,
			style: "currency",
			currency: r.trim().toUpperCase()
		}).format(e);
	} catch {}
	if (i) {
		let t = i.trim().toLowerCase(), r = e;
		if (a === "imperial" && t in be) {
			if (t === "celsius") r = e * 9 / 5 + 32, t = "fahrenheit";
			else {
				let n = be[t];
				r = Math.round(e * n.factor * 10) / 10, t = n.unit;
			}
		}
		try {
			return new Intl.NumberFormat(n, {
				...s,
				style: "unit",
				unit: t,
				unitDisplay: "short"
			}).format(r);
		} catch {}
	}
	try {
		return new Intl.NumberFormat(n, s).format(e);
	} catch {
		return String(e);
	}
}
function Se(e, t, n = "en", r) {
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
function Ce(e, t, n = "en") {
	let r = Math.floor(t);
	if (!e || !Number.isFinite(r) || r <= 0) return e;
	let i;
	if (typeof Intl < "u" && "Segmenter" in Intl) try {
		i = [...new Intl.Segmenter(n, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		i = [...e];
	}
	else i = [...e];
	return i.length <= r ? e : `${i.slice(0, Math.max(1, r - 1)).join("")}…`;
}
function A(e) {
	if (!e) return e;
	let t = [...e].map((e) => ve[e] ?? e).join(""), n = Math.max(1, Math.ceil(e.length * .3));
	return `[${t} ${"!".repeat(n)}]`;
}
// packages/components/dist/components/chip/chip-reliability.js
var we = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
};
function Te(e = 0) {
	let t = e, n = 1, r = /* @__PURE__ */ new Map();
	return {
		now: () => t,
		setTimeout(e, i) {
			let a = n;
			return n += 1, r.set(a, {
				at: t + Math.max(0, Number(i) || 0),
				callback: e
			}), a;
		},
		clearTimeout(e) {
			r.delete(e);
		},
		get pending() {
			return r.size;
		},
		tick(e) {
			let n = t + Math.max(0, e);
			for (;;) {
				let e;
				for (let t of r) t[1].at <= n && (!e || t[1].at < e[1].at) && (e = t);
				if (!e) break;
				r.delete(e[0]), t = Math.max(t, e[1].at), e[1].callback();
			}
			t = n;
		}
	};
}
var Ee = 16, De = 50, j = [
	"cap",
	"compact",
	"round",
	"window"
], Oe = [
	"none",
	"observe",
	"adapt"
], ke = /* @__PURE__ */ new Map();
function Ae(e) {
	let t = e ?? "", n = ke.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		ke.set(t, n);
	}
	return n;
}
function je(e, t = {}) {
	let n = j.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		hidden: 0,
		method: n
	};
	let a = Math.max(0, e - i), o = Ae(t.locale);
	if (n === "cap") return {
		summarised: !0,
		text: `${o.format(i)}+`,
		exact: r,
		hidden: a,
		method: n
	};
	if (n === "compact") {
		let t = [
			"",
			"k",
			"M",
			"B",
			"T"
		], i = Math.min(Math.floor(Math.log10(e) / 3), t.length - 1);
		return {
			summarised: !0,
			text: `≈${Math.floor(e / 1e3 ** i * 10) / 10}${t[i]}`,
			exact: r,
			hidden: a,
			method: n
		};
	}
	if (n === "window") return {
		summarised: !0,
		text: `1–${o.format(i)} / ${o.format(e)}`,
		exact: r,
		hidden: a,
		method: n
	};
	let s = Math.floor(Math.log10(e)) + 1, c = 10 ** Math.max(0, s - 2);
	return {
		summarised: !0,
		text: `≈${o.format(Math.round(e / c) * c)}`,
		exact: r,
		hidden: a,
		method: n
	};
}
function Me(e, t = {}) {
	let n = e.length, r = t.method === "sample" ? "sample" : "window", i = Math.trunc(Number(t.maxPoints));
	if (!(i > 0) || n <= i) return {
		visible: e,
		total: n,
		hidden: 0,
		offset: 0,
		summarised: !1,
		method: r,
		summaryText: n === 0 ? "No items" : `Showing all ${n} items`
	};
	if (r === "sample") {
		let t = [], a = (n - 1) / Math.max(1, i - 1);
		for (let r = 0; r < i; r += 1) {
			let i = Math.min(n - 1, Math.round(r * a));
			t.push(e[i]);
		}
		let o = n - t.length;
		return {
			visible: t,
			total: n,
			hidden: o,
			offset: 0,
			summarised: !0,
			method: r,
			summaryText: `Sampled ${t.length} of ${n} items (${o} hidden)`
		};
	}
	let a = Math.max(0, n - i), o = Math.min(a, Math.max(0, Math.trunc(Number(t.offset) || 0))), s = e.slice(o, o + i), c = n - s.length;
	return {
		visible: s,
		total: n,
		hidden: c,
		offset: o,
		summarised: !0,
		method: r,
		summaryText: `Showing ${o + 1}–${o + s.length} of ${n} items (${c} hidden)`
	};
}
function Ne(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || !Number.isInteger(e) || e < 0 : typeof e != "string" || !/^\s*\d+\s*$/.test(e);
}
var M = class {
	capacity;
	items = [];
	constructor(e) {
		this.capacity = e;
	}
	push(e) {
		this.items.push(e), this.items.length > this.capacity && this.items.splice(0, this.items.length - this.capacity);
	}
	clear() {
		this.items = [];
	}
	get entries() {
		return [...this.items];
	}
}, N = /* @__PURE__ */ new WeakMap(), P, Pe = 0, F = 0, I = /* @__PURE__ */ new WeakMap(), L, Fe = 0, R = 0;
function Ie(e, t) {
	let n = globalThis.ResizeObserver;
	if (!n) return () => void 0;
	P ||= (Pe += 1, new n((e) => {
		for (let t of e) {
			let e = t.contentRect;
			for (let n of N.get(t.target) ?? []) n({
				width: e.width,
				height: e.height
			});
		}
	}));
	let r = N.get(e);
	return r || (r = /* @__PURE__ */ new Set(), N.set(e, r), P.observe(e), F += 1), r.add(t), () => {
		let n = N.get(e);
		!n?.delete(t) || n.size > 0 || (N.delete(e), P?.unobserve(e), --F, F === 0 && (P?.disconnect(), P = void 0));
	};
}
function Le(e, t) {
	let n = globalThis.IntersectionObserver;
	if (!n) return t(!0), () => void 0;
	L ||= (Fe += 1, new n((e) => {
		for (let t of e) for (let e of I.get(t.target) ?? []) e(t.isIntersecting);
	}));
	let r = I.get(e);
	return r || (r = /* @__PURE__ */ new Set(), I.set(e, r), L.observe(e), R += 1), r.add(t), () => {
		let n = I.get(e);
		!n?.delete(t) || n.size > 0 || (I.delete(e), L?.unobserve(e), --R, R === 0 && (L?.disconnect(), L = void 0));
	};
}
function Re() {
	return {
		resizeObservers: Pe,
		resizeTargets: F,
		visibilityObservers: Fe,
		visibilityTargets: R
	};
}
var ze = {
	base: "war-chip",
	control: "war-chip-control",
	label: "war-chip-label",
	count: "war-chip-count",
	remove: "war-chip-remove",
	pin: "war-chip-pin",
	menuButton: "war-chip-menu-button",
	menu: "war-chip-menu",
	tooltip: "war-chip-tooltip",
	loading: "war-chip-loading",
	retry: "war-chip-retry",
	stateMessage: "war-chip-state-message",
	featurePlaceholder: "war-chip-feature-placeholder"
}, z = {
	enabled: !0,
	testId(e) {
		return this.enabled ? ze[e] : void 0;
	}
}, Be = [
	"Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.",
	"performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createChipFakeClock() for repeatable timing assertions.",
	"Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping."
], B = [
	{
		id: "default",
		description: "Basic label chip",
		props: { label: "Design" }
	},
	{
		id: "filter-selected",
		description: "Selected filter chip",
		props: {
			label: "Active",
			variant: "filter",
			selected: !0
		}
	},
	{
		id: "choice",
		description: "Choice chip",
		props: {
			label: "Daily",
			variant: "choice"
		}
	},
	{
		id: "input",
		description: "Removable input chip",
		props: {
			label: "tag-alpha",
			variant: "input"
		}
	},
	{
		id: "suggestion",
		description: "Suggestion chip",
		props: {
			label: "Try recent",
			variant: "suggestion"
		}
	},
	{
		id: "count",
		description: "Chip with count",
		props: {
			label: "Inbox",
			count: 14
		}
	},
	{
		id: "summarised",
		description: "Large count summarised by maxPoints",
		props: {
			label: "Events",
			count: 25e5,
			countMax: 1e7,
			maxPoints: 999,
			sampling: "compact"
		}
	},
	{
		id: "status",
		description: "Status chip with glyph",
		props: {
			label: "Deploy",
			status: "success"
		}
	},
	{
		id: "loading",
		description: "Loading data state",
		props: {
			label: "Syncing",
			loading: !0
		}
	},
	{
		id: "empty",
		description: "Empty state with custom content",
		props: {
			label: "",
			emptyContent: "No tags"
		}
	},
	{
		id: "partial",
		description: "Partial data state",
		props: {
			label: "Metrics",
			partial: !0
		}
	},
	{
		id: "invalid",
		description: "Invalid value with guidance",
		props: {
			label: "",
			invalid: !0,
			invalidContent: "Check value"
		}
	},
	{
		id: "disabled",
		description: "Disabled chip",
		props: {
			label: "Archived",
			clickable: !0,
			disabled: !0
		}
	},
	{
		id: "readonly",
		description: "Read-only chip",
		props: {
			label: "Locked",
			clickable: !0,
			readonly: !0
		}
	}
];
function Ve(e, t = B.length) {
	let n = e >>> 0, r = () => {
		n = n + 0x6d2b79f5 >>> 0;
		let e = n;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	}, i = [...B];
	for (let e = i.length - 1; e > 0; --e) {
		let t = Math.floor(r() * (e + 1));
		[i[e], i[t]] = [i[t], i[e]];
	}
	return i.slice(0, Math.max(0, Math.min(t, i.length)));
}
// packages/components/dist/components/chip/war-chip.js
S("chip", "en", w);
var He = [
	"default",
	"filter",
	"choice",
	"input",
	"suggestion"
], Ue = [
	"sm",
	"md",
	"lg"
], We = ["rounded", "pill"], Ge = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], Ke = [
	"compact",
	"normal",
	"comfortable"
], qe = [
	"selected",
	"disabled",
	"readonly",
	"invalid",
	"empty"
], Je = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
], Ye = ["http:", "https:"], Xe = ["Backspace", "Delete"], Ze = 160, Qe = {
	active: {
		tone: "success",
		glyph: "●"
	},
	success: {
		tone: "success",
		glyph: "✓"
	},
	pending: {
		tone: "warning",
		glyph: "○"
	},
	warning: {
		tone: "warning",
		glyph: "!"
	},
	failed: {
		tone: "danger",
		glyph: "✕"
	},
	error: {
		tone: "danger",
		glyph: "✕"
	},
	info: {
		tone: "info",
		glyph: "i"
	},
	inactive: {
		tone: "neutral",
		glyph: "–"
	}
}, $e = Object.keys(Qe), et = [
	"off",
	"brief",
	"verbose"
], tt = [
	"hidden",
	"visible",
	"assistive"
], nt = [
	"auto",
	"reduce",
	"full"
], rt = 150, it = 3, at = {
	default: "Chip",
	filter: "Filter chip",
	choice: "Choice chip",
	input: "Input chip",
	suggestion: "Suggestion chip"
}, ot = 0, V = { fromAttribute: (e) => e !== "false" }, st = [
	{
		keys: ["Enter", " "],
		action: "activate",
		description: "activates the chip",
		pointerAction: "Click the chip"
	},
	{
		keys: ["Backspace", "Delete"],
		action: "remove",
		description: "removes the chip",
		pointerAction: "Click the remove button"
	},
	{
		keys: ["Tab"],
		action: "focus",
		description: "moves focus to the chip and shows its details",
		pointerAction: "Hover the chip"
	},
	{
		keys: ["Escape"],
		action: "dismiss",
		description: "hides the details",
		pointerAction: "Move the pointer away"
	}
];
function ct(e) {
	return e === " " ? "Space" : e;
}
var lt = [
	"isolate",
	"plaintext",
	"none"
], H = new b();
function ut(e, t) {
	for (let n of [t.baseURI, "http://localhost/"]) try {
		return new URL(e, n);
	} catch {}
}
function U(e, t = document, n = Je) {
	if (typeof e != "string") return;
	let r = e.trim();
	if (!r) return;
	let i = ut(r, t);
	return i && n.includes(i.protocol) ? r : void 0;
}
var dt = class n extends p {
	static development = !1;
	static diagnosticsEnabled = !1;
	static get testHooks() {
		return z.enabled;
	}
	static set testHooks(e) {
		z.enabled = e;
	}
	static properties = {
		label: { reflect: !0 },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		tone: { reflect: !0 },
		color: { reflect: !0 },
		appearance: { reflect: !0 },
		avatar: { reflect: !0 },
		count: {
			reflect: !0,
			converter: {
				fromAttribute: (e) => e === null ? void 0 : Number(T(e.trim())),
				toAttribute: (e) => typeof e == "number" || typeof e == "string" ? String(e) : null
			}
		},
		locale: { reflect: !0 },
		numberingSystem: {
			attribute: "numbering-system",
			reflect: !0
		},
		date: { reflect: !0 },
		dateFormat: { attribute: !1 },
		calendar: { reflect: !0 },
		timeZone: {
			attribute: "time-zone",
			reflect: !0
		},
		currency: { reflect: !0 },
		unit: { reflect: !0 },
		unitSystem: {
			attribute: "unit-system",
			reflect: !0
		},
		abbreviate: {
			type: Number,
			reflect: !0
		},
		pseudoLocale: {
			type: Boolean,
			attribute: "pseudo-locale",
			reflect: !0
		},
		writingMode: {
			attribute: "writing-mode",
			reflect: !0
		},
		bidi: { reflect: !0 },
		numberFormat: { attribute: !1 },
		messages: { attribute: !1 },
		countMax: {
			type: Number,
			attribute: "count-max",
			reflect: !0
		},
		clickable: {
			type: Boolean,
			reflect: !0
		},
		href: { reflect: !0 },
		target: { reflect: !0 },
		rel: { reflect: !0 },
		externalLabel: { attribute: "external-label" },
		selectable: {
			type: Boolean,
			reflect: !0
		},
		selected: {
			type: Boolean,
			reflect: !0
		},
		required: {
			type: Boolean,
			reflect: !0
		},
		name: { reflect: !0 },
		value: { reflect: !0 },
		status: { reflect: !0 },
		invalid: {
			type: Boolean,
			reflect: !0
		},
		pattern: { reflect: !0 },
		removeLabel: { attribute: "remove-label" },
		removable: {
			type: Boolean,
			reflect: !0
		},
		removeKeys: {
			attribute: "remove-keys",
			converter: { fromAttribute: (e) => e ? e.split(",").map((e) => e.trim()) : [] }
		},
		undoWindow: {
			type: Number,
			reflect: !0,
			attribute: "undo-window"
		},
		undoLabel: { attribute: "undo-label" },
		removedLabel: { attribute: "removed-label" },
		error: { reflect: !0 },
		pendingRemoval: { state: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		reason: { reflect: !0 },
		shape: { reflect: !0 },
		data: { attribute: !1 },
		disableEmpty: {
			type: Boolean,
			attribute: "disable-empty",
			reflect: !0
		},
		pinnable: {
			type: Boolean,
			reflect: !0
		},
		pinned: {
			type: Boolean,
			reflect: !0
		},
		pinLabel: { attribute: "pin-label" },
		unpinLabel: { attribute: "unpin-label" },
		menu: {
			type: Boolean,
			reflect: !0
		},
		menuLabel: { attribute: "menu-label" },
		theme: { reflect: !0 },
		density: { reflect: !0 },
		groupDisabled: { attribute: !1 },
		groupReadonly: { attribute: !1 },
		groupSelectable: { attribute: !1 },
		groupDisableEmpty: { attribute: !1 },
		rovingTabStop: { attribute: !1 },
		avatarFailed: { state: !0 },
		ariaLabelText: { attribute: "aria-label" },
		ariaLabelledbyIds: { attribute: "aria-labelledby" },
		ariaDescribedbyIds: { attribute: "aria-describedby" },
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		textAlternative: {
			attribute: "text-alternative",
			reflect: !0
		},
		tooltip: { reflect: !0 },
		tooltipDelay: {
			type: Number,
			attribute: "tooltip-delay",
			reflect: !0
		},
		showOnFocus: {
			attribute: "show-on-focus",
			converter: V
		},
		showOnHover: {
			attribute: "show-on-hover",
			converter: V
		},
		motion: { reflect: !0 },
		touchTargets: {
			type: Boolean,
			attribute: "touch-targets",
			reflect: !0
		},
		tooltipOpen: { state: !0 },
		hasSlottedTooltipContent: { state: !0 },
		changeSummary: { state: !0 },
		menuOpen: { state: !0 },
		hasMenuContent: { state: !0 },
		renderBudget: {
			type: Number,
			attribute: "render-budget"
		},
		maxPoints: {
			type: Number,
			attribute: "max-points",
			reflect: !0
		},
		sampling: { reflect: !0 },
		windowing: {
			type: Boolean,
			reflect: !0
		},
		animated: {
			attribute: "animated",
			converter: V
		},
		paused: {
			type: Boolean,
			reflect: !0
		},
		lazyParts: {
			type: Boolean,
			attribute: "lazy-parts",
			reflect: !0
		},
		lazy: {
			attribute: "lazy",
			converter: V
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		partial: {
			type: Boolean,
			reflect: !0
		},
		emptyContent: { attribute: "empty-content" },
		invalidContent: { attribute: "invalid-content" },
		partialContent: { attribute: "partial-content" },
		resizeMode: {
			attribute: "resize-mode",
			reflect: !0
		},
		minSize: {
			type: Number,
			attribute: "min-size",
			reflect: !0
		},
		fixedLocale: {
			attribute: "fixed-locale",
			reflect: !0
		},
		clock: { attribute: !1 },
		formatter: { attribute: !1 },
		labelFormatter: { attribute: !1 },
		focusReturn: { attribute: !1 },
		errorInfo: { state: !0 },
		compact: { state: !0 },
		partsReady: { state: !0 },
		featureStates: { state: !0 }
	};
	static features = { menuPosition: {
		props: { menu: !1 },
		load: () => import("./warui-menu-position.mjs")
	} };
	static styles = [p.styles, e`
      :host {
        display: inline-block;
        max-inline-size: min(100%, var(--war-chip-max-inline-size, 20rem));
        vertical-align: middle;
        --war-chip-fill: var(--war-color-surface);
        --war-chip-text: var(--war-color-on-surface);
        --war-chip-stroke: var(--war-color-border-subtle);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        min-block-size: var(
          --war-chip-min-block-size,
          var(--war-control-block-size)
        );
        border: var(--war-chip-border-width, var(--war-border-width)) solid
          var(--war-chip-border, var(--war-chip-stroke));
        border-radius: var(--war-chip-radius, var(--war-radius-lg));
        background: var(--war-chip-background, var(--war-chip-fill));
        color: var(--war-chip-foreground, var(--war-chip-text));
        box-shadow: var(--war-chip-shadow, var(--war-elevation-none));
        font-family: var(--war-chip-font-family, var(--war-font-family));
        font-weight: var(--war-chip-font-weight, var(--war-font-weight-normal));
        font-size: calc(
          var(--war-chip-font-size, var(--war-font-size-sm)) *
            var(--war-chip-font-scale, 1)
        );
        line-height: var(--war-chip-line-height, var(--war-line-height-normal));
      }
      :host([writing-mode='vertical-rl']) [part='base'] {
        writing-mode: vertical-rl;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-lr']) [part='base'] {
        writing-mode: vertical-lr;
        text-orientation: mixed;
      }
      [part='control'] {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: var(--war-chip-gap, var(--war-space-xs));
        min-inline-size: 0;
        min-block-size: inherit;
        padding-inline: var(--war-chip-padding-inline, var(--war-space-sm));
        padding-block: 0;
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        text-decoration: none;
      }
      button[part='control'],
      a[part='control'] {
        cursor: pointer;
      }
      button[part='control']:hover,
      a[part='control']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      button[part='control']:active,
      a[part='control']:active {
        background: color-mix(in srgb, currentColor 22%, transparent);
      }
      [part='control'][aria-disabled='true'] {
        cursor: default;
      }
      :host([size='sm']) [part='base'] {
        /* Never below 1.5rem (24 CSS px), even in compact density. */
        min-block-size: var(
          --war-chip-min-block-size,
          max(1.5rem, calc(var(--war-control-block-size) - var(--war-space-sm)))
        );
      }
      :host([size='lg']) [part='base'] {
        min-block-size: var(
          --war-chip-min-block-size,
          calc(var(--war-control-block-size) + var(--war-space-xs))
        );
        font-size: calc(
          var(--war-chip-font-size, var(--war-font-size-md)) *
            var(--war-chip-font-scale, 1)
        );
      }
      [part='content'] {
        display: flex;
        flex-direction: column;
        min-inline-size: 0;
        padding-block: var(--war-space-xs);
      }
      [part='label'],
      [part='secondary'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='label'][data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      [part='secondary'] {
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.8;
      }
      /* Directional icons opt in with data-war-mirror and flip in RTL. */
      [part='base'][dir='rtl'] ::slotted([data-war-mirror]) {
        transform: scaleX(-1);
      }
      [part='avatar'],
      [part='icon'],
      [part='trailing'],
      [part='status'],
      [part='check'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='avatar'] {
        inline-size: var(--war-space-lg);
        block-size: var(--war-space-lg);
        margin-inline-start: calc(var(--war-space-xs) * -1);
        overflow: hidden;
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface-variant, var(--war-color-surface));
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
      }
      [part='avatar'] img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='check'] {
        inline-size: 1em;
      }
      [part='check'][data-hidden] {
        visibility: hidden;
      }
      [part='count'] {
        unicode-bidi: isolate;
        font-variant-numeric: var(--war-chip-number-variant, tabular-nums);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='remove'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='pin'],
      [part='menu-button'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='pin'][aria-pressed='true'] {
        font-weight: var(--war-font-weight-semibold);
      }
      [part='remove']:hover,
      [part='pin']:hover,
      [part='menu-button']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      [part='remove']:disabled,
      [part='pin']:disabled,
      [part='menu-button']:disabled {
        cursor: default;
      }
      [part='undo-text'] {
        padding-inline: var(--war-space-sm);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='undo'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-sm);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
        cursor: pointer;
      }
      [part='undo']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      :host([data-removing]) [part='base'] {
        opacity: 0;
        transform: scale(0.9);
        pointer-events: none;
        transition:
          opacity 160ms ease,
          transform 160ms ease;
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-removing]) [part='base'] {
          transition: none;
        }
      }
      [part='base'] {
        position: relative;
      }
      [part='menu'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 1;
        display: flex;
        flex-direction: column;
        min-inline-size: max-content;
        padding: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='menu'][hidden] {
        display: none;
      }
      [part='menu'][data-placement='top'] {
        inset-block-start: auto;
        inset-block-end: 100%;
      }
      [part='menu'][data-align='end'] {
        inset-inline-start: auto;
        inset-inline-end: 0;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([selected]) {
        --war-chip-fill: var(--war-color-primary-container);
        --war-chip-text: var(--war-color-on-primary-container);
        --war-chip-stroke: var(--war-color-primary);
      }
      :host([variant='suggestion']) {
        --war-chip-stroke: var(--war-color-border);
      }
      :host([status='active']),
      :host([status='success']) {
        --war-chip-fill: var(--war-color-success-container);
        --war-chip-text: var(--war-color-on-success-container);
        --war-chip-stroke: var(--war-color-success-container);
      }
      :host([status='pending']),
      :host([status='warning']) {
        --war-chip-fill: var(--war-color-warning-container);
        --war-chip-text: var(--war-color-on-warning-container);
        --war-chip-stroke: var(--war-color-warning-container);
      }
      :host([status='failed']),
      :host([status='error']) {
        --war-chip-fill: var(--war-color-danger-container);
        --war-chip-text: var(--war-color-on-danger-container);
        --war-chip-stroke: var(--war-color-danger-container);
      }
      :host([status='info']) {
        --war-chip-fill: var(--war-color-info-container);
        --war-chip-text: var(--war-color-on-info-container);
        --war-chip-stroke: var(--war-color-info-container);
      }
      :host([status='inactive']) {
        --war-chip-fill: var(--war-color-neutral-container);
        --war-chip-text: var(--war-color-on-neutral-container);
        --war-chip-stroke: var(--war-color-neutral-container);
      }
      ${_("chip")}
      :host([data-invalid]) {
        --war-chip-stroke: var(--war-color-danger);
      }
      :host([shape='pill']) [part='base'] {
        border-radius: calc(var(--war-radius-lg) * 100);
      }
      @media (pointer: coarse) {
        [part='base'] {
          min-block-size: var(--war-touch-target-size, 2.75rem);
        }
        [part='remove'],
        [part='pin'],
        [part='menu-button'],
        [part='undo'] {
          min-inline-size: var(--war-touch-target-size, 2.75rem);
        }
      }
      :host([touch-targets]) [part='base'] {
        min-block-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='remove'],
      :host([touch-targets]) [part='pin'],
      :host([touch-targets]) [part='menu-button'],
      :host([touch-targets]) [part='undo'] {
        min-inline-size: var(--war-touch-target-size, 2.75rem);
      }
      :host([touch-targets]) [part='label'],
      :host([touch-targets]) [part='secondary'] {
        overflow-wrap: anywhere;
        white-space: normal;
      }
      [part='control']:focus-visible,
      [part='remove']:focus-visible,
      [part='pin']:focus-visible,
      [part='menu-button']:focus-visible,
      [part='undo']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: calc(var(--war-focus-width) * -1);
      }
      :host {
        position: relative;
      }
      [part='control'],
      [part='remove'] {
        transition: background-color 0.15s ease;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 1;
        inset-block-start: 100%;
        inset-inline-start: 0;
        min-inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
        white-space: normal;
        transition: opacity 0.15s ease;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'][data-placement='top'] {
        inset-block-start: auto;
        inset-block-end: 100%;
      }
      [part='tooltip'][data-align='end'] {
        inset-inline-start: auto;
        inset-inline-end: 0;
      }
      [part='base'][data-custom-color] {
        background: var(
          --war-chip-background,
          var(--war-chip-custom-fill, var(--war-chip-fill))
        );
        color: var(
          --war-chip-foreground,
          var(--war-chip-custom-text, var(--war-chip-text))
        );
        border-color: var(
          --war-chip-border,
          var(--war-chip-custom-border, var(--war-chip-stroke))
        );
      }
      [part='base'][data-custom-tone='light'] {
        --war-chip-custom-text: var(
          --war-chip-contrast-light,
          var(--war-color-on-primary)
        );
      }
      [part='base'][data-custom-tone='dark'] {
        --war-chip-custom-text: var(
          --war-chip-contrast-dark,
          var(--war-color-on-surface)
        );
      }
      @media print {
        [part='base'][data-custom-color] {
          background: var(--war-color-surface);
          color: var(--war-color-on-surface);
          border-color: var(--war-color-border);
        }
      }
      [part='text-alternative'] {
        display: block;
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      /* Motion override: reduce wins over the system preference, full ignores it. */
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after,
      :host([motion='reduce'][data-removing]) [part='base'],
      :host([data-no-animate]) *,
      :host([data-no-animate]) *::before,
      :host([data-no-animate]) *::after {
        animation: none;
        transition: none;
      }
      [part='loading'],
      [part='feature-placeholder'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.85;
      }
      [part='state-message'] {
        font-size: var(--war-font-size-xs, var(--war-font-size-sm));
        opacity: 0.85;
      }
      [part='retry'] {
        flex: none;
        align-self: stretch;
        padding-inline: var(--war-space-xs);
        border: 0;
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
        background: transparent;
        color: var(--war-color-danger);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: underline;
        cursor: pointer;
      }
      :host([data-health='error']) [part='base'] {
        border-color: var(--war-color-danger);
      }
      :host([data-health='loading']) [part='base'] {
        opacity: 0.85;
      }
      :host([data-compact]) [part='secondary'],
      :host([data-compact]) [part='trailing'] {
        display: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after,
        :host(:not([motion='full'])[data-removing]) [part='base'] {
          animation: none;
          transition: none;
        }
      }
      :host([disabled]) [part='base'],
      [part='base'][data-disabled] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][data-readonly] [part='control'] {
        cursor: default;
      }
      [part='base'][data-readonly] [part='control']:hover,
      [part='base'][data-readonly] [part='control']:active {
        background: transparent;
      }
      :host([data-war-theme='high-contrast']) {
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-width: calc(var(--war-border-width) * 2);
      }
      :host([data-war-theme='high-contrast'][selected]) [part='label'] {
        text-decoration: underline;
      }
      :host([data-war-theme='high-contrast'][disabled]) [part='base'] {
        border-style: dashed;
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: auto;
        }
        [part='base'][data-custom-color] {
          background: ButtonFace;
          color: ButtonText;
          border-color: ButtonText;
        }
        :host([selected]) [part='base'] {
          border-width: calc(var(--war-border-width) * 3);
          background: Highlight;
          color: HighlightText;
          border-color: HighlightText;
        }
        :host([selected]:not([variant='filter'])) [part='control']::before {
          content: '✓';
          content: '✓' / '';
        }
        :host([data-invalid]) [part='base'] {
          border-style: dashed;
        }
        :host([disabled]) [part='base'],
        [part='base'][data-disabled] {
          background: ButtonFace;
          border-color: GrayText;
          color: GrayText;
        }
        [part='control']:focus-visible,
        [part='remove']:focus-visible,
        [part='pin']:focus-visible,
        [part='menu-button']:focus-visible,
        [part='undo']:focus-visible {
          outline-color: CanvasText;
          outline-style: solid;
        }
        [part='tooltip'] {
          background: Canvas;
          border-color: CanvasText;
          color: CanvasText;
        }
      }
    `];
	managedScope = /* @__PURE__ */ new Set();
	internals;
	uid = ++ot;
	live;
	announceQueue = [];
	announceTimer;
	tooltipDismissed = !1;
	hovered = !1;
	touchTooltipOpen = !1;
	tooltipTimer;
	tooltipPlacement = "bottom";
	resolvedColor;
	baseline;
	static instances = /* @__PURE__ */ new Set();
	i18n = new f(this, H);
	catalog = {};
	loadedFor;
	announced;
	invalidCount = !1;
	pendingFault;
	faultCount = 0;
	lastGoodLabel;
	lastGoodCountText;
	lastSize;
	partsObserved = !1;
	stopVisible;
	stopSize;
	heldChanges = /* @__PURE__ */ new Map();
	log = new M(50);
	warnings = new M(50);
	features = /* @__PURE__ */ new Map();
	stats = {
		renders: 0,
		totalMs: 0,
		lastMs: 0,
		maxMs: 0,
		overBudget: 0,
		layoutReads: 0
	};
	static setMessages(e, t) {
		let r = H.register(e, t);
		for (let e of n.instances) e.requestUpdate();
		return r;
	}
	setMessages(e) {
		this.messages = {
			...this.messages,
			...e
		};
	}
	get effectiveLocale() {
		return this.ownLocale ?? this.i18n.locale;
	}
	get resolvedDirection() {
		let e = this.getAttribute("dir")?.trim().toLowerCase();
		if (e === "ltr" || e === "rtl") return e;
		if (e === "auto") {
			let e = re(this.label || this.textContent || "");
			if (e) return e;
		}
		let t = this.ownLocale;
		return t ? ne(t) : this.direction;
	}
	validBcp47(e) {
		if (typeof e == "string" && e.trim()) try {
			return Intl.getCanonicalLocales(e.trim())[0];
		} catch {
			return;
		}
	}
	get formattedDate() {
		return ye(this.date, {
			locale: this.effectiveLocale,
			dateFormat: this.dateFormat,
			calendar: this.calendar,
			timeZone: this.timeZone
		});
	}
	get ownLocale() {
		return this.validBcp47(this.fixedLocale) ?? this.validBcp47(this.locale);
	}
	get activeClock() {
		return this.clock ?? we;
	}
	get diagnosticsOn() {
		return n.diagnosticsEnabled || n.development || c();
	}
	warn(e) {
		this.diagnosticsOn && this.warnings.push(e);
	}
	testId(e) {
		return z.testId(e);
	}
	emit(e, t, r = {}) {
		return n.testHooks && this.log.push({
			type: `war-${e}`,
			detail: t,
			at: this.activeClock.now()
		}), super.emit(e, t, r);
	}
	t(e, t) {
		let n = Object.hasOwn(this.catalog, e) ? this.catalog[e] : void 0, r = n === void 0 ? H.format(e, this.effectiveLocale, t) : y(n, this.effectiveLocale, t);
		return this.pseudoLocale ? A(r) : r;
	}
	formatCountText(e) {
		if (this.currency || this.unit) return xe(e, {
			locale: this.effectiveLocale,
			currency: this.currency,
			unit: this.unit,
			unitSystem: this.unitSystem,
			numberingSystem: this.numberingSystem
		});
		let t = this.effectiveLocale;
		if (this.numberingSystem) try {
			t = new Intl.Locale(t, { numberingSystem: this.numberingSystem }).toString();
		} catch {}
		try {
			return ie(e, t, this.numberFormat ?? {});
		} catch {
			return ie(e, t);
		}
	}
	connectedCallback() {
		super.connectedCallback(), n.instances.add(this), this.disposables.add(() => n.instances.delete(this)), this.disposables.add(() => this.unbindObservers()), this.disposables.add(() => {
			this.announceTimer !== void 0 && this.flushAnnouncements();
		}), this.addEventListener("click", this.handleMenuClick), this.addEventListener("keydown", this.handleMenuKeydown), this.hasSlottedTooltipContent = this.hasSlottedTooltip(), this.disposables.add(() => {
			this.removeEventListener("click", this.handleMenuClick), this.removeEventListener("keydown", this.handleMenuKeydown);
		}), this.bindObservers();
	}
	constructor() {
		super(), this.announceLevel = "off", this.textAlternative = "hidden", this.tooltipDelay = 0, this.showOnFocus = !0, this.showOnHover = !0, this.motion = "auto", this.touchTargets = !1, this.tooltipOpen = !1, this.hasSlottedTooltipContent = !1, this.changeSummary = "", this.label = "", this.variant = "default", this.size = "md", this.countMax = 99, this.clickable = !1, this.bidi = "isolate", this.pseudoLocale = !1, this.writingMode = "horizontal-tb", this.selectable = !1, this.selected = !1, this.required = !1, this.name = "", this.value = "", this.invalid = !1, this.removable = !1, this.removeKeys = [...Xe], this.undoWindow = 0, this.undoLabel = "Undo", this.removedLabel = "removed", this.pendingRemoval = !1, this.disabled = !1, this.readonly = !1, this.shape = "rounded", this.groupDisabled = !1, this.groupReadonly = !1, this.groupSelectable = !1, this.avatarFailed = !1, this.disableEmpty = !1, this.pinnable = !1, this.pinned = !1, this.pinLabel = "Pin", this.unpinLabel = "Unpin", this.menu = !1, this.menuLabel = "Actions", this.groupDisableEmpty = !1, this.rovingTabStop = !0, this.menuOpen = !1, this.hasMenuContent = !1, this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.windowing = !1, this.animated = !0, this.paused = !1, this.lazyParts = !1, this.lazy = !0, this.loading = !1, this.partial = !1, this.resizeMode = "none", this.minSize = 0, this.compact = !1, this.partsReady = !0, this.featureStates = {};
		try {
			this.internals = this.attachInternals();
		} catch {}
	}
	get focusable() {
		return this.focusTarget !== null;
	}
	get focusTarget() {
		let e = this.shadowRoot?.querySelectorAll("[part=\"control\"], [part=\"remove\"]") ?? [];
		for (let t of e) if (t.localName === "button" && !t.disabled || t.localName === "a" && t.hasAttribute("href") && t.getAttribute("aria-disabled") !== "true") return t;
		return null;
	}
	get states() {
		let e = {
			selected: this.selected,
			disabled: this.isDisabled,
			readonly: this.isReadonly,
			invalid: this.isInvalid,
			empty: !this.label.trim() && !this.textContent?.trim()
		};
		return qe.filter((t) => e[t]);
	}
	syncScope(e, t) {
		t === void 0 ? this.managedScope.delete(e) && this.removeAttribute(e) : (this.setAttribute(e, t), this.managedScope.add(e));
	}
	syncStates() {
		let e = this.states;
		e.length ? this.setAttribute("data-state", e.join(" ")) : this.removeAttribute("data-state");
		let t = this.internals?.states;
		if (t) for (let n of qe) try {
			e.includes(n) ? t.add(n) : t.delete(n);
		} catch {}
	}
	get isSelectable() {
		return this.selectable || this.groupSelectable || this.variant === "filter" || this.variant === "choice";
	}
	get isDisabled() {
		return this.disabled || this.groupDisabled || (this.disableEmpty || this.groupDisableEmpty) && this.count === 0;
	}
	get isReadonly() {
		return this.readonly || this.groupReadonly;
	}
	get resolvedValue() {
		return this.value || this.label;
	}
	get isInvalid() {
		if (this.invalid || this.error) return !0;
		if (!this.pattern) return !1;
		try {
			return !new RegExp(this.pattern, "u").test(this.resolvedValue);
		} catch {
			return !1;
		}
	}
	get safeHref() {
		return U(this.href, this.ownerDocument);
	}
	get isExternal() {
		if (this.target === "_blank") return !0;
		let e = this.safeHref;
		if (!e) return !1;
		let t = ut(e, this.ownerDocument);
		if (!t || !["http:", "https:"].includes(t.protocol)) return !1;
		let n = this.ownerDocument.defaultView?.location.origin;
		return t.origin !== n;
	}
	get focusableControl() {
		return this.renderRoot.querySelector("button[part=\"control\"]:not(:disabled), a[part=\"control\"][href]");
	}
	click() {
		this.renderRoot.querySelector("[part=control]")?.click();
	}
	focus(e) {
		this.firstFocusable()?.focus(e);
	}
	firstFocusable() {
		return this.renderRoot?.querySelector("button[part=control]:not(:disabled), a[part=control][href], span[part=control][tabindex=\"0\"], [part=remove]:not(:disabled), [part=undo]") ?? null;
	}
	get accessibleName() {
		return this.textOfIds(this.ariaLabelledbyIds) || this.ariaLabelText?.trim() || this.label.trim() || this.status || (this.textContent ?? "").trim();
	}
	get accessibleDescription() {
		let e = [];
		this.variant !== "default" && e.push(`${at[this.variant]}.`);
		for (let t of this.keymap) t.action === "remove" && e.push(`${this.keyLabel(t)} ${t.description}.`);
		let t = this.textOfIds(this.ariaDescribedbyIds);
		return t && e.push(t), e.join(" ");
	}
	describe() {
		let e = this.accessibleName, t = at[this.variant] ?? "Chip", n = e ? `${t} "${e}"` : t, r = [];
		if (this.isSelectable && r.push(this.selected ? "selected" : "not selected"), this.status && r.push(`status ${this.status}`), this.count !== void 0 && r.push(`count ${this.count}`), this.safeHref !== void 0 && r.push(`link to ${this.safeHref}${this.isExternal ? ` (${this.externalLabel})` : ""}`), this.isInvalid && r.push("invalid"), this.isDisabled ? r.push("disabled") : this.isReadonly && r.push("read-only"), this.reason && (this.isDisabled || this.isReadonly) && r.push(this.reason), this.hasTooltip) {
			let e = this.tooltipText;
			e && r.push(`details: ${e}`);
		}
		let i = r.length ? `: ${r.join(", ")}` : "", a = this.keyHelp;
		return `${n}${i}.${a ? ` ${a}` : ""}`;
	}
	get keymap() {
		let e = !this.isDisabled && !this.isReadonly;
		return st.map((e) => e.action === "remove" ? {
			...e,
			keys: this.removeKeys
		} : e).filter((t) => {
			switch (t.action) {
				case "activate": return this.interactive && e;
				case "remove": return this.canRemove && e && this.removeKeys.length > 0;
				default: return this.hasTooltip;
			}
		});
	}
	keyLabel(e) {
		return e.keys.map(ct).join(" or ");
	}
	get keyHelp() {
		return this.keymap.map((e) => `${this.keyLabel(e)} ${e.description}.`).join(" ");
	}
	get keyboardAlternatives() {
		return this.keymap.map((e) => ({
			pointerAction: e.pointerAction,
			keys: e.keys.map(ct),
			label: `${this.keyLabel(e)} ${e.description}`
		}));
	}
	get itemState() {
		let e = (e) => {
			let t = Number(this.getAttribute(e));
			return Number.isInteger(t) && t > 0 ? t : void 0;
		};
		return {
			name: this.accessibleName,
			value: this.resolvedValue,
			position: e("aria-posinset"),
			size: e("aria-setsize"),
			role: this.variant === "choice" ? "radio" : this.safeHref ? "link" : this.interactive ? "button" : "text",
			selected: this.selected,
			disabled: this.isDisabled,
			readonly: this.isReadonly
		};
	}
	textOfIds(e) {
		if (!e) return "";
		let t = this.getRootNode();
		return typeof t.getElementById == "function" ? e.split(/\s+/).filter(Boolean).map((e) => t.getElementById?.(e)?.textContent?.trim() ?? "").filter(Boolean).join(" ") : "";
	}
	get isMotionReduced() {
		if (!this.animated || l.instantTransitions || this.motion === "reduce") return !0;
		if (this.motion === "full") return !1;
		let e = this.ownerDocument.defaultView;
		return typeof e?.matchMedia == "function" && e.matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	get position() {
		let { position: e, size: t } = this.itemState;
		return e && t ? `${e} of ${t}` : "";
	}
	announce(e) {
		let t = e.trim().replace(/\.$/, "");
		t && this.announceLevel !== "off" && (this.announceQueue.push(t), this.announceTimer !== void 0 && this.activeClock.clearTimeout(this.announceTimer), this.announceTimer = this.activeClock.setTimeout(() => this.flushAnnouncements(), rt));
	}
	flushAnnouncements() {
		this.announceTimer !== void 0 && this.activeClock.clearTimeout(this.announceTimer), this.announceTimer = void 0;
		let e = [...new Set(this.announceQueue)].join(". ");
		if (this.announceQueue = [], e) {
			if (this.isConnected) this.live ??= new d(this, { debounce: 0 }), this.live.announce(e);
			else {
				let t = new d({
					ownerDocument: this.ownerDocument,
					isConnected: !0,
					addController: () => void 0
				}, { debounce: 0 });
				t.announce(e), setTimeout(() => t.hostDisconnected(), 1e3);
			}
			this.emit("announce", { message: e });
		}
	}
	verbose(e) {
		return this.announceLevel === "verbose" ? [
			e,
			this.position,
			this.accessibleDescription
		].filter(Boolean).join(". ") : e;
	}
	snapshot() {
		return {
			label: this.label,
			selected: this.selected,
			count: this.count,
			status: this.status,
			invalid: this.isInvalid,
			disabled: this.isDisabled,
			readonly: this.isReadonly
		};
	}
	describeChanges(e = {}) {
		let t = this.snapshot(), n = this.baseline ?? t, r = [];
		if (n.label !== t.label && r.push(`label changed from "${String(n.label)}" to "${String(t.label)}"`), n.selected !== t.selected && r.push(t.selected ? "now selected" : "no longer selected"), n.count !== t.count) {
			if (typeof n.count == "number" && typeof t.count == "number") {
				let e = t.count - n.count;
				r.push(`count ${e > 0 ? "rose" : "fell"} by ${Math.abs(e)}, from ${n.count} to ${t.count}`);
			} else r.push(t.count === void 0 ? "count removed" : `count is now ${t.count}`);
		}
		n.status !== t.status && r.push(`status changed to ${String(t.status ?? "none")}`), n.invalid !== t.invalid && r.push(t.invalid ? "now invalid" : "no longer invalid"), n.disabled !== t.disabled && r.push(t.disabled ? "now disabled" : "enabled again"), n.readonly !== t.readonly && r.push(t.readonly ? "now read-only" : "editable again");
		let i = r.slice(0, it), a = r.length - i.length, o = r.length ? `${this.accessibleName || "Chip"}: ${i.join("; ")}${a > 0 ? `; and ${a} more` : ""}.` : "No changes.";
		return this.baseline = t, this.changeSummary = o, e.announce !== !1 && this.announce(o), o;
	}
	get colorContrast() {
		return this.resolvedColor;
	}
	hasSlottedTooltip() {
		return [...this.children].some((e) => e.slot === "tooltip");
	}
	get hasTooltip() {
		return !!this.tooltip || this.hasSlottedTooltipContent || this.hasSlottedTooltip();
	}
	get tooltipText() {
		return [...this.children].filter((e) => e.slot === "tooltip").map((e) => e.textContent?.trim() ?? "").filter(Boolean).join(" ") || this.tooltip?.trim() || "";
	}
	clearTooltipTimer() {
		this.tooltipTimer !== void 0 && (this.activeClock.clearTimeout(this.tooltipTimer), this.tooltipTimer = void 0);
	}
	setTooltipOpen(e) {
		this.tooltipOpen !== e && (this.tooltipOpen = e, e && this.updateComplete.then(() => {
			this.tooltipOpen && this.positionTooltip();
		}), this.emit("chip-tooltip-toggle", {
			open: e,
			placement: this.tooltipPlacement
		}));
	}
	positionTooltip() {
		let e = this.shadowRoot?.querySelector("[part=\"tooltip\"]"), t = this.shadowRoot?.querySelector("[part=\"base\"]"), n = this.ownerDocument.defaultView;
		if (!e || !t || !n) return;
		let r = e.getBoundingClientRect(), i = t.getBoundingClientRect(), a = n.innerHeight - i.bottom, o = r.height > a && i.top > a, s = this.direction === "rtl" ? r.left < 0 : r.right > n.innerWidth;
		this.tooltipPlacement = o ? "top" : "bottom", o ? e.setAttribute("data-placement", "top") : e.removeAttribute("data-placement"), s ? e.setAttribute("data-align", "end") : e.removeAttribute("data-align");
	}
	syncTooltip() {
		this.clearTooltipTimer(), this.hasTooltip && !this.tooltipDismissed && (this.hovered && this.showOnHover || this.focused && this.showOnFocus || this.touchTooltipOpen) ? this.tooltipOpen || (this.tooltipDelay > 0 && !this.touchTooltipOpen ? this.tooltipTimer = this.activeClock.setTimeout(() => {
			this.tooltipTimer = void 0, this.setTooltipOpen(!0);
		}, this.tooltipDelay) : this.setTooltipOpen(!0)) : this.setTooltipOpen(!1);
	}
	focused = !1;
	handlePointerEnter = () => {
		this.hovered = !0, this.syncTooltip();
	};
	handlePointerLeave = () => {
		this.hovered = !1, !this.focused && !this.touchTooltipOpen && (this.tooltipDismissed = !1), this.syncTooltip();
	};
	handlePointerDown = (e) => {
		e.pointerType === "touch" && this.hasTooltip && !this.isDisabled && (this.tooltipDismissed = !1, this.touchTooltipOpen = !this.touchTooltipOpen, this.syncTooltip());
	};
	handleOutsideTooltip = (e) => {
		e.composedPath().includes(this) || (this.touchTooltipOpen = !1, this.syncTooltip());
	};
	handleFocusIn = () => {
		this.focused = !0, this.syncTooltip();
	};
	handleFocusOut = () => {
		this.focused = !1, !this.hovered && !this.touchTooltipOpen && (this.tooltipDismissed = !1), this.syncTooltip();
	};
	willUpdate(e) {
		if (e.has("variant") && (this.variant = g(this.variant, He, "default")), e.has("size") && (this.size = g(this.size, Ue, "md")), e.has("shape") && (this.shape = g(this.shape, We, "rounded")), e.has("theme") && (this.theme !== void 0 && (this.theme = g(this.theme, Ge, void 0)), this.syncScope("data-war-theme", this.theme === "auto" ? void 0 : this.theme)), e.has("density") && (this.density !== void 0 && (this.density = g(this.density, Ke, void 0)), this.syncScope("data-war-density", this.density)), e.has("tone") && this.tone !== void 0 && (this.tone = g(this.tone, h, void 0)), e.has("color")) {
			if (this.color === void 0 || this.color === "") this.resolvedColor = void 0, this.color === "" && (this.color = void 0);
			else {
				let e = String(this.color), t = he(e);
				t ? (this.resolvedColor = t, this.color = t.value, t.lowContrast && t.contrastRatio !== void 0 && (this.emit("chip-color-contrast", {
					color: t.value,
					contrastRatio: t.contrastRatio,
					passesAA: !1
				}), s("war-chip", `custom color "${t.value}" has low contrast (${t.contrastRatio}:1).`, n.development || c()))) : (this.resolvedColor = void 0, this.color = void 0, this.emit("chip-color-invalid", { color: e }));
			}
		}
		if (e.has("tooltipDelay")) {
			let e = Number(this.tooltipDelay);
			this.tooltipDelay = Number.isFinite(e) ? Math.min(5e3, Math.max(0, Math.round(e))) : 0;
		}
		if (e.has("appearance") && this.appearance !== void 0 && (this.appearance = g(this.appearance, v, void 0)), e.has("status") && this.status !== void 0) {
			let e = g(this.status, $e, void 0);
			e === void 0 && this.warn(`invalid status "${String(this.status)}" ignored.`), this.status = e;
		}
		if (e.has("bidi") && (this.bidi = g(this.bidi, lt, "isolate")), e.has("writingMode") && (this.writingMode = g(this.writingMode, ge, "horizontal-tb")), e.has("unitSystem") && this.unitSystem !== void 0 && (this.unitSystem = g(this.unitSystem, _e, void 0)), e.has("sampling")) {
			let e = g(this.sampling, j, "cap");
			e !== this.sampling && this.warn(`invalid sampling "${String(this.sampling)}" fell back to "cap".`), this.sampling = e;
		}
		if (e.has("resizeMode")) {
			let e = g(this.resizeMode, Oe, "none");
			e !== this.resizeMode && this.warn(`invalid resizeMode "${String(this.resizeMode)}" fell back to "none".`), this.resizeMode = e, e !== "adapt" && (this.compact = !1);
		}
		if (e.has("maxPoints")) {
			let e = Number(this.maxPoints);
			this.maxPoints = Number.isFinite(e) && e > 0 ? Math.trunc(e) : 0;
		}
		if (e.has("minSize")) {
			let e = Number(this.minSize);
			this.minSize = Number.isFinite(e) && e > 0 ? e : 0;
		}
		if (e.has("lazyParts") && (this.lazyParts ? this.partsObserved || (this.partsReady = !1) : this.partsReady = !0), e.has("messages")) {
			let e = {}, t = this.messages;
			if (typeof t == "object" && t) for (let [n, r] of Object.entries(t)) te(r).length === 0 && (e[n] = r);
			this.catalog = e;
		}
		if (e.has("count")) {
			if (this.count === void 0 || this.count === null || this.count === "") this.invalidCount = !1, this.count = void 0;
			else {
				let e = this.count, t = typeof e == "string" ? T(e.trim()) : e, n = typeof t == "number" ? t : typeof t == "string" && t !== "" ? Number(t) : NaN;
				Ne(t) || !Number.isFinite(n) || !Number.isInteger(n) || n < 0 ? (this.invalidCount = !0, this.count = void 0, this.warn(`invalid count "${String(e)}" ignored.`)) : (this.invalidCount = !1, this.count = n);
			}
		}
		if (e.has("countMax")) {
			let e = Number(this.countMax);
			this.countMax = Number.isFinite(e) && e >= 0 ? Math.floor(e) : 99;
		}
		if (e.has("avatar") && (this.avatarFailed = !1), e.has("removeKeys") && (this.removeKeys = Array.isArray(this.removeKeys) ? this.removeKeys.filter((e) => typeof e == "string" && e) : [...Xe]), e.has("undoWindow")) {
			let e = Number(this.undoWindow);
			this.undoWindow = Number.isFinite(e) && e > 0 ? Math.floor(e) : 0;
		}
		if (e.has("announceLevel") && (this.announceLevel = g(this.announceLevel, et, "off")), e.has("textAlternative") && (this.textAlternative = g(this.textAlternative, tt, "hidden")), e.has("motion") && (this.motion = g(this.motion, nt, "auto")), (e.has("tooltip") || e.has("showOnFocus") || e.has("showOnHover")) && this.syncTooltip(), this.hasUpdated || (this.hasMenuContent = this.hasSlottedMenu()), e.has("value")) {
			let e = this.value;
			typeof e == "number" || typeof e == "bigint" ? this.value = Number.isFinite(Number(e)) ? String(e) : "" : typeof e == "object" && e ? (this.data ??= e, this.value = "") : typeof e != "string" && (this.value = "");
		}
		e.has("menu") && !this.menu && this.setMenuOpen(!1);
	}
	get canRemove() {
		return this.variant === "input" || this.removable;
	}
	removeTimer;
	clearRemoveTimer() {
		this.removeTimer !== void 0 && (this.activeClock.clearTimeout(this.removeTimer), this.removeTimer = void 0);
	}
	hasSlottedMenu() {
		return [...this.children].some((e) => e.slot === "menu");
	}
	disconnectedCallback() {
		this.ownerDocument.removeEventListener("click", this.handleOutsideClick), this.ownerDocument.removeEventListener("pointerdown", this.handleOutsideTooltip), this.clearTooltipTimer(), this.clearRemoveTimer(), this.unbindObservers(), this.menuOpen = !1, this.tooltipOpen = !1, this.touchTooltipOpen = !1, super.disconnectedCallback();
	}
	firstUpdated() {
		this.baseline = this.snapshot(), this.wasInvalid = this.isInvalid;
	}
	wasInvalid;
	updated(e) {
		this.toggleAttribute("data-invalid", this.isInvalid);
		let t = this.isInvalid;
		this.wasInvalid !== void 0 && t && !this.wasInvalid && this.announce(this.verbose(`${this.accessibleName} is invalid`)), this.wasInvalid = t, e.has("menuOpen") && (this.ownerDocument.removeEventListener("click", this.handleOutsideClick), this.menuOpen && this.ownerDocument.addEventListener("click", this.handleOutsideClick)), e.has("tooltipOpen") && (this.ownerDocument.removeEventListener("pointerdown", this.handleOutsideTooltip), this.tooltipOpen && this.touchTooltipOpen && this.ownerDocument.addEventListener("pointerdown", this.handleOutsideTooltip)), e.has("menu") && this.menu && !this.hasMenuContent && !this.hasSlottedMenu() && s("war-chip", "the menu attribute needs content in the menu slot; no actions button is shown.", n.development || c()), this.syncStates(), this.syncLocale(), this.setAttribute("data-health", this.health), this.toggleAttribute("data-compact", this.compact), this.toggleAttribute("data-no-animate", !this.animated), (e.has("lazyParts") || e.has("resizeMode") || e.has("minSize") || e.has("partsReady")) && this.bindObservers(), (e.has("label") || e.has("clickable") || e.has("variant") || e.has("ariaLabelText") || e.has("ariaLabelledbyIds")) && (this.interactive || this.variant === "input") && !this.accessibleName && s("war-chip", "an interactive chip requires a label or text content as its accessible name.", n.development || c());
	}
	syncLocale() {
		let e = this.effectiveLocale, t = this.resolvedDirection;
		e !== this.loadedFor && (this.loadedFor = e, H.load(e).then(() => {
			this.isConnected && this.loadedFor === e && this.requestUpdate();
		}, () => {}));
		let n = `${e}|${t}`, r = this.announced;
		this.announced = n, r !== void 0 && r !== n && this.emit("localechange", {
			locale: e,
			direction: t
		});
	}
	get interactive() {
		return this.clickable || this.isSelectable || this.variant === "suggestion" || this.safeHref !== void 0;
	}
	deselectPeers() {
		let e = this.getRootNode(), t = (this.name ? e : this.parentElement)?.querySelectorAll("war-chip") ?? [];
		for (let e of t) e !== this && e instanceof n && e.variant === "choice" && e.name === this.name && (e.selected = !1);
	}
	handleClick = (e) => {
		if (this.fromMenu(e)) return;
		if (this.isDisabled) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		if (this.isReadonly) {
			e.preventDefault();
			return;
		}
		if (!this.interactive) return;
		let t = this.resolvedValue;
		if (!this.emit("click", {
			variant: this.variant,
			value: t,
			data: this.data
		}, { cancelable: !0 })) e.preventDefault();
		else {
			if (this.interact("click"), this.isSelectable) {
				let e = !this.selected;
				if (!e && this.required && this.variant === "choice" || !this.emit("change", {
					selected: e,
					value: t,
					data: this.data
				}, { cancelable: !0 })) return;
				this.selected = e, this.interact(e ? "select" : "deselect"), e && this.variant === "choice" && this.deselectPeers(), this.announce(this.verbose(`${this.accessibleName} ${e ? "selected" : "not selected"}`));
			}
			this.variant === "suggestion" && this.emit("suggest", {
				value: t,
				data: this.data
			});
		}
	};
	interact(e) {
		try {
			this.emit("interaction", {
				component: "war-chip",
				action: e,
				variant: this.variant
			});
		} catch {}
	}
	handleRemove = (e) => {
		e.stopPropagation(), this.requestRemove();
	};
	neighbourChip() {
		let e = [...this.parentElement?.children ?? []].filter((e) => e instanceof n && !e.hasAttribute("data-war-overflow") && e.firstFocusable() !== null), t = e.indexOf(this);
		return e[t + 1] ?? e[t - 1];
	}
	requestRemove() {
		if (this.isDisabled || this.isReadonly) return;
		let e = this.ownerDocument, t = e.activeElement === this, n = t ? this.neighbourChip() : void 0, r = this.accessibleName;
		if (this.pendingRemoval || this.hasAttribute("data-removing") || !this.emit("remove", {
			value: this.resolvedValue,
			label: this.label,
			data: this.data
		}, { cancelable: !0 })) return;
		if (this.interact("remove"), this.announce(this.verbose(`${r} removed`)), this.removable && this.variant !== "input") {
			this.undoWindow > 0 ? this.startUndoWindow() : this.leave();
			return;
		}
		if (!t || !n) return;
		let i = () => {
			let t = e.activeElement;
			this.isConnected || t && t !== e.body || n.focus();
		};
		queueMicrotask(i), setTimeout(i, 0);
	}
	get holdsFocus() {
		return this.shadowRoot?.activeElement != null || this.ownerDocument.activeElement === this;
	}
	startUndoWindow() {
		let e = this.holdsFocus;
		this.pendingRemoval = !0, e && this.updateComplete.then(() => this.focus()), this.clearRemoveTimer(), this.removeTimer = this.activeClock.setTimeout(() => this.leave(), this.undoWindow);
	}
	leave() {
		this.clearRemoveTimer(), this.holdsFocus && this.neighbourChip()?.focus(), this.setAttribute("data-removing", ""), this.removeTimer = this.activeClock.setTimeout(() => {
			this.removeTimer = void 0, this.emit("removed", {
				value: this.resolvedValue,
				label: this.label
			}), this.remove();
		}, this.isMotionReduced ? 0 : Ze);
	}
	undoRemoval() {
		this.pendingRemoval && (this.clearRemoveTimer(), this.pendingRemoval = !1, this.emit("undo", {
			value: this.resolvedValue,
			label: this.label
		}), this.updateComplete.then(() => this.focus()));
	}
	handlePin = (e) => {
		if (e.stopPropagation(), this.isDisabled || this.isReadonly) return;
		let t = !this.pinned;
		this.emit("pin", {
			value: this.resolvedValue,
			label: this.label,
			data: this.data,
			pinned: t
		}, { cancelable: !0 }) && (this.pinned = t, this.interact(t ? "pin" : "unpin"));
	};
	get menuButton() {
		return this.shadowRoot?.querySelector("[part=\"menu-button\"]") ?? null;
	}
	get menuItems() {
		return [...this.children].filter((e) => e instanceof HTMLElement && e.slot === "menu" && !e.hasAttribute("disabled") && e.getAttribute("aria-disabled") !== "true");
	}
	setMenuOpen(e, t = !1) {
		this.menuOpen !== e && (this.menuOpen = e, this.emit("menu-toggle", { open: e }), e && (this.interact("menu-open"), this.updateComplete.then(() => {
			this.feature("menuPosition")?.positionMenu(this);
			let e = this.menuItems;
			t !== !1 && (t === "last" ? e.at(-1) : e[0])?.focus();
		})));
	}
	handleOutsideClick = (e) => {
		e.composedPath().includes(this) || this.setMenuOpen(!1);
	};
	handleMenuButtonClick = () => {
		this.isDisabled || this.isReadonly || this.setMenuOpen(!this.menuOpen, "first");
	};
	handleMenuButtonKeydown = (e) => {
		this.isDisabled || this.isReadonly || (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), this.setMenuOpen(!0, e.key === "ArrowUp" ? "last" : "first"));
	};
	handleMenuKeydown = (e) => {
		let t = this.menuItems, n = e.composedPath(), r = t.findIndex((e) => n.includes(e));
		if (!this.menuOpen || r < 0) return;
		if (e.key === "Escape" || e.key === "Tab") {
			e.key === "Escape" && e.preventDefault(), this.setMenuOpen(!1), e.key === "Escape" && this.menuButton?.focus();
			return;
		}
		let i;
		if (e.key === "ArrowDown") i = (r + 1) % t.length;
		else if (e.key === "ArrowUp") i = (r <= 0 ? t.length : r) - 1;
		else if (e.key === "Home") i = 0;
		else if (e.key === "End") i = t.length - 1;
		else return;
		e.preventDefault(), t[i]?.focus();
	};
	fromMenu(e) {
		return e.composedPath().some((e) => e instanceof HTMLElement && (e.getAttribute("part") === "menu" || e.getAttribute("part") === "menu-button"));
	}
	handleMenuClick = (e) => {
		let t = this.menuItems.find((t) => e.composedPath().includes(t));
		if (!t) return;
		let n = t.dataset.action ?? t.getAttribute("value") ?? (t.textContent?.trim() || "");
		this.emit("menu-select", {
			action: n,
			value: this.resolvedValue,
			data: this.data
		}), this.interact("menu-select"), this.setMenuOpen(!1), this.menuButton?.focus();
	};
	handleKeydown = (e) => {
		if (this.pendingRemoval) {
			(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && (e.preventDefault(), this.undoRemoval());
			return;
		}
		if (this.fromMenu(e) || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
		let t = this.keymap.find((t) => t.action !== "focus" && t.keys.includes(e.key));
		if (!t) return;
		let n = {
			key: e.key,
			action: t.action,
			variant: this.variant
		};
		if (t.action === "dismiss") {
			if (!this.tooltipOpen) return;
			this.tooltipDismissed = !0, this.touchTooltipOpen = !1, this.syncTooltip(), e.stopPropagation(), this.emit("key", n);
		} else if (t.action === "activate") {
			let t = e.target;
			!e.repeat && t?.getAttribute("part") === "control" && this.emit("key", n);
		} else {
			if (e.preventDefault(), e.repeat) return;
			this.emit("key", n), this.requestRemove();
		}
	};
	get budget() {
		let e = Number(this.renderBudget);
		return Number.isFinite(e) && e > 0 ? e : 16;
	}
	get perf() {
		let { renders: e, totalMs: t, lastMs: n, maxMs: r, overBudget: i, layoutReads: a } = this.stats;
		return {
			renders: e,
			lastMs: n,
			maxMs: r,
			averageMs: e === 0 ? 0 : t / e,
			budgetMs: this.budget,
			overBudget: i,
			layoutReads: a
		};
	}
	shouldUpdate(e) {
		if (!this.paused) return this.heldChanges.clear(), !0;
		for (let t of e.keys()) this.heldChanges.set(t, !0);
		return !1;
	}
	update(e) {
		let t = this.activeClock.now();
		try {
			super.update(e);
		} catch (e) {
			this.recordFault("update", e);
		}
		let n = Math.max(0, this.activeClock.now() - t);
		this.stats.renders += 1, this.stats.totalMs += n, this.stats.lastMs = n, this.stats.maxMs = Math.max(this.stats.maxMs, n), n > this.budget && (this.stats.overBudget += 1);
	}
	pause() {
		this.paused = !0, this.setAttribute("paused", "");
	}
	resume() {
		this.paused = !1, this.removeAttribute("paused"), this.requestUpdate();
	}
	updateData(e) {
		let t = n.properties;
		for (let [n, r] of Object.entries(e)) t[n] && !t[n].state ? this[n] = r : this.warn(`updateData ignored unknown property "${n}".`);
		return this.updateComplete;
	}
	destroy() {
		let e = this.holdsFocus;
		if (!e) try {
			e = this.matches(":focus-within");
		} catch {
			e = !1;
		}
		this.clearTooltipTimer(), this.clearRemoveTimer(), this.announceTimer !== void 0 && (this.activeClock.clearTimeout(this.announceTimer), this.announceTimer = void 0), this.announceQueue = [], this.remove(), this.unbindObservers(), this.log.clear(), this.warnings.clear(), e && this.focusReturn?.isConnected && this.focusReturn.focus();
	}
	static observerStats() {
		return Re();
	}
	static get referenceStates() {
		return B;
	}
	bindObservers() {
		this.unbindObservers(), this.isConnected && (this.lazyParts && !this.partsReady && (this.stopVisible = Le(this, (e) => {
			e && (this.partsObserved = !0, this.partsReady = !0, this.stopVisible?.(), this.stopVisible = void 0);
		}), this.partsReady && (this.stopVisible?.(), this.stopVisible = void 0)), (this.resizeMode === "observe" || this.resizeMode === "adapt") && (this.stopSize = Ie(this, (e) => {
			e.width === 0 && e.height === 0 || this.lastSize && this.lastSize.width === e.width && this.lastSize.height === e.height || (this.lastSize = e, this.compact = this.resizeMode === "adapt" && this.minSize > 0 && e.width < this.minSize);
		})));
	}
	unbindObservers() {
		this.stopVisible?.(), this.stopVisible = void 0, this.stopSize?.(), this.stopSize = void 0;
	}
	get health() {
		return this.errorInfo ? "error" : this.loading ? "loading" : this.isInvalid || this.invalidCount ? "invalid" : this.partial ? "partial" : !this.label.trim() && !this.status && !this.textContent?.trim() ? "empty" : "ready";
	}
	get errorState() {
		return this.errorInfo;
	}
	recordFault(e, t) {
		this.pendingFault = {
			source: e,
			error: t
		}, queueMicrotask(() => this.flushFault());
	}
	flushFault() {
		let e = this.pendingFault;
		if (!e) return;
		this.pendingFault = void 0, this.faultCount += 1;
		let t = e.error instanceof Error ? e.error.message : String(e.error), n = this.errorInfo?.source === e.source && this.errorInfo.message === t;
		this.errorInfo = {
			source: e.source,
			message: t,
			count: this.faultCount
		}, this.warn(`${e.source} fault: ${t}`), this.announce(this.verbose(`Error in ${this.accessibleName || "chip"}: ${t}`)), n || this.emit("chip-error", {
			source: e.source,
			message: t,
			error: e.error,
			recoverable: !0
		});
	}
	reportError(e, t) {
		this.recordFault(e, t);
	}
	retry() {
		let e = this.errorInfo !== void 0;
		return this.errorInfo = void 0, this.pendingFault = void 0, this.faultCount = 0, this.requestUpdate(), e;
	}
	registerFeature(e, t) {
		this.features.set(e, {
			loader: t,
			state: "idle",
			loads: 0
		}), this.syncFeatures(), this.lazy || this.loadFeature(e);
	}
	async loadFeature(e) {
		let t = this.features.get(e);
		return t ? t.state === "ready" || (t.promise ||= (t.state = "loading", t.loads += 1, this.syncFeatures(), Promise.resolve().then(() => t.loader()).then((e) => {
			t.result = e, t.state = "ready";
		}).catch((n) => {
			t.state = "failed", t.promise = void 0, this.recordFault(`feature:${e}`, n);
		}).finally(() => this.syncFeatures())), await t.promise, t.state === "ready") : !1;
	}
	getFeatureResult(e) {
		let t = this.features.get(e);
		return t?.state === "ready" ? t.result : void 0;
	}
	get featureList() {
		return [...this.features].map(([e, t]) => ({
			name: e,
			state: t.state,
			loads: t.loads
		}));
	}
	get hasLoadingFeature() {
		return Object.values(this.featureStates).includes("loading");
	}
	syncFeatures() {
		this.featureStates = Object.fromEntries([...this.features].map(([e, t]) => [e, t.state]));
	}
	get eventLog() {
		return this.log.entries;
	}
	get isCountSummarised() {
		return this.count !== void 0 && this.maxPoints > 0 && this.count > this.maxPoints;
	}
	getState() {
		return {
			health: this.health,
			label: this.label,
			value: this.resolvedValue,
			variant: this.variant,
			size: this.size,
			status: this.status,
			count: this.count,
			selected: this.selected,
			disabled: this.isDisabled,
			readonly: this.isReadonly,
			invalid: this.isInvalid || this.invalidCount,
			loading: this.loading,
			partial: this.partial,
			paused: this.paused,
			pinned: this.pinned,
			menuOpen: this.menuOpen,
			tooltipOpen: this.tooltipOpen,
			summarised: this.isCountSummarised,
			compact: this.compact,
			partsReady: this.partsReady,
			connected: this.isConnected,
			locale: this.effectiveLocale,
			direction: this.resolvedDirection,
			error: this.errorInfo,
			features: this.featureList,
			perf: this.perf
		};
	}
	diagnostics(e = {}) {
		let t = {
			perf: this.perf,
			events: this.log.entries,
			warnings: this.diagnosticsOn ? this.warnings.entries : [],
			state: this.getState(),
			localOnly: !0,
			enabled: this.diagnosticsOn
		};
		return e.emit && this.diagnosticsOn && this.emit("chip-diagnostics", t), t;
	}
	renderLeading() {
		let e = this.status ? Qe[this.status] : void 0, n = [...this.label.trim()][0]?.toUpperCase() ?? "", a = this.partsReady || !this.lazyParts ? U(this.avatar, this.ownerDocument, Ye) : void 0;
		return t`
      ${this.variant === "filter" ? t`<span
              part="check"
              aria-hidden="true"
              ?data-hidden=${!this.selected}
              >✓</span
            >` : r}
      ${e ? t`<span part="status" aria-hidden="true"
              >${e.glyph}</span
            >` : r}
      ${this.loading ? t`<span
              part="loading"
              data-testid=${i(this.testId("loading"))}
              role="status"
              aria-live="polite"
              aria-label="Loading"
              >…</span
            >` : r}
      <span part="icon"><slot name="icon"></slot></span>
      <span part="avatar"
        ><slot name="avatar"
          >${a && !this.avatarFailed ? t`<img
                  src=${a}
                  alt=""
                  @error=${() => {
			this.avatarFailed = !0;
		}}
                />` : this.avatar === void 0 ? r : t`<span aria-hidden="true">${n}</span>`}</slot
        ></span
      >
    `;
	}
	renderContents() {
		let e = this.status, n = e ? this.t(`status${e[0]?.toUpperCase()}${e.slice(1)}`) : void 0, a = this.label;
		if (this.labelFormatter && this.label) try {
			a = String(this.labelFormatter(this.label)), this.lastGoodLabel = a;
		} catch (e) {
			this.recordFault("labelFormatter", e), a = this.lastGoodLabel ?? this.label;
		}
		else this.label && (this.lastGoodLabel = this.label);
		let o = this.health, s = o === "invalid" && this.invalidContent ? this.invalidContent : o === "empty" && this.emptyContent ? this.emptyContent : o === "loading" ? "Loading…" : "", c = a || n || s, l = e !== void 0 && ![e, n?.toLowerCase()].includes(this.label.toLowerCase()), u = this.count, d = this.abbreviate && this.abbreviate > 0 ? Ce(c, this.abbreviate, this.effectiveLocale) : c, f = this.pseudoLocale ? A(d) : d, p = this.formattedDate, m, h = !1, g;
		if (u !== void 0) {
			if (this.formatter) try {
				m = String(this.formatter(u)), this.lastGoodCountText = m;
			} catch (e) {
				this.recordFault("formatter", e), m = this.lastGoodCountText ?? this.formatCountText(u);
			}
			else if (this.maxPoints > 0 && u > this.maxPoints) {
				let e = je(u, {
					maxPoints: this.maxPoints,
					sampling: this.windowing ? "window" : this.sampling,
					locale: this.effectiveLocale
				});
				m = e.text, h = e.summarised, g = e.exact;
			} else m = u > this.countMax ? `${this.formatCountText(this.countMax)}+` : this.formatCountText(u);
		}
		let _ = o === "invalid" && this.invalidContent && (a || n) ? this.invalidContent : o === "partial" ? this.partialContent ?? "Partial data" : void 0;
		return t`
      ${this.renderLeading()}
      <span part="content">
        <span
          part="label"
          data-testid=${i(this.testId("label"))}
          title=${i(this.tooltip ? void 0 : c || void 0)}
          dir=${i(this.bidi === "none" ? void 0 : "auto")}
          data-bidi=${this.bidi}
          >${l && this.label ? t`<span class="sr-only">${n}: </span>` : r}<slot name="label">${f}</slot><slot></slot
        ></span>
        ${this.compact ? r : t`<span part="secondary"
                ><slot name="secondary">${p ?? ""}</slot></span
              >`}
      </span>
      ${this.compact ? r : t`<span part="trailing"><slot name="trailing"></slot></span>`}
      ${_ ? t`<span
              part="state-message"
              data-testid=${i(this.testId("stateMessage"))}
              role="status"
              aria-live="polite"
              >${_}</span
            >` : r}
      ${this.hasLoadingFeature ? t`<span
              part="feature-placeholder"
              data-testid=${i(this.testId("featurePlaceholder"))}
              role="status"
              aria-live="polite"
              >Loading…</span
            >` : r}
      ${this.reason && (this.isDisabled || this.isReadonly) ? t`<span class="sr-only"> (${this.reason})</span>` : r}
      ${this.error ? t`<span class="sr-only"> (${this.error})</span>` : r}
      ${m !== void 0 && u !== void 0 ? t`<span
                part="count"
                data-testid=${i(this.testId("count"))}
                ?data-summarised=${h}
                title=${this.t("items", { count: u })}
                >${m}</span
              >${h && g ? t`<span class="sr-only">
                      (${g} total)</span
                    >` : r}` : r}
    `;
	}
	renderPending() {
		let e = this.label || this.resolvedValue;
		return t`<span
      part="base"
      role="status"
      aria-live="polite"
      data-pending
      @keydown=${this.handleKeydown}
    >
      <span part="undo-text">${e} ${this.removedLabel}</span>
      <button
        part="undo"
        type="button"
        aria-label=${`${this.undoLabel} ${e}`.trim()}
        @click=${() => this.undoRemoval()}
      >
        ${this.undoLabel}
      </button>
    </span>`;
	}
	render() {
		if (this.pendingRemoval) return this.renderPending();
		let e = this.safeHref, n = this.renderContents(), a = this.isInvalid, o = this.textOfIds(this.ariaLabelledbyIds) || this.ariaLabelText?.trim() || void 0, s = `war-chip-${this.uid}-description`, c = `war-chip-${this.uid}-tooltip`, l = `war-chip-${this.uid}-text`, u = this.accessibleDescription, d = this.textAlternative !== "hidden", f = this.hasTooltip, p = [
			d ? l : "",
			u ? s : "",
			f ? c : ""
		].filter(Boolean).join(" ") || void 0, m;
		if (e !== void 0) {
			let a = this.isExternal;
			m = t`<a
        part="control"
        data-testid=${i(this.testId("control"))}
        aria-label=${i(o)}
        aria-describedby=${i(p)}
        aria-busy=${i(this.loading ? "true" : void 0)}
        href=${i(this.isDisabled ? void 0 : e)}
        target=${i(this.target)}
        rel=${i(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        role=${i(this.isDisabled ? "link" : void 0)}
        tabindex=${i(this.isDisabled || !this.rovingTabStop ? -1 : void 0)}
        aria-disabled=${i(this.isDisabled ? "true" : void 0)}
        data-external=${i(a ? "" : void 0)}
        >${n}${a ? t`<span class="sr-only">
                (${this.externalLabel ?? this.t("externalLink")})</span
              >` : r}</a
      >`;
		} else if (this.interactive) {
			let e = this.variant === "choice";
			m = t`<button
        part="control"
        data-testid=${i(this.testId("control"))}
        type="button"
        role=${i(e ? "radio" : void 0)}
        aria-label=${i(o)}
        aria-describedby=${i(p)}
        aria-busy=${i(this.loading ? "true" : void 0)}
        tabindex=${i(this.rovingTabStop ? void 0 : -1)}
        ?disabled=${this.isDisabled}
        aria-pressed=${i(this.isSelectable && !e ? String(this.selected) : void 0)}
        aria-checked=${i(e ? String(this.selected) : void 0)}
        aria-invalid=${i(a ? "true" : void 0)}
      >
        ${n}
      </button>`;
		} else {
			let e = !!(o || p);
			m = t`<span
        part="control"
        data-testid=${i(this.testId("control"))}
        role=${i(e ? "group" : void 0)}
        tabindex=${i(f && !this.isDisabled ? 0 : void 0)}
        aria-label=${i(o)}
        aria-describedby=${i(p)}
        aria-busy=${i(this.loading ? "true" : void 0)}
        aria-invalid=${i(a ? "true" : void 0)}
        >${n}</span
      >`;
		}
		let h = this.resolvedColor, g = h ? `--war-chip-custom-fill: ${h.value}` : void 0, _ = !this.lazyParts || this.partsReady;
		return t`<span
        part="base"
        data-testid=${i(this.testId("base"))}
        style=${i(g)}
        ?data-custom-color=${!!h}
        data-custom-tone=${i(h?.foregroundTone)}
        ?data-low-contrast=${!!h?.lowContrast}
        @mouseenter=${this.handlePointerEnter}
        @mouseleave=${this.handlePointerLeave}
        @pointerdown=${this.handlePointerDown}
        @focusin=${this.handleFocusIn}
        @focusout=${this.handleFocusOut}
        dir=${this.resolvedDirection}
        lang=${i(this.ownLocale)}
        title=${i(this.reason && (this.isDisabled || this.isReadonly) ? this.reason : this.error || void 0)}
        ?data-disabled=${this.isDisabled}
        ?data-readonly=${this.isReadonly}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
      >
        ${m}
        ${this.errorInfo ? t`<span class="sr-only" role="alert"
                  >${this.errorInfo.message}</span
                ><button
                  part="retry"
                  data-testid=${i(this.testId("retry"))}
                  type="button"
                  aria-label="Retry"
                  @click=${(e) => {
			e.stopPropagation(), this.retry();
		}}
                >
                  Retry
                </button>` : r}
        ${this.canRemove && !this.isReadonly ? t`<button
                part="remove"
                data-testid=${i(this.testId("remove"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${i(this.rovingTabStop ? void 0 : -1)}
                aria-label=${`${this.removeLabel ?? this.t("remove")} ${this.label}`.trim()}
                @click=${this.handleRemove}
              >
                <span aria-hidden="true">✕</span>
              </button>` : r}
        ${this.pinnable && !this.isReadonly ? t`<button
                part="pin"
                data-testid=${i(this.testId("pin"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${i(this.rovingTabStop ? void 0 : -1)}
                aria-pressed=${String(this.pinned)}
                aria-label=${`${this.pinned ? this.unpinLabel : this.pinLabel} ${this.label}`.trim()}
                @click=${this.handlePin}
              >
                <span aria-hidden="true">${this.pinned ? "★" : "☆"}</span>
              </button>` : r}
        ${this.menu && this.hasMenuContent && !this.isReadonly ? t`<button
                part="menu-button"
                data-testid=${i(this.testId("menuButton"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${i(this.rovingTabStop ? void 0 : -1)}
                aria-haspopup="menu"
                aria-expanded=${this.menuOpen ? "true" : "false"}
                aria-label=${`${this.menuLabel} ${this.label}`.trim()}
                @click=${this.handleMenuButtonClick}
                @keydown=${this.handleMenuButtonKeydown}
              >
                <span aria-hidden="true">⋯</span>
              </button>` : r}
        ${_ ? t`<div
                part="menu"
                data-testid=${i(this.testId("menu"))}
                role="menu"
                aria-label=${`${this.menuLabel} ${this.label}`.trim()}
                ?hidden=${!(this.menu && this.menuOpen)}
              >
                <slot
                  name="menu"
                  @slotchange=${() => {
			this.hasMenuContent = this.hasSlottedMenu();
		}}
                ></slot>
              </div>` : r}
        ${_ ? f ? t`<span
                  part="tooltip"
                  data-testid=${i(this.testId("tooltip"))}
                  id=${c}
                  role="tooltip"
                  ?hidden=${!this.tooltipOpen}
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
			this.hasSlottedTooltipContent = this.hasSlottedTooltip(), this.syncTooltip();
		}}
                    >${this.tooltip ?? ""}</slot
                  ></span
                >` : t`<span hidden
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
			this.hasSlottedTooltipContent = this.hasSlottedTooltip();
		}}
                  ></slot
                ></span>` : r}
      </span>
      ${u ? t`<span class="sr-only" id=${s}>${u}</span>` : r}
      ${d ? t`<span
              part="text-alternative"
              id=${l}
              class=${this.textAlternative === "assistive" ? "sr-only" : ""}
              >${this.describe()}</span
            >` : r}`;
	}
};
u("chip", dt);
// packages/components/dist/components/avatar/avatar-locale.js
function ft(e, t = "en", n = {}, r) {
	let i = typeof e == "number" ? e : Number(e);
	if (!Number.isFinite(i)) return "";
	try {
		return new Intl.NumberFormat(t, {
			...n,
			numberingSystem: r ?? n.numberingSystem
		}).format(i);
	} catch {
		return new Intl.NumberFormat("en", n).format(i);
	}
}
function pt(e, t = "en", n = {}) {
	let r = e instanceof Date ? e : new Date(e);
	if (!Number.isFinite(r.getTime())) return "";
	try {
		return new Intl.DateTimeFormat(t, n).format(r);
	} catch {
		return new Intl.DateTimeFormat("en").format(r);
	}
}
function mt(e, t = "en") {
	let n;
	try {
		n = new Intl.Collator(t, { sensitivity: "base" });
	} catch {
		n = new Intl.Collator("en", { sensitivity: "base" });
	}
	return [...e].sort(n.compare);
}
function ht(e, t = 24, n = "en") {
	let r = Math.max(1, Math.floor(t)), i;
	try {
		i = [...new Intl.Segmenter(n, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		i = Array.from(e);
	}
	return i.length <= r ? e : `${i.slice(0, Math.max(0, r - 1)).join("")}…`;
}
function W(e) {
	return `［${e.replace(/[aeiou]/gi, (e) => `${e}${e.toLowerCase()}`)}］`;
}
function gt(e) {
	for (let t of e) {
		if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u.test(t) && /\p{L}/u.test(t)) return "rtl";
		if (/\p{L}/u.test(t)) return "ltr";
	}
}
// packages/components/dist/components/avatar/avatar-helpers.js
function _t(e) {
	let t = Intl.Segmenter;
	return t ? [...new t(void 0, { granularity: "grapheme" }).segment(e)].map((e) => e.segment) : Array.from(e);
}
var vt = /^[\p{L}\p{N}]/u;
function yt(e) {
	for (let t of _t(e)) if (vt.test(t)) return t;
	return "";
}
function G(e, t = 2) {
	return typeof e == "string" ? bt(e.split(/[\s\u200b]+/u), t, !1) : "";
}
function bt(e, t, n) {
	let r = m(Math.trunc(Number(t)), 1, 2, 2), i = e.map(yt).filter(Boolean);
	if (!i.length) return "";
	let a = r === 1 || i.length === 1 ? [i[0]] : [i[0], i[i.length - 1]];
	return n && a.length === 2 && r === 2 && (a = a.reverse()), a.join("").toLocaleUpperCase();
}
var xt = Object.freeze([
	"van",
	"von",
	"der",
	"den",
	"de",
	"del",
	"della",
	"di",
	"da",
	"du",
	"dos",
	"das",
	"la",
	"le",
	"bin",
	"ibn",
	"al",
	"el",
	"af",
	"zu",
	"ter",
	"ten"
]), St = Object.freeze([
	"dr",
	"prof",
	"mr",
	"mrs",
	"ms",
	"mx",
	"sir",
	"dame",
	"herr",
	"frau",
	"sr",
	"sra",
	"drs"
]), Ct = Object.freeze([
	"zh",
	"ja",
	"ko",
	"vi",
	"hu"
]);
function wt(e, t) {
	return Array.isArray(e) ? new Set(e.filter((e) => typeof e == "string").map((e) => e.trim().replace(/\.$/u, "").toLocaleLowerCase()).filter(Boolean)) : new Set(t);
}
function Tt(e) {
	if (typeof e == "string" && e.trim()) try {
		let [t] = Intl.getCanonicalLocales(e.trim());
		return t?.split("-")[0]?.toLowerCase();
	} catch {
		return;
	}
}
function Et(e) {
	let t = Tt(e);
	return t !== void 0 && Ct.includes(t);
}
function Dt(e, t = void 0, n = void 0) {
	if (typeof e != "string") return "";
	let r = typeof t == "object" && t ? t : {}, i = wt(r.prefixes, St), a = wt(r.particles, xt), o = (e) => e.replace(/\.$/u, "").toLocaleLowerCase(), s = e.split(/[\s\u200b]+/u).filter(Boolean);
	for (; s.length > 1 && i.has(o(s[0]));) s.shift();
	r.splitHyphens === !0 && (s = s.flatMap((e) => e.split(/[-\u2010\u2011]+/u)).filter(Boolean));
	let c = s.length - 1;
	return s = s.filter((e, t) => t === 0 || t === c || !a.has(o(e))), bt(s, r.max ?? 2, Et(n));
}
function Ot(e) {
	return typeof e == "string" ? _t(e.trim()).slice(0, 2).join("") : "";
}
var kt = Object.freeze([
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
	"info"
]), At = /^[a-z][a-z0-9-]*$/;
function jt(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n += 1) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function Mt(e, t = kt) {
	if (typeof e != "string") return;
	let n = e.trim().replace(/\s+/gu, " ").normalize("NFC").toLowerCase();
	if (!n) return;
	let r = Array.isArray(t) ? t.filter((e) => typeof e == "string" && At.test(e)) : [], i = r.length ? r : kt, a = i[jt(n) % i.length];
	return {
		background: `var(--war-color-${a})`,
		foreground: `var(--war-color-on-${a})`
	};
}
function Nt(e) {
	if (typeof e != "string") return;
	let t = e.trim().split(/[\s,]+/u);
	if (t.length < 1 || t.length > 2 || t[0] === "") return;
	let n = [];
	for (let e of t) {
		let t = /^(-?\d+(?:\.\d+)?)%?$/.exec(e);
		if (!t) return;
		n.push(m(Number(t[1]), 0, 100));
	}
	return `${n[0]}% ${n[1] ?? 50}%`;
}
var Pt = [
	"http:",
	"https:",
	"blob:"
];
function K(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t) return !1;
	if (/^data:/i.test(t)) return /^data:image\//i.test(t);
	try {
		let e = new URL(t, "https://war.invalid/");
		return Pt.includes(e.protocol);
	} catch {
		return !1;
	}
}
function Ft(e) {
	let t = [];
	for (let n of e.matchAll(/\s*([^\s,]+)(?:\s+[^\s,]+)?\s*(?:,|$)/gu)) t.push(n[1]);
	return t;
}
function It(e) {
	if (typeof e != "string" || !e.trim()) return !1;
	let t = Ft(e);
	return t.length > 0 && t.every(K);
}
var Lt = 6e4, q = /* @__PURE__ */ new Map();
function Rt(e, t = Date.now()) {
	q.set(e, t + Lt);
}
function zt(e, t = Date.now()) {
	let n = q.get(e);
	return n === void 0 ? !1 : n <= t ? (q.delete(e), !1) : !0;
}
function Bt(e) {
	q.delete(e);
}
var Vt = 3e5, J = /* @__PURE__ */ new WeakMap();
function Ht(e, t, n = {}) {
	let r = n.now ?? Date.now(), i = n.ttl ?? 3e5, a = J.get(e);
	a || (a = /* @__PURE__ */ new Map(), J.set(e, a));
	let o = a.get(t);
	if (o && o.expires > r) return o.value;
	let s = Promise.resolve().then(() => e(t)).then((e) => typeof e == "string" && e.trim() ? e : null), c = {
		expires: r + i,
		value: s
	};
	return a.set(t, c), s.catch(() => {
		a.get(t) === c && a.delete(t);
	}), s;
}
function Ut(e, t) {
	J.get(e)?.delete(t);
}
var Wt = 100;
function Gt(e, t) {
	if (typeof e != "object" || !e) return;
	let { src: n, columns: r, rows: i } = e;
	if (typeof n != "string" || !n.trim() || !Number.isInteger(r) || !Number.isInteger(i) || r < 1 || i < 1 || r > Wt || i > Wt) return;
	let a = r * i, o = typeof t == "number" ? t : NaN;
	if (!(!Number.isInteger(o) || o < 0 || o >= a)) return {
		src: n.trim(),
		columns: r,
		rows: i,
		column: o % r,
		row: Math.floor(o / r)
	};
}
var Kt = [
	"person",
	"bot",
	"system"
];
function Y(e) {
	return g(e, Kt, "person");
}
function qt(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { name: e, src: r } = n, i = typeof e == "string" ? e.trim() : "", a = K(r) ? r.trim() : void 0;
		(i || a) && t.push({
			src: a,
			text: G(i, 1),
			overflow: !1,
			name: i
		});
	}
	if (t.length <= 4) return t;
	let n = t.slice(0, 3);
	return n.push({
		text: `+${t.length - n.length}`,
		overflow: !0,
		name: ""
	}), n;
}
var Jt = [
	"no-referrer",
	"no-referrer-when-downgrade",
	"origin",
	"origin-when-cross-origin",
	"same-origin",
	"strict-origin",
	"strict-origin-when-cross-origin",
	"unsafe-url"
], Yt = ["anonymous", "use-credentials"], Xt = "strict-origin-when-cross-origin";
function Zt(e) {
	return g(e, Jt, Xt);
}
function Qt(e) {
	return g(e, Yt, void 0);
}
// packages/components/dist/components/avatar/avatar-theme.js
var $t = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], X = [
	"compact",
	"comfortable",
	"spacious"
], en = [
	"accessible",
	"sequential",
	"diverging",
	"warm",
	"cool"
], tn = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"error",
	"empty"
], nn = [
	"frame",
	"avatar",
	"base",
	"image",
	"placeholder",
	"initials",
	"icon",
	"check",
	"ring",
	"status",
	"badge",
	"overlay",
	"mark",
	"team",
	"tile",
	"text",
	"label",
	"subtitle",
	"tooltip",
	"description"
], rn = {
	accessible: [
		"primary",
		"success",
		"warning",
		"danger",
		"info",
		"secondary"
	],
	sequential: [
		"primary",
		"primary",
		"info",
		"secondary"
	],
	diverging: [
		"danger",
		"warning",
		"success",
		"info"
	],
	warm: [
		"danger",
		"warning",
		"secondary"
	],
	cool: [
		"primary",
		"info",
		"success"
	]
};
function an(e, t) {
	return t?.length ? t : rn[e] ?? rn.accessible;
}
var on = {
	"--war-avatar-size": "var(--war-control-block-size)",
	"--war-avatar-radius": "var(--war-radius-full)",
	"--war-avatar-background": "var(--war-color-border-subtle)",
	"--war-avatar-foreground": "var(--war-color-on-surface)",
	"--war-avatar-fill": "var(--war-avatar-background)",
	"--war-avatar-text": "var(--war-avatar-foreground)",
	"--war-avatar-stroke": "var(--war-color-border)",
	"--war-avatar-font-size": "1em",
	"--war-avatar-gap": "var(--war-space-sm)",
	"--war-avatar-pad": "var(--war-space-sm)",
	"--war-avatar-elevation-shadow": "var(--war-shadow-sm)",
	"--war-avatar-ring-width": "calc(var(--war-border-width) * 2)"
};
function sn(e) {
	let t = /^\s*rgb\(\s*(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})\s*\)\s*$/i.exec(e);
	if (!t) return;
	let n = t.slice(1).map(Number);
	if (!n.some((e) => e < 0 || e > 255)) return n;
}
function cn(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * (t ?? 0) + .7152 * (n ?? 0) + .0722 * (r ?? 0);
}
function Z(e, t) {
	let [n, r] = [cn(e), cn(t)].sort((e, t) => t - e);
	return Math.round(((n ?? 0) + .05) / ((r ?? 0) + .05) * 100) / 100;
}
function ln(e) {
	return [
		"rgb",
		"(",
		e.join(" "),
		")"
	].join("");
}
var Q = (e, t) => {
	let n = e?.trim() ?? "";
	return n && n.length <= 120 && !/[;{}<>\\]|url\(|expression|@import|\/\*/i.test(n) ? n : t;
};
function un(e) {
	let t = Q(e?.color, "var(--war-color-primary)"), n = sn(t), r = [
		255,
		255,
		255
	], i = [
		0,
		0,
		0
	], a = n ? Z(i, n) >= Z(r, n) ? ln(i) : ln(r) : "var(--war-color-on-primary)", o = n ? Math.max(Z(i, n), Z(r, n)) : 0, s = [{
		pair: "brand foreground on brand background",
		ratio: o,
		required: 4.5,
		passes: o >= 4.5
	}], c = {
		"--war-avatar-background": t,
		"--war-avatar-foreground": a,
		"--war-avatar-radius": Q(e?.radius, "var(--war-radius-full)"),
		...e?.fontFamily ? { "--war-avatar-font-family": Q(e.fontFamily, "var(--war-font-family)") } : {}
	};
	return {
		tokens: c,
		contrast: s,
		failing: s.filter((e) => !e.passes).map((e) => e.pair),
		css: dn(c)
	};
}
function dn(e, t = "war-avatar") {
	let n = Object.entries(e).filter(([e]) => /^--war-avatar-[a-z0-9-]+$/.test(e)).map(([e, t]) => `  ${e}: ${Q(t, "initial")};`).join("\n");
	return `${Q(t, "war-avatar")} {\n${n}\n}`;
}
function fn(e) {
	let t = {
		...on,
		...e?.tokens ?? {}
	}, n = Object.entries(t).map(([e, t]) => `${e}: ${t}`);
	for (let t of e?.contrast ?? []) n.push(`/* ${t.pair}: ${t.ratio}:1 (minimum ${t.required}) ${t.passes ? "pass" : "check"} */`);
	return n.join("\n");
}
function pn(e, t, n = {}) {
	let r = dn(t, n.selector), i = e.nodeType === 9 ? e : e.ownerDocument, a = i.defaultView?.CSSStyleSheet;
	if (!n.nonce && a && "adoptedStyleSheets" in e) try {
		let t = new a();
		return t.replaceSync(r), e.adoptedStyleSheets = [...e.adoptedStyleSheets, t], () => {
			e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== t);
		};
	} catch {}
	let o = i.createElement("style");
	return n.nonce && (o.nonce = n.nonce), o.textContent = r, (e.nodeType === 9 ? i.head : e).append(o), () => o.remove();
}
function mn() {
	return on;
}
// packages/components/dist/components/avatar/war-avatar.js
S("avatar", "en", C);
var hn = [
	"skeleton",
	"blur",
	"none",
	"silhouette"
], gn = 1e4, _n = "Anonymous user", vn = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
], yn = [
	"circle",
	"rounded",
	"square"
], bn = ["solid", "gradient"], xn = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], Sn = [
	"upper",
	"lower",
	"none"
], Cn = ["cover", "contain"], wn = [
	"none",
	"xs",
	"sm",
	"md",
	"lg"
], Tn = 16, En = 256, Dn = 2, On = 99, kn = 999, An = 3, jn = 5e3, Mn = {
	online: {
		tone: "success",
		glyph: "●"
	},
	away: {
		tone: "warning",
		glyph: "◐"
	},
	busy: {
		tone: "danger",
		glyph: "⊘"
	},
	offline: {
		tone: "neutral",
		glyph: "○"
	}
}, Nn = Object.keys(Mn), Pn = {
	verified: {
		tone: "primary",
		glyph: "✓"
	},
	staff: {
		tone: "neutral",
		glyph: "★"
	},
	crown: {
		tone: "warning",
		glyph: "♛"
	}
}, Fn = Object.keys(Pn), In = 400, $ = {
	online: {
		text: "Online",
		glyph: "●"
	},
	away: {
		text: "Away",
		glyph: "◐"
	},
	busy: {
		text: "Busy",
		glyph: "■"
	},
	offline: {
		text: "Offline",
		glyph: "○"
	}
}, Ln = Object.keys($), Rn = [
	"sr-only",
	"visible",
	"hidden"
], zn = [
	"off",
	"brief",
	"verbose"
], Bn = [
	"auto",
	"reduce",
	"full"
], Vn = 150;
function Hn(e) {
	return e.display === "image" ? "the image" : e.display === "initials" ? `initials ${e.initials}` : "a placeholder";
}
function Un(e, t) {
	let n = [];
	return e.name !== t.name && n.push(t.name ? `Name changed to ${t.name}` : "Name removed"), e.display === t.display && e.initials === t.initials || e.display === t.display && t.display !== "initials" || n.push(`Now showing ${Hn(t)}`), e.status !== t.status && n.push(t.status === void 0 ? "Status removed" : e.status === void 0 ? `Status is now ${$[t.status].text}` : `Status changed from ${$[e.status].text} to ${$[t.status].text}`), e.selected !== t.selected && n.push(t.selected ? "Selected" : "No longer selected"), n;
}
function Wn(e) {
	if (!e.length) return "No changes.";
	let t = e.slice(0, 3).join(". "), n = e.length - 3;
	return n > 0 ? `${t}. And ${n} more change${n > 1 ? "s" : ""}.` : `${t}.`;
}
var Gn = { fromAttribute: (e) => e !== "false" }, Kn = 0;
function qn(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
var Jn = (e) => /[\p{L}\p{N}]/u.test(e);
function Yn(e) {
	let t = e.trim().split(/[\s\u200b]+/u).map((e) => Array.from(e).find(Jn)).filter((e) => e !== void 0);
	return t.length === 0 ? "" : t.length === 1 ? t[0] : `${t[0]}${t[t.length - 1]}`;
}
function Xn(e, t = "upper") {
	return typeof e == "string" ? t === "none" ? Yn(e) : qn(G(e), t) : "";
}
function Zn(e, t = On) {
	if (e == null || typeof e != "string" && typeof e != "number") return "";
	let n = String(e).trim();
	if (n === "") return "";
	if (/^-?\d+(?:\.\d+)?$/.test(n)) {
		let e = Math.floor(Number(n));
		return !Number.isFinite(e) || e <= 0 ? "" : e > t ? `${t}+` : String(e);
	}
	return Array.from(n).slice(0, An).join("");
}
function Qn(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return m(Number(n[1]), Tn, En);
}
var $n = class l extends p {
	static development = !1;
	static registerAs(e, t = customElements) {
		if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(e)) throw TypeError(`Invalid custom element name: ${e}`);
		let n = t.get(e);
		if (n) {
			if (!(n.prototype instanceof l)) throw new DOMException(`Custom element already defined: ${e}`, "NotSupportedError");
			return n;
		}
		class r extends l {}
		return t.define(e, r), r;
	}
	static resolverTtl = Vt;
	static createTheme(e) {
		return un(e);
	}
	static exportTokens(e) {
		return fn(e);
	}
	static applyTokens = pn;
	static tokenDefaults = mn();
	static keymap = [
		{
			key: "Enter",
			action: "activate",
			description: "Activate the avatar."
		},
		{
			key: "Space",
			action: "activate",
			description: "Activate the avatar."
		},
		{
			key: "Escape",
			action: "dismiss",
			description: "Dismiss the tooltip without moving focus."
		}
	];
	static keyboardAlternatives = [{
		pointer: "click",
		keys: ["Enter", "Space"],
		label: "Activate the avatar"
	}, {
		pointer: "hover",
		keys: ["Tab"],
		label: "Focus the avatar to show its details"
	}];
	static properties = {
		src: { reflect: !0 },
		alt: { reflect: !0 },
		name: { reflect: !0 },
		perf: {
			type: Boolean,
			reflect: !0
		},
		renderBudget: {
			type: Number,
			attribute: "render-budget",
			reflect: !0
		},
		testId: {
			attribute: "test-id",
			reflect: !0
		},
		testClock: { attribute: !1 },
		locale: { reflect: !0 },
		calendar: { reflect: !0 },
		timeZone: {
			attribute: "time-zone",
			reflect: !0
		},
		numberingSystem: {
			attribute: "numbering-system",
			reflect: !0
		},
		numberFormat: { attribute: !1 },
		messages: { attribute: !1 },
		pseudoLocale: {
			type: Boolean,
			attribute: "pseudo-locale",
			reflect: !0
		},
		writingMode: {
			attribute: "writing-mode",
			reflect: !0
		},
		lastSeen: {
			attribute: "last-seen",
			reflect: !0
		},
		copyValue: {
			attribute: "copy-value",
			reflect: !0
		},
		value: { reflect: !0 },
		initials: { reflect: !0 },
		fallbackIcon: {
			attribute: "fallback-icon",
			reflect: !0
		},
		placeholder: { reflect: !0 },
		placeholderDelay: {
			type: Number,
			attribute: "placeholder-delay"
		},
		srcset: { reflect: !0 },
		sizes: { reflect: !0 },
		lazy: {
			type: Boolean,
			reflect: !0
		},
		colorFromName: {
			type: Boolean,
			attribute: "color-from-name",
			reflect: !0
		},
		palette: { attribute: !1 },
		theme: { reflect: !0 },
		density: { reflect: !0 },
		colorScale: {
			attribute: "color-scale",
			reflect: !0
		},
		fontScale: {
			attribute: "font-scale",
			reflect: !0
		},
		resolver: { attribute: !1 },
		identity: { reflect: !0 },
		focalPoint: {
			attribute: "focal-point",
			reflect: !0
		},
		crossOrigin: {
			attribute: "cross-origin",
			reflect: !0
		},
		referrerPolicy: {
			attribute: "referrer-policy",
			reflect: !0
		},
		label: { reflect: !0 },
		subtitle: { reflect: !0 },
		anonymous: {
			type: Boolean,
			reflect: !0
		},
		anonymousLabel: {
			attribute: "anonymous-label",
			reflect: !0
		},
		kind: { reflect: !0 },
		kindLabel: {
			attribute: "kind-label",
			reflect: !0
		},
		initialsLocale: {
			attribute: "initials-locale",
			reflect: !0
		},
		index: {
			type: Number,
			reflect: !0
		},
		nameRules: { attribute: !1 },
		members: { attribute: !1 },
		sprite: { attribute: !1 },
		size: { reflect: !0 },
		shape: { reflect: !0 },
		href: { reflect: !0 },
		target: { reflect: !0 },
		interactive: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		selectable: {
			type: Boolean,
			reflect: !0
		},
		selected: {
			type: Boolean,
			reflect: !0
		},
		tooltip: {
			type: Boolean,
			reflect: !0
		},
		tooltipText: {
			attribute: "tooltip-text",
			reflect: !0
		},
		accessibleLabel: {
			attribute: "accessible-label",
			reflect: !0
		},
		description: { reflect: !0 },
		textAlternative: {
			attribute: "text-alternative",
			reflect: !0
		},
		decorative: {
			type: Boolean,
			reflect: !0
		},
		showOnFocus: {
			attribute: "show-on-focus",
			converter: Gn
		},
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		motion: { reflect: !0 },
		touchTargets: {
			attribute: "touch-targets",
			converter: Gn
		},
		bordered: {
			type: Boolean,
			reflect: !0
		},
		ringColor: {
			attribute: "ring-color",
			reflect: !0
		},
		ring: { reflect: !0 },
		seen: {
			type: Boolean,
			reflect: !0
		},
		status: { reflect: !0 },
		statusPosition: {
			attribute: "status-position",
			reflect: !0
		},
		badge: { reflect: !0 },
		badgeMax: {
			type: Number,
			attribute: "badge-max",
			reflect: !0
		},
		initialsCase: {
			attribute: "initials-case",
			reflect: !0
		},
		elevation: {
			type: Number,
			reflect: !0
		},
		overlay: { reflect: !0 },
		mark: { reflect: !0 },
		fit: { reflect: !0 },
		padding: { reflect: !0 },
		tooltipDelay: {
			type: Number,
			attribute: "tooltip-delay",
			reflect: !0
		},
		phase: { state: !0 },
		failedTiles: { state: !0 },
		resolvedSrc: { state: !0 },
		attempt: { state: !0 },
		placeholderShown: { state: !0 },
		tipOpen: { state: !0 },
		slottedMark: { state: !0 },
		slottedOverlay: { state: !0 },
		slottedTooltip: { state: !0 },
		slottedEmpty: { state: !0 }
	};
	static styles = [p.styles, e`
      :host {
        display: inline-block;
        position: relative;
        vertical-align: middle;
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
        flex: none;
        --war-avatar-fill: var(--war-color-border-subtle);
        --war-avatar-text: var(--war-color-on-surface);
        --war-avatar-stroke: var(--war-color-border);
        --war-avatar-gap: var(--war-space-sm);
        --war-avatar-pad: var(--war-space-sm);
        --war-avatar-font-family: var(--war-font-family);
        --war-avatar-font-size: 1em;
        --war-avatar-font-weight: var(--war-font-weight-medium, 500);
        --war-avatar-numeric: tabular-nums;
        color-scheme: light dark;
      }
      :host([theme='light']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='dark']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='dark']):not([theme='light']):not([theme='high-contrast']) {
        color-scheme: dark;
        --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
        --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
      }
      :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
        color-scheme: light;
        --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
        --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
      }
      :host([theme='high-contrast']),
      :host([data-war-theme='high-contrast']) {
        --war-avatar-ring-width: calc(var(--war-border-width) * 3);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
        --war-avatar-stroke: var(--war-color-on-surface);
      }
      :host([density='compact']),
      :host([data-density='compact']) {
        --war-avatar-gap: var(--war-space-xs);
        --war-avatar-pad: var(--war-space-xs);
      }
      :host([density='spacious']),
      :host([data-density='spacious']) {
        --war-avatar-gap: var(--war-space-md);
        --war-avatar-pad: var(--war-space-md);
      }
      :host([font-scale='sm']) { --war-avatar-font-size: 0.875em; }
      :host([font-scale='lg']) { --war-avatar-font-size: 1.25em; }
      :host([data-state~='selected']) [part='base'] {
        outline: var(--war-avatar-ring-width, var(--war-border-width)) solid var(--war-color-focus-ring);
        outline-offset: 1px;
      }
      :host([data-state~='disabled']) { opacity: 0.62; }
      :host([theme='high-contrast']) [part='base'],
      :host([data-war-theme='high-contrast']) [part='base'] {
        border: var(--war-avatar-ring-width) solid var(--war-avatar-stroke);
      }
      @media (prefers-color-scheme: dark) {
        :host(:not([theme='light']):not([theme='high-contrast'])) {
          --war-avatar-background: var(--war-avatar-background-dark, var(--war-color-surface));
          --war-avatar-foreground: var(--war-avatar-foreground-dark, var(--war-color-on-surface));
        }
        :host-context([data-war-theme='light']):not([theme='dark']):not([theme='high-contrast']) {
          color-scheme: light;
          --war-avatar-background: var(--war-avatar-background-light, var(--war-color-border-subtle));
          --war-avatar-foreground: var(--war-avatar-foreground-light, var(--war-color-on-surface));
        }
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='xs']) {
        --war-avatar-size: 1.5rem;
      }
      :host([size='sm']) {
        --war-avatar-size: 2rem;
      }
      :host([size='lg']) {
        --war-avatar-size: 3.5rem;
      }
      :host([size='xl']) {
        --war-avatar-size: 4.5rem;
      }
      :host([shape='rounded']) {
        --war-avatar-radius: var(--war-radius-md);
      }
      :host([shape='square']) {
        --war-avatar-radius: 0;
      }
      ${_("avatar")}
      :host(:hover),
      :host(:focus-within) {
        z-index: 1;
      }
      :host([data-row]) {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        inline-size: auto;
        block-size: auto;
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      :host([interactive]) {
        cursor: pointer;
      }
      .frame {
        position: relative;
        display: block;
        flex: none;
        inline-size: 100%;
        block-size: 100%;
      }
      [part='copy'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        z-index: 3;
        inline-size: 40%;
        block-size: 40%;
        min-inline-size: 1.25rem;
        min-block-size: 1.25rem;
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      :host([data-row]) .frame {
        inline-size: var(--war-avatar-size, var(--war-control-block-size));
        block-size: var(--war-avatar-size, var(--war-control-block-size));
      }
      :host([kind='bot']) [part='base'] {
        border-radius: var(--war-avatar-radius, var(--war-radius-md));
      }
      [part='base'][data-sprite] {
        direction: ltr;
      }
      [part='mark'] {
        position: absolute;
        inset-inline-end: 0;
        inset-block-end: 0;
        display: grid;
        place-items: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
      }
      [part='mark'] svg {
        inline-size: 75%;
        block-size: 75%;
        fill: currentColor;
      }
      [part='team'] {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: var(--war-border-width);
        inline-size: 100%;
        block-size: 100%;
      }
      [part='team'][data-count='1'] {
        grid-template-columns: 1fr;
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='2'] {
        grid-template-rows: 1fr;
      }
      [part='team'][data-count='3'] [part='tile']:first-child {
        grid-row: span 2;
      }
      [part='tile'] {
        position: relative;
        display: grid;
        place-items: center;
        min-inline-size: 0;
        min-block-size: 0;
        overflow: hidden;
        background: var(--war-color-surface-variant);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs);
      }
      [part='tile'] img {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='text'] {
        display: grid;
        min-inline-size: 0;
        gap: var(--war-avatar-gap, var(--war-space-xs));
      }
      [part='label'],
      [part='subtitle'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        unicode-bidi: plaintext;
      }
      :host([writing-mode^='vertical']) [part='text'] { line-height: 1.6; }
      [part='label'] {
        font-family: var(--war-avatar-font-family, var(--war-font-family));
        font-size: var(--war-avatar-font-size, 1em);
        font-weight: var(--war-avatar-font-weight, var(--war-font-weight-semibold));
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
      [part='subtitle'] {
        color: var(--war-color-on-surface-muted);
        font-size: calc(var(--war-avatar-font-size, 1em) * 0.875);
        font-variant-numeric: var(--war-avatar-numeric, tabular-nums);
      }
      [part='base'] {
        position: relative;
        display: grid;
        place-items: center;
        box-sizing: border-box;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
        border: var(--war-border-width) solid var(--war-avatar-stroke);
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        background: var(--war-avatar-background, var(--war-avatar-fill));
        color: var(--war-avatar-foreground, var(--war-avatar-text));
        font: inherit;
        font-size: var(
          --war-avatar-font-size,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.4)
        );
        font-weight: var(--war-font-weight-semibold);
        line-height: 1;
        text-decoration: none;
        user-select: none;
        transition:
          box-shadow 120ms ease,
          filter 120ms ease;
      }
      button[part='base'],
      a[part='base'] {
        cursor: pointer;
      }
      [part='base'][aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
      }
      @media (hover: hover) {
        button[part='base']:not([aria-disabled='true']):hover,
        a[part='base']:not([aria-disabled='true']):hover {
          filter: brightness(0.92);
        }
      }
      :host(:focus-within) [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([selected]) [part='base'] {
        box-shadow: 0 0 0 2px var(--war-color-primary);
      }
      [part='image'] {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity var(--war-duration-slow) ease-out;
      }
      [part='image'][data-loaded] {
        opacity: 1;
      }
      [part='initials'] {
        text-transform: uppercase;
        letter-spacing: 0.02em;
      }
      [part='initials'][data-case='lower'] {
        text-transform: lowercase;
      }
      [part='initials'][data-case='none'] {
        text-transform: none;
      }
      [part='icon'] {
        display: grid;
        place-items: center;
        inline-size: 60%;
        block-size: 60%;
      }
      [part='icon'] svg {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='placeholder'] {
        position: absolute;
        inset: 0;
        background: var(--war-avatar-fill);
        animation: war-avatar-pulse var(--war-duration-slow) ease-in-out
          infinite alternate;
      }
      [part='placeholder'][data-kind='blur'] {
        background: radial-gradient(
          circle at 30% 30%,
          var(--war-color-primary-container),
          var(--war-avatar-fill)
        );
        filter: blur(var(--war-space-xs));
        animation: none;
      }
      @keyframes war-avatar-pulse {
        from {
          opacity: 0.5;
        }
        to {
          opacity: 1;
        }
      }
      [part='check'] {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * 0.26
        );
        line-height: 1;
        pointer-events: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-start: 50%;
        transform: translateX(-50%);
        z-index: 2;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-sm);
        border-radius: var(--war-radius-md);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        text-align: center;
        pointer-events: none;
      }
      :host(:dir(rtl)) [part='tooltip'] {
        transform: translateX(50%);
      }
      .frame[data-touch-target]::after {
        content: '';
        position: absolute;
        inset: min(
          0px,
          calc((100% - var(--war-touch-target-size, 2.75rem)) / 2)
        );
      }
      [part='status'] {
        position: absolute;
        inset-block-start: 0;
        inset-inline-end: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: max(0.75rem, 35%);
        block-size: max(0.75rem, 35%);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
        font-size: max(
          0.5rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.2)
        );
        line-height: 1;
        pointer-events: none;
      }
      [part='status'][data-status='online'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
        animation: war-avatar-status-pulse 3s ease-in-out infinite;
      }
      [part='status'][data-status='away'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-status='busy'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      @keyframes war-avatar-status-pulse {
        0%,
        100% {
          opacity: 1;
      .frame {
        --war-avatar-gap: var(--war-space-2xs);
        --war-avatar-ring-w: var(
          --war-avatar-ring-width,
          calc(var(--war-border-width) * 2)
        );
        --war-avatar-dot: max(
          var(--war-indicator-size-xs),
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.28)
        );
        --war-avatar-corner: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * 0.02
        );
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        box-shadow: var(--war-avatar-elevation-shadow, none);
      }
      :host([shape='rounded']) .frame,
      :host([shape='square']) .frame {
        --war-avatar-corner: calc(
          var(--war-avatar-size, var(--war-control-block-size)) * -0.1
        );
      }
      .frame[data-elevation='1'] {
        --war-avatar-elevation-shadow: var(--war-elevation-sm);
      }
      .frame[data-elevation='2'] {
        --war-avatar-elevation-shadow: var(--war-elevation-md);
      }
      [part='ring'] {
        position: absolute;
        inset: calc((var(--war-avatar-gap) + var(--war-avatar-ring-w)) * -1);
        border-radius: calc(
          var(--war-avatar-radius, var(--war-radius-full)) +
            var(--war-avatar-gap) + var(--war-avatar-ring-w)
        );
        background: var(--war-avatar-ring-custom, var(--war-color-primary));
        pointer-events: none;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      [part='ring'][data-ring='gradient'] {
        background: linear-gradient(
          135deg,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success)
        );
      }
      [part='ring'][data-seen] {
        background: var(--war-color-border-subtle);
      }
      .frame[data-ring] [part='base'] {
        box-shadow: 0 0 0 var(--war-avatar-gap) var(--war-color-surface);
      }
      :host([selected]) .frame[data-ring] [part='base'] {
        box-shadow:
          0 0 0 var(--war-avatar-gap) var(--war-color-surface),
          0 0 0 calc(var(--war-avatar-gap) + 2px) var(--war-color-primary);
      }
      [part='base'][data-fit='contain'] {
        background: var(--war-avatar-background, var(--war-color-neutral-container));
      }
      [part='base'][data-padding='none'] {
        --war-avatar-pad: 0px;
      }
      [part='base'][data-padding='xs'] {
        --war-avatar-pad: var(--war-space-xs);
      }
      [part='base'][data-padding='sm'] {
        --war-avatar-pad: var(--war-space-sm);
      }
      [part='base'][data-padding='md'] {
        --war-avatar-pad: var(--war-space-md);
      }
      [part='base'][data-padding='lg'] {
        --war-avatar-pad: var(--war-space-lg);
      }
      [part='base'][data-padding] [part='image'] {
        inset: var(--war-avatar-pad);
        inline-size: calc(100% - 2 * var(--war-avatar-pad));
        block-size: calc(100% - 2 * var(--war-avatar-pad));
      }
      [part='base'][data-fit='contain'] [part='image'] {
        object-fit: contain;
      }
      .silhouette {
        inline-size: 100%;
        block-size: 100%;
        fill: currentColor;
      }
      [part='status'],
      [part='mark'][data-corner] {
        position: absolute;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-avatar-dot);
        block-size: var(--war-avatar-dot);
        box-sizing: border-box;
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        font-size: calc(var(--war-avatar-dot) * 0.7);
        line-height: 1;
        pointer-events: none;
        overflow: hidden;
      }
      [part='status'][data-tone='success'],
      [part='mark'][data-tone='success'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
      }
      [part='status'][data-tone='warning'],
      [part='mark'][data-tone='warning'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-tone='danger'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part='status'][data-tone='neutral'],
      [part='mark'][data-tone='neutral'] {
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
      }
      [part='mark'][data-tone='primary'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [data-corner^='top'] {
        inset-block-start: var(--war-avatar-corner);
        inset-block-end: auto;
      }
      [data-corner^='bottom'] {
        inset-block-end: var(--war-avatar-corner);
        inset-block-start: auto;
      }
      [data-corner$='start'] {
        inset-inline-start: var(--war-avatar-corner);
        inset-inline-end: auto;
      }
      [data-corner$='end'] {
        inset-inline-end: var(--war-avatar-corner);
        inset-inline-start: auto;
      }
      [part='badge'] {
        position: absolute;
        z-index: 3;
        inset-block-start: calc(var(--war-indicator-size-md) * -0.4);
        inset-inline-end: calc(var(--war-indicator-size-md) * -0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--war-indicator-size-md);
        min-block-size: var(--war-indicator-size-md);
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: var(--war-radius-full);
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-family: var(--war-font-family);
        font-size: var(--war-font-size-xs);
        font-weight: var(--war-font-weight-semibold);
        font-variant-numeric: tabular-nums;
        line-height: 1;
        white-space: nowrap;
        pointer-events: none;
      }
      [part='overlay'] {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--war-avatar-radius, var(--war-radius-full));
        overflow: hidden;
        background: color-mix(
          in srgb,
          var(--war-color-on-surface) 60%,
          transparent
        );
        color: var(--war-color-surface);
        font-size: max(
          0.625rem,
          calc(var(--war-avatar-size, var(--war-control-block-size)) * 0.4)
        );
        opacity: 0;
        pointer-events: none;
        transition: opacity var(--war-duration-fast) var(--war-easing-standard);
      }
      [part='overlay'][hidden] {
        display: none;
      }
      [part='overlay'] ::slotted(*) {
        pointer-events: auto;
      }
      :host(:hover) [part='overlay'],
      :host(:focus-within) [part='overlay'] {
        opacity: 1;
      }
      @media (hover: none) {
        [part='overlay'] {
          opacity: 1;
        }
      }
      @media print {
        .frame {
          box-shadow: none;
        }
        [part='overlay'] {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='overlay'] {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part='ring'] {
          background: CanvasText;
          forced-color-adjust: none;
        }
        [part='ring'][data-seen] {
          background: GrayText;
        }
        [part='status'],
        [part='mark'][data-corner],
        [part='badge'],
        [part='overlay'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='image'] {
          transition: none;
        }
        50% {
          opacity: 0.7;
        }
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after {
        transition: none !important;
        animation: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after {
          transition: none !important;
          animation: none !important;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: var(--war-border-width) solid CanvasText;
        }
        :host([selected]) [part='base'] {
          box-shadow: none;
          outline: 2px solid Highlight;
        }
        [part='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
        [part='check'],
        [part='status'],
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
          border: 1px solid CanvasText;
        }
      }
      @media (forced-colors: active) {
        :host([theme='high-contrast']) [part='base'],
        :host([data-war-theme='high-contrast']) [part='base'] {
          border: 2px solid CanvasText;
        }
      }
      @media print {
        [part='tooltip'] {
          display: none;
        }
      }
    `];
	customSized = !1;
	tiles = [];
	activeSprite;
	lastStatus = "idle";
	token = 0;
	timer;
	pending = [];
	lastFallback;
	warned = !1;
	timerDirty = !1;
	handledClicks = /* @__PURE__ */ new WeakSet();
	internals;
	themeApplied = !1;
	densityApplied = !1;
	tipId = `war-avatar-tip-${++Kn}`;
	descId = `war-avatar-desc-${Kn}`;
	keysId = `war-avatar-keys-${Kn}`;
	tipTimer;
	live = new d(this, { debounce: 0 });
	avatarMessages = new b();
	i18n = new f(this, this.avatarMessages);
	lastLocale = "";
	announced;
	described;
	groupTimer;
	hovered = !1;
	focused = !1;
	renderCount = 0;
	renderStartedAt = 0;
	constructor() {
		super(), this.perf = !1, this.renderBudget = 16.7, this.placeholder = "skeleton", this.placeholderDelay = 100, this.lazy = !1, this.colorFromName = !1, this.theme = "auto", this.colorScale = "accessible", this.fontScale = "md", this.size = "md", this.shape = "circle", this.interactive = !1, this.disabled = !1, this.selectable = !1, this.selected = !1, this.tooltip = !1, this.tooltipDelay = In, this.phase = "idle", this.attempt = 0, this.placeholderShown = !1, this.anonymous = !1, this.failedTiles = /* @__PURE__ */ new Set(), this.tipOpen = !1, this.textAlternative = "sr-only", this.decorative = !1, this.showOnFocus = !0, this.announceLevel = "brief", this.motion = "auto", this.touchTargets = !0, this.bordered = !1, this.seen = !1, this.statusPosition = "bottom-end", this.badgeMax = On, this.initialsCase = "upper", this.elevation = 0, this.fit = "cover", this.slottedMark = !1, this.slottedOverlay = !1, this.slottedTooltip = !1, this.slottedEmpty = !1, this.addEventListener("click", this.handleClick);
		try {
			this.internals = this.attachInternals();
		} catch {
			this.internals = void 0;
		}
	}
	setLocale(e) {
		this.locale = x(e), this.lang = this.locale, this.requestUpdate();
	}
	setMessages(e, t = this.locale || this.i18n.locale) {
		let n = this.avatarMessages.register(t, e);
		return this.messages = e, this.requestUpdate(), n;
	}
	formatMessage(e, t = {}) {
		let n = this.avatarMessages.format(e, this.locale || this.i18n.locale, t);
		return this.pseudoLocale ? W(n) : n;
	}
	formatNumber(e, t = {}) {
		return ft(e, this.locale || this.i18n.locale, {
			...this.numberFormat,
			...t
		}, this.numberingSystem);
	}
	formatDate(e, t = {}) {
		return pt(e, this.locale || this.i18n.locale, {
			calendar: this.calendar,
			timeZone: this.timeZone,
			...t
		});
	}
	sortLabels(e) {
		return mt(e, this.locale || this.i18n.locale);
	}
	abbreviateLabel(e, t = 24) {
		return ht(e, t, this.locale || this.i18n.locale);
	}
	get resolvedTextDirection() {
		return gt(`${this.label ?? ""} ${this.subtitle ?? ""}`) ?? this.i18n.direction;
	}
	get state() {
		return this.phase;
	}
	get states() {
		let e = !this.src?.trim() && !this.srcset?.trim() && !this.cleanName && !this.initials?.trim() && !this.members?.length, t = {
			hovered: this.hovered,
			focused: this.focused,
			selected: this.selected,
			disabled: this.disabled,
			loading: this.phase === "loading",
			error: this.phase === "error",
			empty: e
		};
		return tn.filter((e) => t[e]);
	}
	get resolvedTheme() {
		if (this.theme !== "auto") return this.theme;
		let e = this.parentNode;
		for (; e;) {
			let t = (e instanceof Element ? e : void 0)?.getAttribute("data-war-theme");
			if (t === "light" || t === "dark" || t === "high-contrast") return t;
			e = e.parentNode ?? (e instanceof ShadowRoot ? e.host : null);
		}
		return this.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	}
	get loading() {
		return this.phase === "loading";
	}
	get resolvedValue() {
		return this.value || this.cleanName;
	}
	get cleanName() {
		return typeof this.name == "string" ? this.name.trim() : "";
	}
	get safeHref() {
		return U(this.href, this.ownerDocument);
	}
	get interaction() {
		return this.selectable ? "button" : this.safeHref ? "link" : this.interactive ? "button" : "static";
	}
	get reducedMotion() {
		return this.motion === "reduce" ? !0 : this.motion === "full" ? !1 : this.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
	}
	get computedName() {
		return this.accessibleName;
	}
	get display() {
		if (this.tiles.length && !this.anonymous) return "image";
		let e = this.fallbackKind();
		return e === "initials" ? "initials" : e === "icon" ? "placeholder" : "image";
	}
	get keymapHelp() {
		return l.keymap.map(({ key: e, description: t }) => `${e}: ${t}`).join(" ");
	}
	get keyboardAlternatives() {
		return l.keyboardAlternatives;
	}
	describe() {
		let e = this.snapshot(), t = [e.display === "image" ? "Showing the image." : e.display === "initials" ? `Showing initials ${e.initials}.` : "No image or initials."];
		e.status && t.push(`Status: ${$[e.status].text}.`), e.selected && t.push("Selected.");
		let n = this.description?.trim();
		return n && t.push(n), t.join(" ");
	}
	get changeSummary() {
		return Wn(this.described ? Un(this.described, this.snapshot()) : []);
	}
	describeChanges() {
		let e = this.changeSummary;
		return this.described = this.snapshot(), this.announceLevel !== "off" && this.live.announce(e), e;
	}
	announce(e) {
		this.announceLevel !== "off" && e && this.live.announce(e);
	}
	focus(e) {
		let t = this.renderRoot?.querySelector("[part=base]");
		t && (t.matches("a[href], button") || t.hasAttribute("tabindex") && t.tabIndex >= 0) && t.focus(e);
	}
	async copyIdentity() {
		let e = (this.copyValue ?? this.resolvedValue).trim(), t = !1;
		try {
			let n = this.ownerDocument.defaultView?.navigator.clipboard;
			if (!e || !n?.writeText) throw Error("Clipboard unavailable");
			await n.writeText(e), t = !0;
		} catch {
			t = !1;
		}
		return this.emit("copy", {
			value: e,
			copied: t
		}), this.announce(this.i18n.message(t ? "avatarIdentityCopied" : "avatarIdentityCopyFailed")), t;
	}
	async toImage(e = 96) {
		let t = m(Number(e), 16, 1024, 96), { renderImage: n } = await import("./warui-to-image.mjs");
		return n(this, t);
	}
	snapshot() {
		return {
			name: this.baseName,
			display: this.display,
			initials: this.initialsText(),
			status: this.status,
			selected: this.selected
		};
	}
	handleCopyButtonClick = (e) => {
		e.stopPropagation(), this.copyIdentity();
	};
	get tipText() {
		let e = this.tooltipText?.trim() || (this.tooltip ? this.cleanName : ""), t = this.formatLastSeen();
		return [e, t && this.i18n.message("avatarLastSeen", { time: t })].filter(Boolean).join(" · ");
	}
	formatLastSeen(e = Date.now()) {
		let t = Date.parse(this.lastSeen ?? "");
		if (!Number.isFinite(t)) return "";
		let n = (t - e) / 1e3, r = [
			[31536e3, "year"],
			[2592e3, "month"],
			[86400, "day"],
			[3600, "hour"],
			[60, "minute"]
		].find(([e]) => Math.abs(n) >= e), i = r?.[0] ?? 1, a = r?.[1] ?? "second", o = this.lang || this.i18n.locale || "en";
		try {
			return new Intl.RelativeTimeFormat(o, { numeric: "auto" }).format(Math.round(n / i), a);
		} catch {
			return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(n / i), a);
		}
	}
	get focusableStatic() {
		return this.interaction === "static" && !this.decorative && !this.rowMode && !this.hostRoleExternal && this.tipText !== "";
	}
	queueAnnouncement() {
		this.announceLevel !== "off" && (this.groupTimer !== void 0 && clearTimeout(this.groupTimer), this.groupTimer = setTimeout(() => {
			this.groupTimer = void 0;
			let e = this.announced, t = this.snapshot();
			if (this.announced = t, !e) return;
			let n = Un(e, t);
			if (!n.length || this.announceLevel === "off") return;
			let r = Wn(n);
			this.live.announce(this.announceLevel === "verbose" ? `${r} ${this.describe()}` : r);
		}, Vn));
	}
	refresh() {
		let e = this.sourceKey();
		e && Bt(e), typeof this.resolver == "function" && this.identity && Ut(this.resolver, this.identity), this.failedTiles = /* @__PURE__ */ new Set(), this.attempt += 1;
	}
	retry() {
		this.refresh();
	}
	flush() {
		let e = this.pending;
		this.pending = [];
		for (let [t, n] of e) try {
			this.emit(t, n);
		} catch (e) {
			(l.development || c()) && s("war-avatar", `a war-${t} listener threw: ${String(e)}`, !0);
		}
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("pointerenter", this.handlePointerEnter), this.addEventListener("pointerleave", this.handlePointerLeave), this.addEventListener("focusin", this.handleFocusIn), this.addEventListener("focusout", this.handleFocusOut), this.addEventListener("keydown", this.handleKeydown), this.disposables.add(() => {
			this.stopTimer(), this.removeEventListener("pointerenter", this.handlePointerEnter), this.removeEventListener("pointerleave", this.handlePointerLeave), this.removeEventListener("focusin", this.handleFocusIn), this.removeEventListener("focusout", this.handleFocusOut), this.removeEventListener("keydown", this.handleKeydown), clearTimeout(this.tipTimer), this.groupTimer !== void 0 && clearTimeout(this.groupTimer), this.groupTimer = void 0;
		});
	}
	stopTimer() {
		this.timer !== void 0 && clearTimeout(this.timer), this.timer = void 0;
	}
	sourceKey() {
		return this.src?.trim() || this.resolvedSrc || this.srcset?.trim() || void 0;
	}
	fail(e, t) {
		this.phase = "error", this.pending.push(["error", {
			src: e,
			reason: t
		}]);
	}
	begin() {
		this.token += 1;
		let e = this.token;
		if (this.resolvedSrc = void 0, this.activeSprite = void 0, this.placeholderShown = !1, this.timerDirty = !0, this.anonymous || this.tiles.length) {
			this.phase = "idle";
			return;
		}
		let t = this.src?.trim(), n = this.srcset?.trim();
		if (t || n) {
			this.useSource(t, n);
			return;
		}
		if (this.sprite !== void 0 && this.sprite !== null) {
			let e = Gt(this.sprite, this.index);
			if (!e) {
				let e = this.sprite.src;
				this.fail(typeof e == "string" ? e : "", "sprite");
				return;
			}
			this.activeSprite = e, this.resolvedSrc = e.src, this.useSource(e.src, void 0);
			return;
		}
		let r = this.identity?.trim();
		this.resolver && r ? (this.phase = "loading", Ht(this.resolver, r, { ttl: l.resolverTtl }).then((t) => {
			e === this.token && (t ? (this.resolvedSrc = t, this.useSource(t, void 0)) : this.phase = "idle");
		}, () => {
			e === this.token && this.fail(r, "resolver");
		})) : this.phase = "idle";
	}
	useSource(e, t) {
		let n = e || t || "";
		e && !K(e) || t && !It(t) ? this.fail(n, "invalid-src") : zt(n) ? this.fail(n, "cached") : this.phase = "loading";
	}
	willUpdate(e) {
		if (this.renderStartedAt = this.now(), e.has("theme") && (this.theme = g(this.theme, $t, "auto")), e.has("density") && this.density !== void 0 && (this.density = g(this.density, X, void 0)), e.has("colorScale") && (this.colorScale = g(this.colorScale, en, "accessible")), e.has("fontScale") && (this.fontScale = g(this.fontScale, [
			"sm",
			"md",
			"lg"
		], "md")), (e.has("members") || !this.hasUpdated) && (this.tiles = qt(this.members), this.failedTiles = /* @__PURE__ */ new Set()), e.has("size")) {
			let e = g(this.size, vn, void 0), t = e ? void 0 : Qn(this.size);
			e ? this.size = e : t === void 0 && (this.size = "md"), t === void 0 ? this.customSized &&= (this.style.removeProperty("--war-avatar-size"), !1) : (this.style.setProperty("--war-avatar-size", `${t}px`), this.customSized = !0);
		}
		if (e.has("ring") && this.ring !== void 0 && (this.ring = g(this.ring, bn, void 0)), e.has("status") && this.status !== void 0) {
			let e = g(this.status, Nn, void 0);
			e === void 0 && s("war-avatar", `unknown status "${String(this.status)}" ignored.`, l.development || c()), this.status = e;
		}
		e.has("statusPosition") && (this.statusPosition = g(this.statusPosition, xn, "bottom-end")), e.has("initialsCase") && (this.initialsCase = g(this.initialsCase, Sn, "upper")), e.has("elevation") && (this.elevation = Math.round(m(Number(this.elevation), 0, Dn, 0))), e.has("badgeMax") && (this.badgeMax = Math.round(m(Number(this.badgeMax), 1, kn, On))), e.has("fit") && (this.fit = g(this.fit, Cn, "cover")), e.has("padding") && this.padding !== void 0 && (this.padding = g(this.padding, wn, void 0)), e.has("mark") && this.mark !== void 0 && (this.mark = g(this.mark, Fn, void 0)), e.has("shape") && (this.shape = g(this.shape, yn, "circle")), e.has("tooltipDelay") && (this.tooltipDelay = m(this.tooltipDelay, 0, jn, In)), e.has("selected") && (this.selected = !!this.selected), e.has("status") && this.status !== void 0 && (this.status = g(this.status, Ln, void 0)), e.has("textAlternative") && (this.textAlternative = g(this.textAlternative, Rn, "sr-only")), e.has("announceLevel") && (this.announceLevel = g(this.announceLevel, zn, "brief")), e.has("motion") && (this.motion = g(this.motion, Bn, "auto")), (e.has("src") || e.has("srcset") || e.has("identity") || e.has("resolver") || e.has("attempt") || e.has("sprite") || e.has("anonymous") || e.has("members") || !this.hasUpdated || e.has("index") && !this.moveSprite()) && this.begin();
		let t = this.accessibleName, n = this.rowMode;
		this.toggleAttribute("data-row", n), this.removeAttribute("aria-description"), this.hostRoleExternal || (this.focusableStatic ? (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.removeAttribute("aria-hidden")) : this.decorative && this.interaction === "static" ? (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.setAttribute("aria-hidden", "true")) : this.interaction === "static" ? n ? (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.removeAttribute("aria-hidden")) : t ? (this.setAttribute("role", "img"), this.setAttribute("aria-label", t), this.removeAttribute("aria-hidden"), this.textAlternative !== "hidden" && this.setAttribute("aria-description", this.describe())) : (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.setAttribute("aria-hidden", "true")) : (this.removeAttribute("role"), this.removeAttribute("aria-label"), this.removeAttribute("aria-hidden")));
	}
	moveSprite() {
		if (this.phase !== "loaded" || !this.activeSprite || this.src?.trim() || this.srcset?.trim()) return !1;
		let e = Gt(this.sprite, this.index);
		return !e || e.src !== this.activeSprite.src ? !1 : (this.activeSprite = e, !0);
	}
	get rowMode() {
		return !!(this.label?.trim() || this.subtitle?.trim());
	}
	updated(e) {
		if (this.syncTheme(), this.renderCount += 1, this.testId ? this.setAttribute("data-testid", this.testId) : this.removeAttribute("data-testid"), this.perf) {
			let e = Math.max(0, this.now() - this.renderStartedAt), t = m(Number(this.renderBudget), .1, 1e3, 16.7);
			this.emit("perf", {
				duration: e,
				budget: t,
				withinBudget: e <= t,
				renderCount: this.renderCount
			});
		}
		if (e.has("locale") || e.has("lang")) {
			this.i18n.refresh();
			let e = this.locale || this.i18n.locale;
			if (e !== this.lastLocale) {
				let t = this.lastLocale;
				this.lastLocale = e, this.emit("locale-change", {
					locale: e,
					previous: t
				}), this.announce(this.formatMessage("avatarLocaleChanged", { language: e }));
			}
		}
		if (e.has("phase") || e.has("placeholderDelay") || this.timerDirty) {
			if (this.timerDirty = !1, this.stopTimer(), this.placeholderShown = !1, this.phase === "loading") {
				let e = m(this.placeholderDelay, 0, gn, 0);
				e === 0 ? this.placeholderShown = !0 : this.timer = setTimeout(() => {
					this.timer = void 0, this.placeholderShown = !0;
				}, e);
			}
			this.toggleAttribute("loading", this.phase === "loading"), this.setAttribute("data-state", this.phase);
		}
		let t = this.fallbackKind();
		t !== this.lastFallback && (this.lastFallback = t, t && this.pending.push(["fallback", { kind: t }])), this.syncStates(), this.phase !== this.lastStatus && (this.pending.push(["status-change", {
			state: this.phase,
			previous: this.lastStatus
		}]), this.lastStatus = this.phase), this.flush(), this.warned || !this.src && !this.srcset || this.accessibleName || this.rowMode || !l.development && !c() || (this.warned = !0, s("war-avatar", "has an image but no alt or name; it is treated as decorative.", !0)), (e.has("interactive") || e.has("selectable") || e.has("href")) && this.interaction !== "static" && !this.accessibleName && s("war-avatar", "an interactive avatar needs a name as its accessible name.", l.development || c()), this.tipText || this.closeTip();
		let n = this.snapshot();
		this.described ??= n, this.announced ? Un(this.announced, n).length && this.queueAnnouncement() : this.announced = n;
	}
	now() {
		return this.testClock?.() ?? this.ownerDocument.defaultView?.performance.now() ?? 0;
	}
	syncTheme() {
		this.theme === "auto" ? this.themeApplied &&= (this.removeAttribute("data-war-theme"), !1) : (this.setAttribute("data-war-theme", this.theme), this.themeApplied = !0);
		let e = this.density ?? this.inheritedDensity();
		e ? (this.setAttribute("data-density", e), this.densityApplied = !0) : this.densityApplied &&= (this.removeAttribute("data-density"), !1);
	}
	inheritedDensity() {
		let e = this.parentNode;
		for (; e;) {
			let t = (e instanceof Element ? e : void 0)?.getAttribute("data-war-density");
			if (t && X.includes(t)) return t;
			e = e.parentNode ?? (e instanceof ShadowRoot ? e.host : null);
		}
	}
	syncStates() {
		let e = this.states;
		e.length ? this.setAttribute("data-state", e.join(" ")) : this.removeAttribute("data-state");
		let t = this.internals?.states;
		if (t) for (let n of tn) try {
			e.includes(n) ? t.add(n) : t.delete(n);
		} catch {}
	}
	get hostRoleExternal() {
		let e = this.getAttribute("role");
		return e !== null && e !== "img";
	}
	get badgeText() {
		let e = typeof this.badge == "string" ? Number(this.badge.trim()) : this.badge;
		if (typeof e == "number" && Number.isFinite(e) && e > 0) {
			let t = Math.floor(e);
			return t > this.badgeMax ? `${this.formatNumber(this.badgeMax)}+` : this.formatNumber(t);
		}
		return Zn(this.badge, this.badgeMax);
	}
	get ringKind() {
		return this.ring ? this.ring : this.bordered ? "solid" : void 0;
	}
	get roleMark() {
		return this.mark && this.mark in Pn ? this.mark : void 0;
	}
	get roleMarkCorner() {
		return this.status && this.statusPosition === "bottom-start" ? "top-start" : "bottom-start";
	}
	get hasOverlay() {
		return !this.disabled && (typeof this.overlay == "string" && this.overlay.trim() !== "" || this.slottedOverlay);
	}
	get showsSilhouette() {
		return this.placeholder === "silhouette" && !this.anonymous && this.fallbackKind() === "icon";
	}
	get accessibleName() {
		let e = this.baseName;
		if (this.anonymous) return e;
		let t = [e];
		this.status && t.push(this.status);
		let n = this.badgeText;
		return n && t.push(`${n} notifications`), this.roleMark && t.push(this.roleMark), this.ring === "gradient" && t.push(this.seen ? "story seen" : "new story"), t.filter(Boolean).join(", ");
	}
	get baseName() {
		if (this.anonymous) return this.anonymousLabel?.trim() || _n;
		let e = this.accessibleLabel?.trim() || this.alt?.trim() || this.name?.trim() || "";
		!e && this.tiles.length && (e = this.tiles.map((e) => e.name || e.text).filter(Boolean).join(", ")), !e && this.showsSilhouette && (e = "Unknown user");
		let t = Y(this.kind);
		return e && t !== "person" ? `${e} (${this.kindLabel?.trim() || t})` : e;
	}
	fallbackKind() {
		if (this.anonymous) return "icon";
		if (!this.tiles.length && this.phase !== "loading" && this.phase !== "loaded") return this.initialsText() ? "initials" : "icon";
	}
	initialsText() {
		let e = this.initialsCase;
		return Ot(this.initials) || (this.nameRules !== void 0 || this.initialsLocale ? qn(Dt(this.name, this.nameRules, this.initialsLocale), e) : Xn(this.name, e));
	}
	handleSlot = (e) => {
		let t = e.target, n = t.assignedNodes({ flatten: !0 }).length > 0;
		t.name === "mark" ? this.slottedMark = n : t.name === "overlay" ? this.slottedOverlay = n : t.name === "tooltip" ? this.slottedTooltip = n : t.name === "empty" && (this.slottedEmpty = n);
	};
	closeTip() {
		clearTimeout(this.tipTimer), this.tipTimer = void 0, this.tipOpen &&= !1;
	}
	openTip(e) {
		if (!this.tipText) return;
		clearTimeout(this.tipTimer);
		let t = e ? 0 : this.tooltipDelay;
		t === 0 ? this.tipOpen = !0 : this.tipTimer = setTimeout(() => {
			this.tipOpen = !0;
		}, t);
	}
	handlePointerEnter = (e) => {
		e.pointerType !== "touch" && (this.hovered = !0, this.syncStates(), this.openTip(!1));
	};
	handleFocusIn = () => {
		this.focused = !0, this.syncStates(), this.showOnFocus && this.openTip(!1);
	};
	handlePointerLeave = () => {
		this.hovered = !1, this.syncStates(), this.focused || this.closeTip();
	};
	handleFocusOut = () => {
		this.focused = !1, this.syncStates(), this.hovered || this.closeTip();
	};
	handleKeydown = (e) => {
		if (!e.isComposing) {
			if (e.key === "Escape") {
				if (!this.tipOpen) return;
				this.closeTip(), this.emit("key", {
					key: "Escape",
					action: "dismiss"
				}), e.stopPropagation();
			} else if (!(this.interaction === "static" || this.disabled) && (e.key === "Enter" || e.key === " ")) {
				if (e.repeat) {
					e.preventDefault();
					return;
				}
				this.emit("key", {
					key: e.key === " " ? "Space" : "Enter",
					action: "activate"
				});
			}
		}
	};
	handleClick = (e) => {
		if (this.handledClicks.has(e)) return;
		if (this.handledClicks.add(e), this.disabled) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
		if (this.interaction !== "static") {
			let t = e.detail === 0 ? "keyboard" : "pointer";
			if (!this.emit("activate", { source: t }, { cancelable: !0 })) {
				e.preventDefault();
				return;
			}
		}
		let t = this.interaction === "link" ? this.safeHref : void 0;
		if (!this.emit("click", {
			value: this.resolvedValue,
			name: this.baseName,
			kind: Y(this.kind),
			href: t,
			ctrlKey: e.ctrlKey,
			metaKey: e.metaKey,
			shiftKey: e.shiftKey,
			altKey: e.altKey
		}, { cancelable: !0 })) e.preventDefault();
		else {
			if (this.selectable) {
				let e = !this.selected;
				this.emit("select", {
					value: this.resolvedValue,
					name: this.cleanName,
					selected: e
				}, { cancelable: !0 }) && (this.selected = e);
			}
			this.interaction !== "static" && this.announceLevel === "verbose" && this.live.announce(`${this.accessibleName || "Avatar"} activated.`);
		}
	};
	handleLoad = (e) => {
		let t = e.target;
		this.phase = "loaded", this.pending.push(["load", { src: t.currentSrc || t.getAttribute("src") || "" }]);
	};
	handleError = (e) => {
		let t = e.target, n = t.currentSrc || t.getAttribute("src") || this.sourceKey() || "", r = this.sourceKey();
		r && Rt(r), this.fail(n, "load");
	};
	renderImage() {
		let e = this.src?.trim(), n = e || this.resolvedSrc, r = this.srcset?.trim(), o = Nt(this.focalPoint), s = !e && !r ? this.activeSprite : void 0, c = s ? `inline-size: ${s.columns * 100}%; block-size: ${s.rows * 100}%; object-fit: fill; transform: translate(${-s.column / s.columns * 100}%, ${-s.row / s.rows * 100}%)` : o ? `object-position: ${o}` : void 0;
		return a(`${this.attempt}:${n ?? ""}:${r ?? ""}`, t`<img
        part="image"
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable="false"
        loading=${this.lazy ? "lazy" : "eager"}
        src=${i(n)}
        srcset=${i(r)}
        sizes=${i(r && this.sizes?.trim() || void 0)}
        crossorigin=${i(Qt(this.crossOrigin))}
        referrerpolicy=${Zt(this.referrerPolicy)}
        style=${i(c)}
        ?data-loaded=${this.phase === "loaded"}
        @load=${this.handleLoad}
        @error=${this.handleError}
      />`);
	}
	renderFallback(e) {
		if (e === "initials") return t`<span
        part="initials"
        data-case=${this.initialsCase}
        aria-hidden="true"
        >${this.initialsText()}</span
      >`;
		if (this.showsSilhouette) return t`<span part="icon" aria-hidden="true"
        ><slot name="placeholder"
          >${n`<svg class="silhouette" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
        ></span
      >`;
		let r = this.fallbackIcon?.trim();
		return t`<span part="icon" aria-hidden="true"
      ><slot name="empty"
        ><slot name="icon"
        >${r ? t`<span>${r}</span>` : n`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`}</slot></slot
      ></span
    >`;
	}
	renderTeam() {
		let e = this.tiles.length;
		return t`<span part="team" data-count=${e} aria-hidden="true">
      ${this.tiles.map((e, n) => {
			let a = e.src && !this.failedTiles.has(n);
			return t`<span part="tile"
          >${e.text}${a ? t`<img
                  alt=""
                  decoding="async"
                  loading=${this.lazy ? "lazy" : "eager"}
                  src=${i(e.src)}
                  crossorigin=${i(Qt(this.crossOrigin))}
                  referrerpolicy=${Zt(this.referrerPolicy)}
                  @error=${() => {
				this.failedTiles = /* @__PURE__ */ new Set([...this.failedTiles, n]);
			}}
                />` : r}</span
        >`;
		})}
    </span>`;
	}
	renderMark() {
		let e = Y(this.kind);
		return this.anonymous || e === "person" ? r : t`<span part="mark" data-kind=${e} aria-hidden="true"
      ><slot name="mark"
        >${e === "bot" ? n`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>` : n`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`}</slot
      ></span
    >`;
	}
	renderRoleMark() {
		let e = this.renderMark() !== r, n = this.roleMark ? Pn[this.roleMark] : void 0;
		return e ? n ? t`<span
            part="mark"
            aria-hidden="true"
            data-tone=${n.tone}
            data-corner=${this.roleMarkCorner}
            >${n.glyph}</span
          >` : r : !n && !this.slottedMark ? t`<slot
        name="mark"
        hidden
        @slotchange=${this.handleSlot}
      ></slot>` : t`<span
      part="mark"
      aria-hidden="true"
      data-tone=${i(n?.tone)}
      data-corner=${this.roleMarkCorner}
      ><slot name="mark" @slotchange=${this.handleSlot}
        >${n?.glyph ?? r}</slot
      ></span
    >`;
	}
	renderStatus() {
		let e = this.status ? Mn[this.status] : void 0;
		return e ? t`<span
          part="status"
          aria-hidden="true"
          data-status=${this.status}
          data-tone=${e.tone}
          data-corner=${this.statusPosition}
          >${e.glyph}</span
        >` : r;
	}
	renderBadge() {
		let e = this.badgeText;
		return e ? t`<span part="badge" aria-hidden="true">${e}</span>` : r;
	}
	renderOverlay() {
		return this.disabled ? t`<slot
        name="overlay"
        hidden
        @slotchange=${this.handleSlot}
      ></slot>` : t`<span part="overlay" ?hidden=${!this.hasOverlay}
      ><slot name="overlay" @slotchange=${this.handleSlot}
        ><span aria-hidden="true">${(this.overlay ?? "").trim()}</span></slot
      ></span
    >`;
	}
	renderText() {
		if (!this.rowMode) return r;
		let e = this.anonymous ? this.accessibleName : this.label?.trim() || "", n = this.anonymous ? "" : this.subtitle?.trim() || "";
		return t`<span part="text" style=${i(this.writingMode ? `writing-mode: ${this.writingMode}` : void 0)}
      >${e ? t`<span part="label" dir="auto" title=${e}>${this.pseudoLocale ? W(e) : e}</span>` : r}${n ? t`<span part="subtitle" dir="auto" title=${n}>${this.pseudoLocale ? W(n) : n}</span>` : r}</span
    >`;
	}
	renderFace(e) {
		let n = g(this.placeholder, hn, "skeleton");
		return t`${this.tiles.length && !this.anonymous ? this.renderTeam() : r}${(this.phase === "loading" || this.phase === "loaded") && this.sourceKey() ? this.renderImage() : r}${e ? this.renderFallback(e) : r}${this.phase === "loading" && this.placeholderShown && n !== "none" && n !== "silhouette" ? t`<span
            part="placeholder"
            data-kind=${n}
            aria-hidden="true"
          ></span>` : r}${this.selectable && this.selected ? t`<span part="check" aria-hidden="true">✓</span>` : r}`;
	}
	render() {
		let e = this.fallbackKind(), n = this.colorFromName && !this.anonymous ? Mt(this.name, an(this.colorScale, this.palette)) : void 0, a = this.rowMode, s = this.anonymous ? "" : this.alt?.trim(), c = e && n ? {
			"--war-avatar-fill": n.background,
			"--war-avatar-text": n.foreground
		} : {}, l = this.accessibleName || void 0, u = this.interaction, d = a && u === "static", f = !!this.activeSprite, p = this.ringKind, m = String(this.ringColor ?? "").trim(), h = p === "solid" && ee(m) ? m : void 0, g = this.padding ?? (this.fit === "contain" ? "sm" : void 0), _ = { "--war-avatar-ring-custom": h }, v = this.renderFace(e), y = this.tipText, te = this.slottedTooltip || !!this.querySelector("[slot=\"tooltip\"]"), b = !!(this.tooltipText?.trim() || te), ne = !y && !te ? r : b ? t`<span
            part="tooltip"
            id=${this.tipId}
            role="tooltip"
            ?hidden=${!this.tipOpen}
            ><slot name="tooltip" @slotchange=${this.handleSlot}>${y}</slot></span
          >` : this.tipOpen ? t`<span
              part="tooltip"
              id=${this.tipId}
              role="tooltip"
              aria-hidden="true"
              ><slot name="tooltip" @slotchange=${this.handleSlot}>${y}</slot></span
            >` : r, re = this.textAlternative, x = this.decorative && u === "static", S = re !== "hidden" && !x, C = [
			S ? this.descId : "",
			b ? this.tipId : "",
			u !== "static" && this.announceLevel === "verbose" ? this.keysId : ""
		].filter(Boolean).join(" ") || void 0, w = this.focusableStatic, ie = this.touchTargets && (u !== "static" || w), T = this.disabled ? "true" : void 0, E = this.disabled ? "-1" : void 0, D;
		if (u === "link") {
			let e = this.target;
			D = t`<a
        part="base"
        style=${o(c)}
        ?data-sprite=${f}
        data-fit=${this.fit}
        data-padding=${i(g)}
        href=${i(this.disabled ? void 0 : this.safeHref)}
        role=${i(this.disabled ? "link" : void 0)}
        target=${i(e || void 0)}
        rel=${i(e === "_blank" ? "noopener noreferrer" : void 0)}
        aria-label=${i(l)}
        aria-describedby=${i(C)}
        aria-disabled=${i(T)}
        tabindex=${i(E)}
        @click=${this.handleClick}
        >${v}</a
      >`;
		} else if (u === "button") D = t`<button
        part="base"
        type="button"
        style=${o(c)}
        ?data-sprite=${f}
        data-fit=${this.fit}
        data-padding=${i(g)}
        aria-label=${i(l)}
        aria-pressed=${i(this.selectable ? this.selected ? "true" : "false" : void 0)}
        aria-describedby=${i(C)}
        aria-disabled=${i(T)}
        tabindex=${i(E)}
        @click=${this.handleClick}
      >
        ${v}
      </button>`;
		else {
			let e = (this.hostRoleExternal || w) && !a, n = x || e && !l;
			D = t`<span
        part="base"
        style=${o(c)}
        ?data-sprite=${f}
        data-fit=${this.fit}
        data-padding=${i(g)}
        role=${i(e && l && !x ? "img" : void 0)}
        aria-label=${i(e && !x ? l : void 0)}
        aria-describedby=${i(e && l ? C : void 0)}
        aria-hidden=${i(n && e ? "true" : void 0)}
        tabindex=${i(w ? "0" : void 0)}
        >${v}</span
      >`;
		}
		return t`<span
        class="frame"
        part="frame avatar"
        ?data-touch-target=${ie}
        data-elevation=${this.elevation}
        ?data-ring=${p !== void 0}
        style=${o(_)}
        role=${i(d && s ? "img" : void 0)}
        aria-label=${i(d && s ? s : void 0)}
        aria-hidden=${i(d && !s ? "true" : void 0)}
      >
        ${p ? t`<span
                part="ring"
                aria-hidden="true"
                data-ring=${p}
                ?data-seen=${p === "gradient" && this.seen}
              ></span>` : r}
        ${D}${this.copyValue ? t`<button part="copy" type="button" aria-label=${this.i18n.message("avatarCopyIdentity")} ?disabled=${this.disabled} @click=${this.handleCopyButtonClick}>⧉</button>` : r}${this.renderMark()}${this.renderRoleMark()}${this.renderStatus()}${this.renderBadge()}${this.renderOverlay()}${ne}
      </span>
      ${this.renderText()}${S && (l || this.status || this.description) ? t`<span
              id=${this.descId}
              part="description"
              class=${re === "sr-only" ? "sr-only" : ""}
              >${this.describe()}</span
            >` : r}${u !== "static" && this.announceLevel === "verbose" ? t`<span id=${this.keysId} class="sr-only"
              >${this.keymapHelp}</span
            >` : r}`;
	}
};
u("avatar", $n);
export { O as $, j as A, Ae as B, gt as C, Be as D, U as E, Te as F, Me as G, je as H, Ne as I, xe as J, Ce as K, Ie as L, Ee as M, B as N, De as O, ze as P, he as Q, Le as R, mt as S, dt as T, we as U, Re as V, z as W, A as X, Se as Y, k as Z, Nt as _, X as a, ft as b, $t as c, un as d, mn as f, G as g, Mt as h, en as i, M as j, Oe as k, pn as l, dn as m, Zn as n, nn as o, fn as p, ye as q, Xn as r, tn as s, $n as t, an as u, ht as v, st as w, W as x, pt as y, Ve as z };
