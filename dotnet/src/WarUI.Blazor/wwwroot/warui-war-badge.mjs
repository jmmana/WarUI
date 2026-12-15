import { i as e, r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { t as a } from "./warui-repeat.mjs";
import { n as o, r as ee, t as s } from "./warui-catalog.mjs";
import { t as c } from "./warui-digits.mjs";
import { Dn as l, En as u, On as d, Sn as te, ln as ne } from "./warui-window.mjs";
import { n as f, r as p } from "./warui-dev-warn.mjs";
import { t as m } from "./warui-registration.mjs";
import { t as h } from "./warui-war-element.mjs";
import { a as g, i as _, o as v, t as y } from "./warui-variants.mjs";
import { a as re, i as b, r as ie } from "./warui-formatters.mjs";
import { t as x } from "./warui-localize-controller.mjs";
// packages/components/dist/components/badge/badge-theme.js
var S = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], C = [
	"compact",
	"comfortable",
	"spacious"
], w = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
];
function T(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function E(e, t) {
	for (let n = T(e); n; n = T(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function D(e, t, n) {
	return t === "auto" ? E(e, (e) => {
		let t = e.getAttribute("data-war-theme");
		return t === "light" || t === "dark" || t === "high-contrast" ? t : void 0;
	}) ?? (n ? "dark" : "light") : t;
}
function ae(e) {
	let t = {
		compact: "compact",
		normal: "comfortable",
		comfortable: "spacious"
	};
	return E(e, (e) => {
		let n = e.getAttribute("data-war-density");
		return n === null ? void 0 : t[n];
	});
}
// packages/components/dist/components/collapse/collapse-locale.js
var O = /* @__PURE__ */ new Set(["collapseMoreWords", "collapseFewerWords"]);
function k(e) {
	if (typeof e == "string" && e.trim()) try {
		return Intl.getCanonicalLocales(e.trim())[0];
	} catch {
		return;
	}
}
function A(e, t) {
	if (!t) return e;
	try {
		return new Intl.Locale(e, { numberingSystem: t }).toString();
	} catch {
		return e;
	}
}
function j(e, t) {
	if (e === "ArrowDown") return "next";
	if (e === "ArrowUp") return "previous";
	if (e === "ArrowRight" || e === "ArrowLeft") return e === "ArrowRight" == (t === "ltr") ? "next" : "previous";
}
function M(e) {
	return u(e);
}
function N(e) {
	let t = Intl.Segmenter;
	return t ? Array.from(new t(void 0, { granularity: "grapheme" }).segment(e), (e) => e.segment) : Array.from(e);
}
function oe(e, t) {
	let n = N(e);
	if (!(t >= 2) || n.length <= t) return e;
	let r = t - 1, i = Math.ceil(r / 2);
	return `${n.slice(0, i).join("")}…${n.slice(n.length - (r - i)).join("")}`;
}
function se(e, t, n) {
	if (!(t >= 2) || N(e).length <= t) return e;
	let r = e.split(/\s+/).filter(Boolean);
	return r.length < 2 ? oe(e, t) : r.map((e) => N(e)[0] ?? "").join("").toLocaleUpperCase(n);
}
function ce(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string" || !e.trim()) return;
	let t = c(e.trim()).replace(/[٬  ,\s]/g, "").replace("٫", "."), n = Number(t);
	return Number.isFinite(n) ? n : void 0;
}
function le(e) {
	if (e == null || e === "") return;
	let t = typeof e == "string" ? c(e.trim()) : e, n = new Date(typeof t == "string" && /^-?\d+$/.test(t) ? Number(t) : t);
	return Number.isNaN(n.getTime()) ? void 0 : n;
}
var ue = {
	kilometer: {
		to: "mile",
		system: "metric",
		by: (e) => e * .621371
	},
	mile: {
		to: "kilometer",
		system: "imperial",
		by: (e) => e * 1.609344
	},
	meter: {
		to: "foot",
		system: "metric",
		by: (e) => e * 3.28084
	},
	foot: {
		to: "meter",
		system: "imperial",
		by: (e) => e * .3048
	},
	centimeter: {
		to: "inch",
		system: "metric",
		by: (e) => e * .393701
	},
	inch: {
		to: "centimeter",
		system: "imperial",
		by: (e) => e * 2.54
	},
	kilogram: {
		to: "pound",
		system: "metric",
		by: (e) => e * 2.204623
	},
	pound: {
		to: "kilogram",
		system: "imperial",
		by: (e) => e * .453592
	},
	celsius: {
		to: "fahrenheit",
		system: "metric",
		by: (e) => e * 9 / 5 + 32
	},
	fahrenheit: {
		to: "celsius",
		system: "imperial",
		by: (e) => (e - 32) * 5 / 9
	}
};
function de(e, t, n) {
	let r = Object.hasOwn(ue, t) ? ue[t] : void 0;
	return !r || n !== "metric" && n !== "imperial" || r.system === n ? {
		value: e,
		unit: t
	} : {
		value: r.by(e),
		unit: r.to
	};
}
function fe(e, t) {
	let n = ce(e);
	if (n === void 0) return "";
	let r = t.unit;
	r && ({value: n, unit: r} = de(n, r, t.unitSystem));
	let i = { ...t.numberFormat }, a = [];
	t.currency && a.push({
		...i,
		style: "currency",
		currency: t.currency,
		currencyDisplay: t.long ? "name" : "symbol"
	}), r && a.push({
		...i,
		style: "unit",
		unit: r,
		unitDisplay: t.long ? "long" : "short"
	}), a.push(i, {});
	for (let e of a) for (let r of t.numberingSystem ? [t.numberingSystem, ""] : [""]) try {
		return b(n, t.locale, r ? {
			...e,
			numberingSystem: r
		} : e);
	} catch {}
	return String(n);
}
function pe(e, t) {
	if (!e) return "";
	let n = {};
	if (t.numberingSystem && (n.numberingSystem = t.numberingSystem), t.relative) {
		let r = Math.round((e.getTime() - t.now.getTime()) / 864e5);
		try {
			return re(r, "day", t.locale, {
				numeric: "auto",
				...n
			});
		} catch {
			return re(r, "day", t.locale, { numeric: "auto" });
		}
	}
	let r = { ...n };
	t.calendar && (r.calendar = t.calendar), t.timeZone && (r.timeZone = t.timeZone);
	let i = Object.keys(t.dateFormat).length ? t.dateFormat : { dateStyle: "medium" }, a = [
		{
			...i,
			...r
		},
		{
			...i,
			...t.timeZone ? { timeZone: t.timeZone } : {}
		},
		i,
		{ dateStyle: "medium" }
	];
	for (let n of a) try {
		return ie(e, t.locale, n);
	} catch {}
	return e.toISOString();
}
var me = {
	a: "à",
	e: "é",
	i: "î",
	o: "ö",
	u: "ü",
	c: "ç",
	n: "ñ",
	y: "ý",
	A: "Å",
	E: "É",
	I: "Î",
	O: "Ö",
	U: "Ü",
	C: "Ç",
	N: "Ñ",
	Y: "Ý"
};
function P(e, t, n) {
	if (t === "off") return e;
	let r = e;
	return t !== "mirror" && (r = `[${e.replace(/[aeioucnyAEIOUCNY]/g, (e) => me[e] ?? e)}${"~".repeat(Math.ceil(e.length * .4))}]`), n ? `!! ${r}` : r;
}
var he = /* @__PURE__ */ new Set([
	"Arab",
	"Deva",
	"Beng",
	"Taml",
	"Telu",
	"Knda",
	"Mlym",
	"Thai",
	"Khmr",
	"Mymr",
	"Laoo",
	"Tibt",
	"Sinh",
	"Guru",
	"Gujr"
]);
function ge(e) {
	try {
		let t = new Intl.Locale(e).maximize().script;
		return t && he.has(t) ? 1.7 : void 0;
	} catch {
		return;
	}
}
var _e = class extends x {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options();
		if (!n) return super.message(e, t);
		let r = A(this.locale, n), i = {};
		for (let [n, a] of Object.entries(t ?? {})) i[n] = typeof a == "number" && !O.has(e) ? b(a, r) : a;
		return this.catalog.format(e, r, i);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return P(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
}, ve = [
	"off",
	"expand",
	"mirror",
	"full"
], ye = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr",
	"sideways-rl",
	"sideways-lr"
], be = [
	"auto",
	"ltr",
	"rtl"
];
function xe(e, t, n) {
	if (!n) return e;
	let r = A(t, n), i = [];
	for (let e = 0; e < 10; e++) i.push(b(e, r, { useGrouping: !1 }));
	return e.replace(/[0-9]/g, (e) => i[Number(e)] ?? e);
}
function Se(e) {
	let t = e.parentElement ?? e.getRootNode().host ?? null;
	for (; t;) {
		let e = t.getAttribute("dir")?.trim().toLowerCase();
		if (e === "ltr" || e === "rtl") return e;
		if (e === "auto") return;
		t = t.parentElement ?? t.getRootNode().host ?? null;
	}
}
var Ce = class extends x {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options(), r = n ? A(this.locale, n) : this.locale;
		return this.catalog.format(e, r, t);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return P(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
}, we = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
}, Te = [
	"cap",
	"compact",
	"round"
], Ee = /* @__PURE__ */ new Map();
function F(e) {
	let t = e ?? "", n = Ee.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		Ee.set(t, n);
	}
	return n;
}
function De(e, t = {}) {
	let n = Te.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		method: n
	};
	if (n === "cap") return {
		summarised: !0,
		text: `${F(t.locale).format(i)}+`,
		exact: r,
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
			method: n
		};
	}
	let a = Math.floor(Math.log10(e)) + 1, o = 10 ** Math.max(0, a - 2);
	return {
		summarised: !0,
		text: `≈${F(t.locale).format(Math.round(e / o) * o)}`,
		exact: r,
		method: n
	};
}
function Oe(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || e < 0 : typeof e != "string" || !/^\s*\d+(?:\.\d+)?\s*$/.test(e);
}
var ke = class {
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
}, I = /* @__PURE__ */ new WeakMap(), L, Ae = 0, R = 0, z = /* @__PURE__ */ new WeakMap(), B, je = 0, V = 0;
function Me(e, t) {
	let n = globalThis.ResizeObserver;
	if (!n) return () => void 0;
	L ||= (Ae += 1, new n((e) => {
		for (let t of e) {
			let e = t.contentRect;
			for (let n of I.get(t.target) ?? []) n({
				width: e.width,
				height: e.height
			});
		}
	}));
	let r = I.get(e);
	return r || (r = /* @__PURE__ */ new Set(), I.set(e, r), L.observe(e), R += 1), r.add(t), () => {
		let n = I.get(e);
		!n?.delete(t) || n.size > 0 || (I.delete(e), L?.unobserve(e), --R, R === 0 && (L?.disconnect(), L = void 0));
	};
}
function Ne(e, t) {
	let n = globalThis.IntersectionObserver;
	if (!n) return t(!0), () => void 0;
	B ||= (je += 1, new n((e) => {
		for (let t of e) for (let e of z.get(t.target) ?? []) e(t.isIntersecting);
	}));
	let r = z.get(e);
	return r || (r = /* @__PURE__ */ new Set(), z.set(e, r), B.observe(e), V += 1), r.add(t), () => {
		let n = z.get(e);
		!n?.delete(t) || n.size > 0 || (z.delete(e), B?.unobserve(e), --V, V === 0 && (B?.disconnect(), B = void 0));
	};
}
function Pe() {
	return {
		resizeObservers: Ae,
		resizeTargets: R,
		visibilityObservers: je,
		visibilityTargets: V
	};
}
var Fe = [
	{
		id: "default",
		description: "Text only",
		props: { text: "New" }
	},
	{
		id: "count",
		description: "A small count",
		props: { count: 7 }
	},
	{
		id: "overflow",
		description: "Count above max",
		props: { count: 150 }
	},
	{
		id: "summarised",
		description: "Count summarised by maxPoints",
		props: {
			count: 25e5,
			maxPoints: 999,
			sampling: "compact"
		}
	},
	{
		id: "dot",
		description: "Dot only",
		props: {
			dot: !0,
			label: "New"
		}
	},
	{
		id: "status",
		description: "Status with glyph",
		props: { status: "online" }
	},
	{
		id: "loading",
		description: "Loading",
		props: {
			loading: !0,
			text: "…"
		}
	},
	{
		id: "empty",
		description: "No data with empty content",
		props: { emptyText: "No data" }
	},
	{
		id: "invalid",
		description: "Invalid count with invalid content",
		props: {
			count: "abc",
			invalidContent: "n/a"
		}
	},
	{
		id: "disabled",
		description: "Disabled",
		props: {
			text: "Off",
			disabled: !0
		}
	},
	{
		id: "selected",
		description: "Selected",
		props: {
			text: "On",
			selected: !0
		}
	}
];
// packages/components/dist/components/badge/war-badge.js
te("badge", "en", ne);
var Ie = new s();
function Le(e, t) {
	return e ? t === "off" ? e : P(e, t, !1) : r;
}
var H = [
	"sm",
	"md",
	"lg"
], Re = /^\+?\p{Nd}[\p{Nd}.,\s٫٬]*[+%kKmM]?$/u, ze = [
	"circle",
	"rounded",
	"pill"
], Be = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], Ve = ["ribbon", "corner"], He = ["rectangular", "circular"], Ue = ["interactive", "static"], We = 1e3, Ge = 200, Ke = 1e3, qe = 8, Je = 96, Ye = 2, Xe = 10, Ze = 3, Qe = 4.5, $e = [
	"none",
	"click",
	"focus",
	"visible"
], U = 99, W = 1e9, et = 300, tt = 5e3, nt = 500, rt = 40, it = 500, at = "war-badge:", ot = 200, st = /^(?:javascript|data|vbscript):/i, ct = [
	"auto",
	"reduce",
	"full"
], lt = [
	"sr",
	"visible",
	"hidden"
], ut = [
	"off",
	"concise",
	"verbose"
], dt = 150, ft = 3, pt = [
	{
		key: "Enter",
		action: "toggle-details",
		description: "Show or hide the details"
	},
	{
		key: " ",
		action: "toggle-details",
		description: "Show or hide the details"
	},
	{
		key: "Escape",
		action: "dismiss-details",
		description: "Dismiss the details"
	}
], mt = 50, G = /^-?\p{Nd}+$/u, ht = [
	"cap",
	"compact",
	"locale"
], K = 12, gt = 64, _t = 250, q = "…", vt = [
	"",
	"k",
	"M",
	"B",
	"T"
], J = {
	check: "✓",
	warning: "!",
	error: "✕",
	info: "i",
	star: "★"
};
function Y(e) {
	let t;
	if (typeof e == "number") t = e;
	else if (typeof e == "string" && /^\s*-?\d+(?:\.\d+)?\s*$/.test(e)) t = Number(e);
	else return;
	if (!Number.isNaN(t)) return t === 1e400 ? 2 ** 53 - 1 : t === -1e400 ? 0 : g(Math.trunc(t), 0, 2 ** 53 - 1);
}
var yt;
function bt(e) {
	let t = Intl.Segmenter;
	return t ? (yt ??= new t(void 0, { granularity: "grapheme" }), Array.from(yt.segment(e), (e) => e.segment)) : Array.from(e);
}
function X(e, t) {
	let n = g(Math.trunc(t), 1, gt, K), r = bt(e);
	return r.length <= n ? e : r.slice(0, n - 1).join("") + q;
}
function xt(e, t = {}) {
	let n = v(t.format, ht, "cap");
	if (n === "compact") {
		if (e < 1e3) return String(e);
		let t = Math.min(Math.floor(Math.log10(e) / 3), vt.length - 1);
		return `${Math.floor(e / 1e3 ** t * 10) / 10}${vt[t]}`;
	}
	if (n === "locale") try {
		return t.locale && Intl.getCanonicalLocales(t.locale), F(t.locale).format(e);
	} catch {
		return String(e);
	}
	let r = Math.trunc(g(t.max, 1, 2 ** 53 - 1, U));
	return e > r ? `${r}+` : String(e);
}
function St(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
function Ct(e) {
	return typeof e == "object" && !!e && typeof e[Symbol.asyncIterator] == "function";
}
function wt(e) {
	return typeof e == "object" && !!e && typeof e.subscribe == "function";
}
function Tt(e) {
	return St(e) || Ct(e) || wt(e);
}
var Z = {
	online: {
		tone: "success",
		glyph: "●"
	},
	busy: {
		tone: "danger",
		glyph: "⊘"
	},
	away: {
		tone: "warning",
		glyph: "◐"
	},
	error: {
		tone: "danger",
		glyph: "✕"
	},
	offline: {
		tone: "neutral",
		glyph: "○"
	}
}, Et = Object.keys(Z);
function Dt(e) {
	if (typeof e != "string") return;
	let t = e.trim(), n = t.replace(/[\u0000-\u0020]/g, "");
	if (t && !st.test(n)) return t;
}
function Ot(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	return t && t.length <= ot ? at + t : void 0;
}
function Q() {
	try {
		return globalThis.localStorage;
	} catch {
		return;
	}
}
function kt(e) {
	let t = Ot(e);
	if (!t) return 0;
	try {
		let e = Q()?.getItem(t);
		if (e == null) return 0;
		let n = JSON.parse(e), r = n?.seen;
		if (n?.v === 1 && typeof r == "number" && Number.isFinite(r) && r >= 0) return Math.min(Math.floor(r), W);
		Q()?.removeItem(t);
	} catch {}
	return 0;
}
function At(e, t) {
	let n = Ot(e);
	if (n) try {
		t === void 0 ? Q()?.removeItem(n) : Q()?.setItem(n, JSON.stringify({
			v: 1,
			seen: t
		}));
	} catch {}
}
function jt(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(-?\d+(?:\.\d+)?)(px|%)?\s*$/.exec(t);
	if (!n) return;
	let r = n[2] ?? "px", i = r === "%" ? Ge : We;
	return `${g(Number(n[1]), -i, i)}${r}`;
}
function Mt(e, t, n, r, i) {
	return {
		x: r.endsWith("end") === i ? e.left - t.width / 2 < 0 : e.right + t.width / 2 > n.width,
		y: r.startsWith("top") ? e.top - t.height / 2 < 0 : e.bottom + t.height / 2 > n.height
	};
}
var Nt = /[;{}<>\\]|url\(|var\(|expression|@import|\/\*/i;
function Pt() {
	try {
		return typeof CSS < "u" && typeof CSS.supports == "function" && CSS.supports("color", "currentcolor") && !CSS.supports("color", "not-a-colour");
	} catch {
		return !1;
	}
}
function $(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 100 || Nt.test(t)) return !1;
	if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)) return !0;
	let n = Pt();
	return /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/a-z+-]+\)$/i.test(t) ? !n || CSS.supports("color", t) : /^[a-z]+$/i.test(t) && n && CSS.supports("color", t);
}
function Ft(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 300 || Nt.test(t) || !/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.+\)$/is.test(t)) return !1;
	let n = 0;
	for (let e of t) if (e === "(" && (n += 1), e === ")" && --n, n < 0) return !1;
	return n === 0 ? !Pt() || CSS.supports("background-image", t) : !1;
}
function It(e) {
	let t = e.trim(), n = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t)?.[1];
	if (n) {
		let e = n.length <= 4 ? [...n].map((e) => e + e).join("") : n;
		return [
			0,
			2,
			4
		].map((t) => parseInt(e.slice(t, t + 2), 16));
	}
	let r = /^rgba?\(([^)]+)\)$/i.exec(t)?.[1];
	if (!r) return;
	let i = r.split(/[\s,/]+/).filter(Boolean).slice(0, 3).map((e) => e.endsWith("%") ? parseFloat(e) / 100 * 255 : parseFloat(e));
	return i.length === 3 && i.every((e) => Number.isFinite(e)) ? i.map((e) => g(e, 0, 255)) : void 0;
}
function Lt([e, t, n]) {
	let [r, i, a] = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * i + .0722 * a;
}
function Rt(e, t) {
	let n = It(e), r = It(t);
	if (!n || !r) return;
	let [i, a] = [Lt(n), Lt(r)].sort((e, t) => t - e);
	return (i + .05) / (a + .05);
}
function zt(e) {
	return e.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
}
function Bt(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return g(Number(n[1]), qe, Je);
}
function Vt() {
	let e = (e) => `var(--war-color-${e})`, t = [];
	for (let n of _) {
		let r = {
			filled: [
				e(n),
				e(`on-${n}`),
				e(n)
			],
			outlined: [
				e("surface"),
				e(n),
				e(n)
			],
			soft: [
				e(`${n}-container`),
				e(`on-${n}-container`),
				e(`${n}-container`)
			]
		};
		for (let e of y) {
			let [i, a, o] = r[e];
			t.push(`[part='base'][data-variant='${n}'][data-appearance='${e}'] { --war-badge-fill: ${i}; --war-badge-text: ${a}; --war-badge-stroke: ${o}; }`);
		}
	}
	return t.join("\n");
}
function Ht(e) {
	return `
    ${e}[part='base'] {
      border-color: currentColor;
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    ${e}[part='base'][data-appearance='outlined'] {
      border-style: dashed;
    }
    ${e}[part='base'][data-ring] {
      outline: calc(var(--war-border-width) * 2) solid Canvas;
    }
    ${e}[part='base']:focus-visible {
      outline: calc(var(--war-border-width) * 2) solid Highlight;
      outline-offset: 2px;
    }
    ${e}[part='tooltip-content'] {
      border-color: CanvasText;
      background: Canvas;
      color: CanvasText;
      box-shadow: none;
    }
  `;
}
var Ut = class u extends h {
	static development = !1;
	static testHooks = !0;
	static diagnosticsEnabled = !1;
	static properties = {
		variant: { reflect: !0 },
		size: { reflect: !0 },
		appearance: { reflect: !0 },
		shape: { reflect: !0 },
		status: { reflect: !0 },
		pulse: {
			type: Boolean,
			reflect: !0
		},
		pulseCount: {
			type: Number,
			attribute: "pulse-count",
			reflect: !0
		},
		ring: {
			type: Boolean,
			reflect: !0
		},
		ringColor: {
			attribute: "ring-color",
			reflect: !0
		},
		color: { reflect: !0 },
		foreground: { reflect: !0 },
		elevation: {
			type: Number,
			reflect: !0
		},
		icon: { reflect: !0 },
		text: { reflect: !0 },
		ribbon: { reflect: !0 },
		ribbonStyle: {
			attribute: "ribbon-style",
			reflect: !0
		},
		placement: { reflect: !0 },
		overlap: { reflect: !0 },
		standalone: {
			type: Boolean,
			reflect: !0
		},
		host: { reflect: !0 },
		bordered: {
			type: Boolean,
			reflect: !0
		},
		inline: {
			type: Boolean,
			reflect: !0
		},
		offsetX: {
			attribute: "offset-x",
			reflect: !0
		},
		offsetY: {
			attribute: "offset-y",
			reflect: !0
		},
		autoFlip: {
			type: Boolean,
			attribute: "auto-flip",
			reflect: !0
		},
		secondary: {
			type: Boolean,
			reflect: !0
		},
		zIndex: {
			type: Number,
			attribute: "z-index",
			reflect: !0
		},
		clip: {
			type: Boolean,
			reflect: !0
		},
		fixed: { reflect: !0 },
		label: { reflect: !0 },
		live: {
			type: Boolean,
			reflect: !0
		},
		theme: { reflect: !0 },
		density: { reflect: !0 },
		selected: {
			type: Boolean,
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		href: { reflect: !0 },
		target: { reflect: !0 },
		rel: { reflect: !0 },
		clickable: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		dismissible: {
			type: Boolean,
			reflect: !0
		},
		dismissed: {
			type: Boolean,
			reflect: !0
		},
		dismissLabel: {
			attribute: "dismiss-label",
			reflect: !0
		},
		value: {
			type: Number,
			reflect: !0
		},
		max: {
			type: Number,
			reflect: !0
		},
		count: { reflect: !1 },
		dot: {
			type: Boolean,
			reflect: !0
		},
		showZero: {
			type: Boolean,
			attribute: "show-zero",
			reflect: !0
		},
		format: { reflect: !0 },
		locale: { reflect: !1 },
		numberingSystem: {
			attribute: "numbering-system",
			reflect: !1
		},
		currency: { reflect: !1 },
		unit: { reflect: !1 },
		unitSystem: {
			attribute: "unit-system",
			reflect: !1
		},
		date: { reflect: !1 },
		relativeDate: {
			type: Boolean,
			attribute: "relative-date",
			reflect: !1
		},
		calendar: { reflect: !1 },
		timeZone: {
			attribute: "time-zone",
			reflect: !1
		},
		bidi: { reflect: !1 },
		isolate: {
			attribute: "isolate",
			converter: { fromAttribute: (e) => e !== null && e !== "false" }
		},
		abbreviate: {
			type: Boolean,
			reflect: !1
		},
		pseudoLocale: {
			attribute: "pseudo-locale",
			reflect: !1
		},
		writingMode: {
			attribute: "writing-mode",
			reflect: !1
		},
		lineHeight: {
			type: Number,
			attribute: "line-height",
			reflect: !1
		},
		messages: { attribute: !1 },
		items: { attribute: !1 },
		numberFormat: { attribute: !1 },
		dateFormat: { attribute: !1 },
		collator: { attribute: !1 },
		pluralRules: { attribute: !1 },
		messageFormat: { attribute: !1 },
		animateChanges: {
			type: Boolean,
			attribute: "animate",
			reflect: !0
		},
		hideWhenEmpty: {
			attribute: "hide-when-empty",
			converter: { fromAttribute: (e) => e !== null && e !== "false" }
		},
		maxChars: {
			type: Number,
			attribute: "max-chars"
		},
		suffix: { reflect: !1 },
		delta: { reflect: !1 },
		fallback: { reflect: !1 },
		asyncStatus: { state: !0 },
		resolved: { state: !0 },
		hideZero: {
			type: Boolean,
			attribute: "hide-zero",
			reflect: !0
		},
		clearOn: {
			attribute: "clear-on",
			reflect: !0
		},
		tooltip: { reflect: !0 },
		tooltipDelay: {
			type: Number,
			attribute: "tooltip-delay",
			reflect: !0
		},
		aggregate: { reflect: !0 },
		column: { reflect: !0 },
		persistKey: {
			attribute: "persist-key",
			reflect: !0
		},
		announced: { state: !0 },
		showOnFocus: {
			type: Boolean,
			attribute: "show-on-focus",
			reflect: !0
		},
		textAlternative: {
			attribute: "text-alternative",
			reflect: !0
		},
		announce: {
			type: Boolean,
			reflect: !0
		},
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		motion: { reflect: !0 },
		touchTargets: {
			type: Boolean,
			attribute: "touch-targets",
			reflect: !0
		},
		forcedPreview: {
			type: Boolean,
			attribute: "forced-preview",
			reflect: !0
		},
		changeSummary: { state: !0 },
		announcement: { state: !0 },
		tooltipOpen: { state: !0 },
		slottedText: { state: !0 },
		slottedIcon: { state: !0 },
		slottedTooltip: { state: !0 },
		slottedEmpty: { state: !0 },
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
		paused: {
			type: Boolean,
			reflect: !0
		},
		lazy: {
			type: Boolean,
			reflect: !0
		},
		lazyParts: {
			type: Boolean,
			attribute: "lazy-parts",
			reflect: !0
		},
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
		emptyText: { attribute: "empty-text" },
		invalidContent: { attribute: "invalid-content" },
		clock: { attribute: !1 },
		formatter: { attribute: !1 },
		focusReturn: { attribute: !1 },
		errorInfo: { state: !0 },
		compact: { state: !0 },
		partsReady: { state: !0 },
		featureStates: { state: !0 }
	};
	static features = {
		aggregate: {
			props: { aggregate: void 0 },
			load: () => import("./warui-aggregate.mjs")
		},
		clear: {
			props: { clearOn: "none" },
			load: () => import("./warui-clear.mjs")
		},
		flip: {
			props: { autoFlip: !1 },
			load: () => import("./warui-flip.mjs")
		}
	};
	static styles = [h.styles, t`
      [part='items'] {
        display: inline-flex;
        flex-wrap: wrap;
        gap: var(--war-space-1, 0.25rem);
      }
      [part='item'] {
        padding-inline: var(--war-space-2, 0.5rem);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface-subtle, transparent);
        border: 1px solid currentcolor;
      }
      [part='item'][data-selected] {
        font-weight: 600;
      }
      [part='item'][data-disabled] {
        opacity: 0.5;
      }
      :host {
        display: inline-flex;
        max-inline-size: min(100%, var(--war-badge-max-inline-size, 20rem));
        vertical-align: middle;
        --war-badge-box: calc(
          var(--war-indicator-size-md) + var(--war-space-xs)
        );
        --war-badge-font: var(--war-font-size-sm);
        --war-badge-stack: 0px;
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 0%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([overlap='circular']) {
        --war-badge-edge-x: calc(
          var(--war-badge-box) / -2 + var(--war-badge-overlap, 14.64%)
        );
        --war-badge-edge-y: var(--war-badge-edge-x);
      }
      :host([data-contained]) {
        --war-badge-edge-x: 0px;
        --war-badge-edge-y: 0px;
      }
      :host([data-flip-x]) {
        --war-badge-edge-x: 0px;
      }
      :host([data-flip-y]) {
        --war-badge-edge-y: 0px;
      }
      :host([secondary]) {
        --war-badge-stack: calc(var(--war-badge-box) + var(--war-space-xs));
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-badge-box: var(--war-indicator-size-md);
        --war-badge-font: var(--war-font-size-xs);
      }
      :host([size='lg']) {
        --war-badge-box: var(--war-indicator-size-lg);
        --war-badge-font: var(--war-font-size-md);
      }
      [part='base'] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(
          --war-badge-gap,
          var(--war-badge-density-gap, var(--war-space-xs))
        );
        min-block-size: var(--war-badge-box);
        max-inline-size: 100%;
        padding-inline: var(
          --war-badge-padding-inline,
          var(--war-badge-density-padding, var(--war-space-sm))
        );
        padding-block: 0;
        border: var(--war-badge-border-width, var(--war-border-width)) solid
          var(--war-badge-border, var(--war-badge-stroke));
        border-radius: var(--war-badge-radius, var(--war-radius-md));
        background: var(
          --war-badge-background,
          var(--war-badge-custom-fill, var(--war-badge-fill))
        );
        color: var(--war-badge-foreground, var(--war-badge-text));
        font-family: var(--war-badge-font-family, var(--war-font-family));
        font-size: var(--war-badge-font-size, var(--war-badge-font));
        font-weight: var(
          --war-badge-font-weight,
          var(--war-font-weight-semibold)
        );
        font-variant-numeric: var(--war-badge-numeric, tabular-nums);
        line-height: 1;
        white-space: nowrap;
        box-shadow:
          var(--war-badge-ring-shadow, 0 0 0 0 transparent),
          var(
            --war-badge-shadow,
            var(--war-badge-elevation-shadow, 0 0 0 0 transparent)
          ),
          var(--war-badge-state-shadow, 0 0 0 0 transparent);
      }
      [part='base'][data-shape='circle'],
      [part='base'][data-shape='pill'] {
        min-inline-size: var(--war-badge-box);
      }
      [part='base'][data-shape='circle'] {
        padding-inline: 0;
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      [part='base'][data-shape='pill'] {
        border-radius: var(--war-badge-radius, var(--war-radius-full));
      }
      :host([data-density='compact']) {
        --war-badge-density-padding: var(--war-space-xs);
        --war-badge-density-gap: var(--war-space-2xs);
      }
      :host([data-density='comfortable']) {
        --war-badge-density-padding: var(--war-space-sm);
        --war-badge-density-gap: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-badge-density-padding: var(--war-space-md);
        --war-badge-density-gap: var(--war-space-sm);
      }
      [part='count'] {
        display: inline;
      }
      [part='suffix'],
      [part='delta'] {
        unicode-bidi: isolate;
      }
      [part='delta'] {
        font-size: 0.85em;
      }
      :host([data-hidden]) {
        visibility: hidden;
      }
      [part='base'][data-dot] [part='label'],
      [part='base'][data-dot] [part='icon'],
      [part='base'][data-dot] [part='suffix'],
      [part='base'][data-dot] [part='delta'] {
        display: none;
      }
      :host([data-pop]) [part='base'] {
        animation: war-badge-pop var(--war-duration-slow, 250ms) ease-out;
      }
      @keyframes war-badge-pop {
        0% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.25);
        }
        100% {
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-pop]) [part='base'] {
          animation: none;
        }
      }
      [part='dot'] {
        display: inline-block;
        flex: none;
        inline-size: var(--war-indicator-size-xs);
        block-size: var(--war-indicator-size-xs);
        border-radius: var(--war-radius-full);
        background: currentcolor;
      }
      [part='dot'][hidden],
      [part='empty'][hidden],
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-start: 0;
        z-index: var(--war-z-dropdown);
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md);
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-normal);
        white-space: normal;
        overflow-wrap: anywhere;
        visibility: hidden;
      }
      :host(:hover:not([data-tooltip-dismissed])) [part='tooltip'],
      :host(:focus-within:not([data-tooltip-dismissed])) [part='tooltip'] {
        visibility: visible;
      }
      [part='base'][data-selected] {
        --war-badge-ring-shadow: 0 0 0 var(--war-focus-width)
          var(--war-color-focus-ring);
      }
      [part='base'][data-disabled][data-variant][data-appearance] {
        --war-badge-fill: var(--war-color-disabled);
        --war-badge-text: var(--war-color-on-disabled);
        --war-badge-stroke: var(--war-color-border-subtle);
      }
      [part='base'][data-loading] {
        cursor: progress;
      }
      :host([data-war-theme='high-contrast']) {
        --war-badge-border-width: calc(var(--war-border-width) * 2);
        --war-focus-ring-width: calc(var(--war-focus-width) * 2);
      }
      :host([data-war-theme='high-contrast']) [part='base'] {
        border-color: var(--war-badge-border, var(--war-color-border));
      }
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='danger']:not([data-custom]),
      :host([data-war-theme='high-contrast'])
        [part='base'][data-variant='warning']:not([data-custom]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-badge-text) 35%, transparent) 0.25rem
            0.375rem
        );
      }
      [part='base'][data-custom-size] {
        --war-badge-box: var(--war-badge-custom-size);
        --war-badge-font: max(
          0.625rem,
          calc(var(--war-badge-custom-size) * 0.55)
        );
      }
      [part='status'],
      [part='icon'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
      }
      [part='icon'][hidden] {
        display: none;
      }
      [part='label'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      [part='description'][hidden] {
        display: none;
      }
      .sr-only,
      [part='announcer'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='description'][data-visible] {
        margin-inline-start: var(--war-space-xs);
        font-weight: var(--war-font-weight-normal, normal);
      }
      [part='base'][tabindex] {
        cursor: default;
      }
      :host([touch-targets]) [part='base'][tabindex] {
        min-block-size: var(--war-badge-touch-size, 2.75rem);
        min-inline-size: var(--war-badge-touch-size, 2.75rem);
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: var(--war-badge-z-index, var(--war-z-base));
        padding-block-start: var(--war-space-xs);
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        font-weight: var(--war-font-weight-normal, normal);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: start;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='tooltip-content'] {
        display: block;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        box-shadow: var(--war-elevation-md);
      }
      ${e(Vt())}
      [part='base'][data-custom='gradient'],
      [part='base'][data-custom='solid'][data-appearance='filled'] {
        --war-badge-custom-fill: var(--war-badge-custom-value);
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-primary)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='soft'] {
        --war-badge-custom-fill: color-mix(
          in srgb,
          var(--war-badge-custom-value) 18%,
          var(--war-color-surface)
        );
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-color-on-surface)
        );
        --war-badge-stroke: transparent;
      }
      [part='base'][data-custom='solid'][data-appearance='outlined'] {
        --war-badge-text: var(
          --war-badge-custom-foreground,
          var(--war-badge-custom-value)
        );
        --war-badge-stroke: var(--war-badge-custom-value);
      }
      [part='base'][data-ring] {
        --war-badge-ring-shadow: 0 0 0
          var(--war-badge-ring-width, calc(var(--war-border-width) * 2))
          var(
            --war-badge-ring-custom,
            var(--war-badge-ring-color, var(--war-color-surface))
          );
      }
      [part='base'][data-elevation='1'] {
        --war-badge-elevation-shadow: var(--war-elevation-sm);
      }
      [part='base'][data-elevation='2'] {
        --war-badge-elevation-shadow: var(--war-elevation-md);
      }
      [part='base'][data-pulse]::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        animation: war-badge-pulse
          var(--war-badge-pulse-duration, calc(var(--war-duration-slow) * 4))
          var(--war-easing-enter) var(--war-badge-pulse-count, 3);
      }
      @keyframes war-badge-pulse {
        from {
          box-shadow: 0 0 0 0
            color-mix(in srgb, var(--war-badge-stroke) 70%, transparent);
        }
        to {
          box-shadow: 0 0 0 var(--war-space-sm)
            color-mix(in srgb, var(--war-badge-stroke) 0%, transparent);
        }
      }
      :host([ribbon]) {
        position: absolute;
        z-index: var(--war-z-base);
      }
      :host([ribbon^='top']) {
        inset-block-start: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon^='bottom']) {
        inset-block-end: var(--war-badge-ribbon-offset, var(--war-space-md));
      }
      :host([ribbon$='start']) {
        inset-inline-start: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon$='end']) {
        inset-inline-end: calc(var(--war-space-xs) * -1);
      }
      :host([ribbon][ribbon-style='corner']) {
        inset-inline: 0;
        inset-inline-end: auto;
        inset-block: 0;
        inset-block-end: auto;
      }
      :host([ribbon][ribbon-style='corner'][ribbon^='bottom']) {
        inset-block: auto 0;
      }
      :host([ribbon][ribbon-style='corner'][ribbon$='end']) {
        inset-inline: auto 0;
      }
      :host([ribbon]) [part='base'] {
        border-radius: var(--war-radius-sm);
      }
      :host([ribbon$='start']:not([ribbon-style='corner'])) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
      }
      :host([ribbon$='end']:not([ribbon-style='corner'])) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
      }
      :host([ribbon='top-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: var(--war-radius-md);
      }
      :host([ribbon='top-end'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-start'][ribbon-style='corner']) [part='base'] {
        border-start-start-radius: 0;
        border-end-start-radius: 0;
        border-end-end-radius: 0;
        border-start-end-radius: var(--war-radius-md);
      }
      :host([ribbon='bottom-end'][ribbon-style='corner']) [part='base'] {
        border-start-end-radius: 0;
        border-end-end-radius: 0;
        border-end-start-radius: 0;
        border-start-start-radius: var(--war-radius-md);
      }
      :host(
        [placement]:not([ribbon]):not([fixed]):not([standalone]):not([inline])
      ),
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: absolute;
        z-index: var(--war-badge-z-index, var(--war-z-base));
      }
      :host(
        [placement][host='interactive']:not([ribbon]):not([fixed]):not(
            [standalone]
          ):not([inline])
      ) {
        pointer-events: none;
      }
      :host(
        [placement^='top']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-start: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement^='bottom']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-block-end: calc(
          var(--war-badge-edge-y) + var(--war-badge-offset-y, 0px) +
            var(--war-badge-stack)
        );
      }
      :host(
        [placement$='start']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-start: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host(
        [placement$='end']:not([ribbon]):not([fixed]):not([standalone]):not(
            [inline]
          )
      ) {
        inset-inline-end: calc(
          var(--war-badge-edge-x) + var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed]:not([ribbon]):not([standalone]):not([inline])) {
        position: fixed;
        --war-badge-safe-inline: max(
          env(safe-area-inset-left, 0px),
          env(safe-area-inset-right, 0px)
        );
      }
      :host([fixed^='top']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-start: calc(
          var(--war-space-md) + env(safe-area-inset-top, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed^='bottom']:not([ribbon]):not([standalone]):not([inline])) {
        inset-block-end: calc(
          var(--war-space-md) + env(safe-area-inset-bottom, 0px) +
            var(--war-badge-offset-y, 0px)
        );
      }
      :host([fixed$='start']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-start: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([fixed$='end']:not([ribbon]):not([standalone]):not([inline])) {
        inset-inline-end: calc(
          var(--war-space-md) + var(--war-badge-safe-inline) +
            var(--war-badge-offset-x, 0px)
        );
      }
      :host([standalone]) {
        position: static;
        margin-inline: var(--war-space-xs);
        vertical-align: baseline;
      }
      :host([inline]) {
        position: static;
        flex: 0 1 auto;
        min-inline-size: 0;
        margin-inline-start: var(--war-space-sm);
      }
      :host([dismissed]),
      :host([data-empty]) {
        display: none;
      }
      :host([column]) {
        justify-content: flex-end;
        inline-size: calc(
          var(--war-badge-box) + var(--war-badge-column-size, 1) * 1ch +
            var(--war-space-sm) * 2
        );
      }
      [part='base'][data-interactive] {
        pointer-events: auto;
      }
      [part='control'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: inherit;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-decoration: none;
        cursor: pointer;
      }
      [part='control']:disabled,
      [part='control'][aria-disabled='true'] {
        cursor: not-allowed;
      }
      [part='base'][data-disabled] {
        opacity: 0.6;
      }
      [part='dismiss'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        margin: 0;
        margin-inline-end: calc(var(--war-space-xs) * -1);
        padding: 0;
        inline-size: 1.25em;
        block-size: 1.25em;
        border: 0;
        border-radius: var(--war-radius-full);
        background: none;
        color: inherit;
        font: inherit;
        line-height: 1;
        cursor: pointer;
      }
      [part='dismiss']:disabled {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        [part='base'][data-clickable]:hover {
          --war-badge-state-shadow: inset 0 0 0 100vmax
            color-mix(in srgb, currentcolor 14%, transparent);
        }
        [part='dismiss']:not(:disabled):hover {
          background: color-mix(in srgb, currentcolor 20%, transparent);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-pulse]::after {
          animation: none;
          box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
        }
      }
      :host([motion='reduce']) [part='base'][data-pulse]::after {
        animation: none;
        box-shadow: 0 0 0 var(--war-border-width) var(--war-badge-stroke);
      }
      @media print {
        [part='base'] {
          box-shadow: none;
          print-color-adjust: exact;
        }
        [part='base'][data-bordered] {
          box-shadow: var(--war-badge-ring-shadow);
        }
        [part='base'][data-pulse]::after {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        ${e(Ht(""))}
      }
      ${e(Ht(":host([forced-preview]) "))}
    `];
	catalog = new s();
	i18n = new Ce(this, this.catalog, () => ({
		numberingSystem: this.numberingSystem,
		pseudo: this.pseudoLocale
	}));
	langOwned = !1;
	seenLocale;
	asyncSource;
	asyncToken = 0;
	cancelAsync;
	lastCount;
	autoDelta;
	lastSignature;
	reportedCount;
	popTimer;
	ownRole = !1;
	overflow = !1;
	hasBoundIntegration = !1;
	pendingOverflow;
	seen = 0;
	tipTimer;
	announceTimer;
	unbindAggregate;
	hovered = !1;
	focused = !1;
	pinned = !1;
	detailsDismissed = !1;
	messageTimer;
	pending = /* @__PURE__ */ new Map();
	lastDescription;
	baseline;
	unbindFlip;
	hostVars = /* @__PURE__ */ new Set();
	baseVars = /* @__PURE__ */ new Set();
	internals;
	themeApplied = !1;
	stateHovered = !1;
	stateFocused = !1;
	invalidValue = !1;
	pendingFault;
	faultCount = 0;
	lastGoodView;
	lastGoodDisplay;
	lastHealth;
	heldChanges = /* @__PURE__ */ new Map();
	log = new ke(mt);
	warnings = new ke(mt);
	stats = {
		renders: 0,
		totalMs: 0,
		lastMs: 0,
		maxMs: 0,
		overBudget: 0,
		layoutReads: 0
	};
	features = /* @__PURE__ */ new Map();
	stopSize;
	stopVisible;
	lastSize;
	constructor() {
		super(), this.variant = "neutral", this.size = "md", this.appearance = "filled", this.shape = "pill", this.pulse = !1, this.pulseCount = Ze, this.ring = !1, this.elevation = 0, this.icon = "", this.text = "", this.ribbonStyle = "ribbon", this.overlap = "rectangular", this.standalone = !1, this.host = "interactive", this.bordered = !1, this.inline = !1, this.autoFlip = !1, this.secondary = !1, this.clip = !1, this.label = "", this.live = !1, this.clickable = !1, this.disabled = !1, this.dismissible = !1, this.dismissed = !1, this.dismissLabel = "Dismiss", this.max = U, this.showZero = !1, this.dot = !1, this.format = "cap", this.numberingSystem = "", this.currency = "", this.unit = "", this.unitSystem = "", this.relativeDate = !1, this.calendar = "", this.timeZone = "", this.bidi = "auto", this.isolate = !0, this.abbreviate = !1, this.pseudoLocale = "off", this.writingMode = "horizontal-tb", this.lineHeight = 0, this.animateChanges = !1, this.hideWhenEmpty = !1, this.maxChars = K, this.fallback = "–", this.asyncStatus = "idle", this.hideZero = !1, this.clearOn = "none", this.tooltipDelay = et, this.announced = "", this.tooltip = "", this.showOnFocus = !0, this.textAlternative = "sr", this.announce = !1, this.announceLevel = "concise", this.motion = "auto", this.touchTargets = !1, this.forcedPreview = !1, this.changeSummary = "", this.announcement = "", this.tooltipOpen = !1, this.slottedText = "", this.slottedIcon = !1, this.slottedTooltip = !1, this.slottedEmpty = !1, this.selected = !1, this.loading = !1, this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.paused = !1, this.lazy = !0, this.lazyParts = !1, this.resizeMode = "none", this.minSize = 0, this.emptyText = "", this.invalidContent = "", this.compact = !1, this.partsReady = !1, this.featureStates = {};
		try {
			this.internals = this.attachInternals();
		} catch {
			this.internals = void 0;
		}
	}
	emit(e, t, n = {}) {
		u.testHooks && this.log.push({
			type: `war-${e}`,
			at: this.activeClock.now()
		});
		try {
			return super.emit(e, t, n);
		} catch (e) {
			let t = globalThis.reportError;
			return t ? t(e) : console.error(e), !0;
		}
	}
	warn(e) {
		this.diagnosticsOn && this.warnings.push(e), f("war-badge", e, u.development || p());
	}
	get diagnosticsOn() {
		return u.diagnosticsEnabled || p();
	}
	get activeClock() {
		return this.clock ?? we;
	}
	later(e, t) {
		return this.activeClock.setTimeout(e, t);
	}
	cancel(e) {
		e !== void 0 && this.activeClock.clearTimeout(e);
	}
	say(e, t, n) {
		let r = d(this.language);
		r !== "en" && Ie.load(r);
		let i = Ie.format(e, r, n);
		return i === e ? t : i;
	}
	willUpdate(e) {
		if (e.has("variant") && (this.variant = v(this.variant, _, "neutral")), e.has("appearance") && (this.appearance = v(this.appearance, y, "filled")), e.has("shape") && (this.shape = v(this.shape, ze, "pill")), e.has("size")) {
			let e = v(this.size, H, void 0);
			e ? this.size = e : Bt(this.size) === void 0 && (this.size = "md");
		}
		if (e.has("status") && this.status !== void 0) {
			let e = v(this.status, Et, void 0);
			e === void 0 && this.warn(`unknown status "${String(this.status)}" ignored.`), this.status = e;
		}
		e.has("ribbon") && this.ribbon !== void 0 && (this.ribbon = v(this.ribbon, Be, void 0)), e.has("ribbonStyle") && (this.ribbonStyle = v(this.ribbonStyle, Ve, "ribbon"));
		for (let t of ["placement", "fixed"]) {
			let n = this[t];
			if (e.has(t) && n != null) {
				let e = v(n, Be, void 0);
				e === void 0 && this.warn(`invalid ${t} "${String(n)}" ignored.`), this[t] = e;
			}
		}
		e.has("theme") && this.theme != null && (this.theme = v(this.theme, S, "auto")), e.has("density") && this.density != null && (this.density = v(this.density, C, void 0)), e.has("overlap") && (this.overlap = v(this.overlap, He, "rectangular")), e.has("host") && (this.host = v(this.host, Ue, "interactive"));
		for (let t of ["offsetX", "offsetY"]) {
			let n = this[t];
			e.has(t) && n != null && jt(n) === void 0 && (this.warn(`invalid ${t} "${String(n)}" ignored.`), this[t] = void 0);
		}
		if (e.has("zIndex") && this.zIndex != null) {
			let e = Number(this.zIndex);
			Number.isFinite(e) ? this.zIndex = Math.round(g(e, 0, Ke)) : (this.warn(`invalid z-index "${String(this.zIndex)}" ignored.`), this.zIndex = void 0);
		}
		e.has("elevation") && (this.elevation = Math.round(g(Number(this.elevation), 0, Ye, 0))), e.has("pulseCount") && (this.pulseCount = Math.round(g(Number(this.pulseCount), 1, Xe, Ze))), (e.has("text") || e.has("icon") || e.has("label")) && (this.text = typeof this.text == "string" ? this.text : "", this.icon = typeof this.icon == "string" ? this.icon : "", this.label = typeof this.label == "string" ? this.label : ""), e.has("motion") && (this.motion = v(this.motion, ct, "auto")), this.validateLocale(e), e.has("textAlternative") && (this.textAlternative = v(this.textAlternative, lt, "sr")), e.has("announceLevel") && (this.announceLevel = v(this.announceLevel, ut, "concise")), e.has("tooltip") && (this.tooltip = typeof this.tooltip == "string" ? this.tooltip.trim() : ""), e.has("color") && this.color !== void 0 && !this.customFill && this.warn(`invalid color "${String(this.color)}" ignored.`), this.validateInteraction(e);
	}
	validateLocale(e) {
		e.has("pseudoLocale") && (this.pseudoLocale = v(this.pseudoLocale, ve, "off")), e.has("bidi") && (this.bidi = v(this.bidi, be, "auto")), e.has("writingMode") && (this.writingMode = v(this.writingMode, ye, "horizontal-tb"));
		for (let t of [
			"numberingSystem",
			"currency",
			"unit",
			"unitSystem",
			"calendar",
			"timeZone"
		]) e.has(t) && typeof this[t] != "string" && (this[t] = "");
		if (e.has("messages")) for (let [e, t] of Object.entries(this.messages ?? {})) {
			let n = this.catalog.register(e, t);
			for (let [t, r] of Object.entries(n)) this.warn(`invalid message "${t}" for ${e}: ${r.join(", ")}.`);
		}
		if (e.has("messageFormat") && this.messageFormat != null) {
			let e = ee(this.messageFormat);
			e.length && (this.warn(`invalid messageFormat ignored: ${e.join(", ")}.`), this.messageFormat = void 0);
		}
		if (e.has("locale")) {
			let e = k(this.locale);
			this.locale != null && this.locale !== "" && !e && this.warn(`invalid locale "${String(this.locale)}" ignored.`), e ? (this.setAttribute("lang", e), this.langOwned = !0) : this.langOwned &&= (this.removeAttribute("lang"), !1), this.i18n.refresh();
		}
	}
	validateInteraction(e) {
		if (e.has("href") && this.href != null && Dt(this.href) === void 0 && (this.warn("invalid or unsafe href ignored."), this.href = void 0), e.has("clearOn") && (this.clearOn = v(this.clearOn, $e, "none")), e.has("tooltipDelay") && (this.tooltipDelay = Math.round(g(Number(this.tooltipDelay), 0, tt, et))), e.has("tooltip") && this.tooltip.length > nt && (this.tooltip = this.tooltip.slice(0, nt).trim()), e.has("dismissLabel") && typeof this.dismissLabel != "string" && (this.dismissLabel = "Dismiss"), e.has("column") && this.column != null) {
			let e = Number(this.column);
			!Number.isFinite(e) || e < 1 ? (this.warn(`invalid column "${String(this.column)}" ignored.`), this.column = void 0) : this.column = Math.min(Math.round(e), rt);
		}
		if (e.has("text") && typeof this.text != "string" && (this.text = typeof this.text == "number" ? String(this.text) : ""), e.has("value") && (Tt(this.value) ? (this.asyncSource = this.value, this.value = void 0, this.bindAsync()) : this.asyncSource !== void 0 && (this.asyncSource = void 0, this.unbindAsync(), this.asyncStatus = "idle", this.resolved = void 0)), e.has("max") && (this.max = Math.round(g(Number(this.max), 1, W, U))), this.value === null && (this.value = void 0), (e.has("value") || e.has("max")) && this.value != null) {
			let t = Number(this.value);
			if (!Number.isFinite(t)) this.warn(`invalid value "${String(this.value)}" ignored.`), this.value = e.get("value"), this.pendingOverflow = void 0;
			else {
				let n = Math.round(t), r = n > this.max;
				this.value = g(n, 0, this.max), this.overflow = this.pendingOverflow ?? (e.has("value") ? r : this.overflow || r), this.pendingOverflow = void 0;
			}
		}
		if (e.has("persistKey") && (this.seen = kt(this.persistKey), this.seen > 0 && this.value != null)) {
			let e = this.value, t = Math.max(0, e - this.seen);
			t !== e && (this.value = t, this.overflow = !1, this.emit("change", {
				value: t,
				previous: e,
				reason: "restore"
			}));
		}
		(e.has("value") || e.has("max") || e.has("live")) && this.live && this.counterText !== void 0 && this.scheduleAnnounce(!this.hasUpdated), this.syncContent();
	}
	connectedCallback() {
		super.connectedCallback(), this.disposables.add(this.clearTimers), this.disposables.add(() => this.unbindAsync()), this.disposables.add(() => {
			this.cancel(this.popTimer), this.popTimer = void 0, this.removeAttribute("data-pop");
		}), this.hasUpdated && this.asyncSource !== void 0 && this.bindAsync(), this.hasUpdated && (this.syncAnchoring(), this.syncIntegration()), this.disposables.add(() => this.unbindObservers()), this.bindObservers(), this.bindStateEvents();
	}
	bindStateEvents() {
		let e = (e, t) => {
			this.addEventListener(e, t), this.disposables.add(() => this.removeEventListener(e, t));
		}, t = () => this.removeAttribute("data-tooltip-dismissed");
		e("pointerenter", () => this.setInteraction({ hovered: !0 })), e("pointerleave", () => {
			t(), this.setInteraction({ hovered: !1 });
		}), e("focusin", () => this.setInteraction({ focused: !0 })), e("focusout", () => {
			t(), this.setInteraction({ focused: !1 });
		}), e("keydown", (e) => {
			e.key === "Escape" && this.slottedTooltip && this.setAttribute("data-tooltip-dismissed", "");
		});
	}
	setInteraction(e) {
		this.stateHovered = e.hovered ?? this.stateHovered, this.stateFocused = e.focused ?? this.stateFocused, this.syncStates();
	}
	get isEmpty() {
		return this.dot || !this.visibleText && this.icon === "" && !this.slottedIcon;
	}
	get states() {
		let e = {
			hovered: this.stateHovered,
			focused: this.stateFocused,
			selected: this.selected,
			disabled: this.disabled,
			loading: this.loading,
			empty: this.isEmpty
		};
		return w.filter((t) => e[t]);
	}
	syncStates() {
		let e = this.states;
		e.length ? this.setAttribute("data-state", e.join(" ")) : this.removeAttribute("data-state");
		let t = this.internals?.states;
		if (t) for (let n of w) try {
			e.includes(n) ? t.add(n) : t.delete(n);
		} catch {}
	}
	get resolvedTheme() {
		let e = this.ownerDocument.defaultView;
		return D(this, this.theme ?? "auto", e?.matchMedia?.("(prefers-color-scheme: dark)").matches ?? !1);
	}
	syncTheme() {
		this.theme && this.theme !== "auto" ? (this.setAttribute("data-war-theme", this.theme), this.themeApplied = !0) : this.themeApplied &&= (this.removeAttribute("data-war-theme"), !1);
		let e = this.density ?? ae(this);
		e ? this.setAttribute("data-density", e) : this.removeAttribute("data-density");
	}
	syncBaseVars() {
		let e = this.renderRoot.querySelector("[part=base]");
		if (!e) return;
		let t = this.customFill, n = Bt(this.size), r = String(this.ringColor ?? "").trim(), i = {
			"--war-badge-custom-size": !v(this.size, H, void 0) && n !== void 0 ? `${n}px` : void 0,
			"--war-badge-custom-value": t?.value,
			"--war-badge-custom-foreground": this.customForeground,
			"--war-badge-ring-custom": $(r) ? r : void 0,
			"--war-badge-pulse-count": this.pulse ? String(this.pulseCount) : void 0
		};
		for (let [t, n] of Object.entries(i)) n === void 0 ? this.baseVars.delete(t) && e.style.removeProperty(t) : (e.style.getPropertyValue(t) !== n && e.style.setProperty(t, n), this.baseVars.add(t));
	}
	clearTimers = () => {
		this.cancel(this.tipTimer), this.cancel(this.announceTimer), this.cancel(this.messageTimer), this.tipTimer = void 0, this.announceTimer = void 0, this.messageTimer = void 0;
	};
	unbindAsync() {
		this.asyncToken += 1;
		let e = this.cancelAsync;
		this.cancelAsync = void 0, e?.();
	}
	bindAsync() {
		this.unbindAsync();
		let e = this.asyncSource, t = this.asyncToken, n = () => t === this.asyncToken, r = (e) => {
			n() && (this.resolved = e, this.asyncStatus = "ready");
		}, i = (e) => {
			n() && (this.asyncStatus = "error", this.emit("error", e));
		};
		if (this.asyncStatus = "loading", this.resolved = void 0, St(e)) e.then(r, i);
		else if (Ct(e)) {
			let t = e[Symbol.asyncIterator]();
			this.cancelAsync = () => {
				Promise.resolve(t.return?.()).catch(() => void 0);
			}, (async () => {
				try {
					for (;;) {
						let e = await t.next();
						if (!n() || e.done) return;
						r(e.value);
					}
				} catch (e) {
					i(e);
				}
			})();
		} else if (wt(e)) try {
			let t = e.subscribe({
				next: r,
				error: i
			});
			typeof t == "function" ? this.cancelAsync = t : t && typeof t.unsubscribe == "function" && (this.cancelAsync = () => t.unsubscribe());
		} catch (e) {
			i(e);
		}
		else this.asyncStatus = "idle";
	}
	get isAsync() {
		return this.asyncSource !== void 0;
	}
	get language() {
		return k(this.fixedLocale) || k(this.locale) || this.lang || this.ownerDocument.documentElement.lang || void 0;
	}
	get numberLocale() {
		return k(this.language) ?? this.i18n.locale;
	}
	t(e, t) {
		return this.i18n.message(e, t);
	}
	digits(e) {
		return this.numberingSystem ? xe(e, this.numberLocale, this.numberingSystem) : e;
	}
	get measured() {
		return this.format === "locale" || this.currency !== "" || this.unit !== "" || Object.keys(this.numberFormat ?? {}).length > 0;
	}
	measure(e, t) {
		return fe(e, {
			locale: this.numberLocale,
			numberFormat: this.numberFormat ?? {},
			numberingSystem: this.numberingSystem,
			currency: this.currency,
			unit: this.unit,
			unitSystem: this.unitSystem,
			long: t
		});
	}
	shownCount(e) {
		if (this.maxPoints > 0 && e > this.maxPoints) return this.digits(De(e, {
			maxPoints: this.maxPoints,
			sampling: this.sampling,
			locale: this.language
		}).text);
		if (typeof this.formatter == "function") try {
			let t = this.formatter(e);
			if (typeof t == "string") return t;
		} catch (e) {
			this.recordFault("formatter", e);
		}
		return this.measured ? this.measure(e, !1) || String(e) : this.digits(xt(e, {
			max: this.max,
			format: this.format,
			locale: this.language
		}));
	}
	get dateValue() {
		return le(this.date);
	}
	dateText(e) {
		return pe(this.dateValue, {
			locale: this.numberLocale,
			dateFormat: this.dateFormat ?? (e ? { dateStyle: "full" } : {}),
			calendar: this.calendar,
			timeZone: this.timeZone,
			numberingSystem: this.numberingSystem,
			relative: this.relativeDate,
			now: /* @__PURE__ */ new Date()
		});
	}
	get direction() {
		if (this.pseudoLocale === "mirror" || this.pseudoLocale === "full") return "rtl";
		let e = this.getAttribute("dir")?.trim().toLowerCase();
		if (e === "ltr" || e === "rtl") return e;
		if (e === "auto") return M(this.directionText) ?? this.i18n.direction;
		let t = k(this.locale);
		return t ? l(t) : Se(this) ?? this.i18n.direction;
	}
	get directionText() {
		return this.slottedText || this.text.trim() || this.label.trim();
	}
	arrowMove(e) {
		return j(e, this.direction);
	}
	setMessages(e, t) {
		let n = this.catalog.register(e, t);
		return this.requestUpdate(), n;
	}
	formatMessage(e, t) {
		return this.i18n.message(e, t);
	}
	pluralCategory(e) {
		try {
			return new Intl.PluralRules(this.i18n.locale, this.pluralRules).select(e);
		} catch {
			return new Intl.PluralRules(this.i18n.locale).select(e);
		}
	}
	sortLabels(e) {
		let t;
		try {
			t = new Intl.Collator(this.numberLocale, this.collator);
		} catch {
			t = new Intl.Collator(this.numberLocale);
		}
		return e.map((e) => typeof e == "string" ? e : "").sort((e, n) => e && n ? t.compare(e, n) : Number(!e) - Number(!n));
	}
	get templateLabel() {
		if (this.messageFormat == null) return "";
		let e = this.content.count ?? 0;
		try {
			return o(this.messageFormat, this.i18n.locale, { count: e });
		} catch {
			return "";
		}
	}
	get labelText() {
		return this.label.trim() || this.templateLabel;
	}
	statusText(e) {
		return this.t(`badgeStatus${e[0]?.toUpperCase()}${e.slice(1)}`);
	}
	cornerText(e) {
		return this.t(`badgeCorner${e.split("-").map((e) => `${e[0]?.toUpperCase()}${e.slice(1)}`).join("")}`);
	}
	get maxCharsValue() {
		return g(Math.trunc(Number(this.maxChars)), 1, gt, K);
	}
	get content() {
		let e = this.baseContent, t = this.maxCharsValue;
		if (this.isInvalid && this.invalidContent.trim() !== "") {
			let e = this.invalidContent.trim();
			return {
				display: X(e, t),
				full: e,
				count: void 0
			};
		}
		if (e.display === "" && this.emptyText.trim() !== "" && this.hasNoContent) {
			let e = this.emptyText.trim();
			return {
				display: X(e, t),
				full: e,
				count: void 0
			};
		}
		return e;
	}
	get summarisedExact() {
		let e = this.baseContent.count;
		return this.maxPoints > 0 && e !== void 0 && e > this.maxPoints ? this.digits(String(e)) : void 0;
	}
	get hasNoContent() {
		return !this.dot && !this.isAsync && !this.slottedText && !this.text.trim() && !this.statusName && this.icon === "" && !this.slottedIcon;
	}
	get isInvalid() {
		return this.isAsync ? !1 : typeof this.value == "number" && Number.isNaN(this.value) ? !0 : this.count != null && Oe(this.count);
	}
	get baseContent() {
		let e = this.maxCharsValue, t = {
			display: "",
			full: "",
			count: void 0
		}, n = (e) => {
			let t = this.measured ? this.measure(e, !0) : this.digits(String(e));
			return t === String(e) ? void 0 : t;
		};
		if (this.isAsync) {
			if (this.asyncStatus === "loading") return {
				display: q,
				full: q,
				count: void 0
			};
			if (this.asyncStatus === "error") {
				let t = String(this.fallback ?? "");
				return {
					display: X(t, e),
					full: t,
					count: void 0
				};
			}
		}
		if (this.value != null && !this.isAsync) {
			let t = this.value;
			return {
				display: X(this.overflow ? `${this.measured ? this.shownCount(this.max) : this.digits(String(this.max))}+` : this.shownCount(t), e),
				full: String(t),
				count: t,
				spoken: n(t)
			};
		}
		if (typeof this.text == "string" && this.text.trim() !== "") return t;
		let r = Y(this.isAsync ? this.resolved : this.count);
		if (r === void 0 || r === 0 && !this.showZero) {
			let e = r === void 0 && !this.isAsync ? this.dateText(!1) : "";
			return e ? {
				display: e,
				full: e,
				count: void 0,
				spoken: this.dateText(!0)
			} : t;
		}
		return {
			display: X(this.shownCount(r), e),
			full: String(r),
			count: r,
			spoken: n(r)
		};
	}
	get suffixText() {
		let e = typeof this.suffix == "string" ? this.suffix.trim().slice(0, 8) : "";
		return e !== "" && this.content.display !== "" ? e : "";
	}
	get deltaInfo() {
		let e;
		if (this.delta === "auto") e = this.autoDelta;
		else if (this.delta !== void 0 && this.delta !== null && this.delta !== "") {
			let t = Number(this.delta);
			e = Number.isFinite(t) ? Math.trunc(t) : void 0;
		}
		if (e === void 0) return;
		let t = e > 0 ? "up" : e < 0 ? "down" : "flat", n = X(this.digits(xt(Math.min(Math.abs(e), 2 ** 53 - 1), {
			max: this.max,
			locale: this.language,
			format: this.format === "locale" ? "locale" : "compact"
		})), this.maxCharsValue);
		return {
			trend: t,
			text: t === "up" ? `▲ +${n}` : t === "down" ? `▼ −${n}` : "▬ 0",
			label: t === "flat" ? this.t("badgeDeltaNone") : this.t(t === "up" ? "badgeDeltaUp" : "badgeDeltaDown", { size: n })
		};
	}
	get contentActive() {
		return this.dot || this.isAsync || this.count != null || this.dateValue !== void 0 || this.deltaInfo !== void 0;
	}
	get reducedMotion() {
		return this.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches === !0;
	}
	syncContent() {
		let e = this.isAsync ? Y(this.resolved) : Y(this.value ?? this.count);
		e !== this.lastCount && (e !== void 0 && this.lastCount !== void 0 && (this.autoDelta = e - this.lastCount), this.lastCount = e);
		let t = this.hideWhenEmpty && this.isEmpty && !this.dot && this.deltaInfo === void 0;
		this.toggleAttribute("data-hidden", t), this.isAsync && this.asyncStatus === "loading" ? this.setAttribute("aria-busy", "true") : this.loading || this.removeAttribute("aria-busy");
		let n = this.contentActive;
		n && !this.hasAttribute("role") ? (this.setAttribute("role", "status"), this.ownRole = !0) : !n && this.ownRole && (this.removeAttribute("role"), this.ownRole = !1);
		let r = this.content, i = this.deltaInfo, a = [
			this.dot && r.display === "" ? this.labelText || this.t("badgeNew") : this.labelText,
			r.display === "" ? "" : `${r.spoken ?? r.full}${this.suffixText}`,
			i?.label ?? ""
		].filter((e) => e).join(" ");
		n && a && !t ? this.setAttribute("aria-label", a) : this.contentLabelSet && this.removeAttribute("aria-label"), this.contentLabelSet = n && a !== "" && !t;
	}
	contentLabelSet = !1;
	reportContentChange() {
		if (this.value != null) {
			this.lastSignature = void 0;
			return;
		}
		let e = this.content, t = `${e.display}|${this.deltaInfo?.text ?? ""}`;
		this.lastSignature !== void 0 && t !== this.lastSignature && (this.emit("change", {
			value: e.count ?? 0,
			previous: this.reportedCount ?? 0,
			reason: "display",
			count: e.count,
			display: e.display,
			full: e.full
		}), this.pop()), this.lastSignature = t, this.reportedCount = e.count;
	}
	pop() {
		this.animateChanges && !this.reducedMotion && this.popTimer === void 0 && (this.setAttribute("data-pop", ""), this.popTimer = this.later(() => {
			this.popTimer = void 0, this.removeAttribute("data-pop");
		}, _t));
	}
	get counterText() {
		let e = this.content.display;
		return e === "" ? void 0 : e;
	}
	scheduleAnnounce(e) {
		this.cancel(this.announceTimer), this.announceTimer = void 0;
		let t = () => {
			this.announceTimer = void 0, this.announced = [this.counterText ?? "", this.labelText].join(" ").trim();
		};
		e ? t() : this.announceTimer = this.later(t, it);
	}
	get isLink() {
		return this.href != null && Dt(this.href) !== void 0;
	}
	get isControl() {
		return this.isLink || this.clickable;
	}
	interact(e) {
		this.emit("interaction", {
			action: e,
			value: this.value ?? null
		});
	}
	setValue(e, t) {
		if (!Number.isFinite(e)) return !1;
		let n = Math.round(e), r = g(n, 0, this.max), i = n > this.max, a = this.value ?? 0;
		return r === this.value && i === this.overflow ? !1 : (this.pendingOverflow = i, this.overflow = i, this.value = r, this.emit("change", {
			value: r,
			previous: a,
			reason: t
		}), !0);
	}
	increment(e = 1) {
		return typeof e == "number" && Number.isFinite(e) && this.setValue((this.value ?? 0) + e, "increment"), this.value ?? 0;
	}
	decrement(e = 1) {
		return typeof e == "number" && Number.isFinite(e) && this.setValue((this.value ?? 0) - e, "decrement"), this.value ?? 0;
	}
	reset() {
		return this.setValue(0, "reset"), this.value ?? 0;
	}
	clear() {
		if (this.value == null || this.value === 0) return !1;
		let e = this.value, t = this.setValue(0, "clear");
		return t && (this.seen = Math.min(this.seen + e, W), this.persistKey && At(this.persistKey, this.seen), this.interact("clear")), t;
	}
	resetSeen() {
		this.seen = 0, At(this.persistKey, void 0);
	}
	dismiss() {
		return this.dismissed || this.disabled || !this.emit("dismiss", { value: this.value ?? null }, { cancelable: !0 }) ? !1 : (this.dismissed = !0, this.hideTip(), this.interact("dismiss"), !0);
	}
	restore() {
		return this.dismissed ? (this.dismissed = !1, this.interact("restore"), !0) : !1;
	}
	hideTip() {
		clearTimeout(this.tipTimer), this.tipTimer = void 0, this.hovered = this.focused = this.pinned = this.detailsDismissed = !1, this.tooltipOpen = !1;
	}
	handleControlClick = (e) => {
		if (this.disabled) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		let t = this.isLink ? "link" : "button";
		this.emit("click", { type: t }, { cancelable: !0 }) ? this.interact("click") : e.preventDefault();
	};
	handleDismissClick = (e) => {
		e.stopPropagation(), this.dismiss();
	};
	syncIntegration() {
		this.feature("clear")?.bindClear(this), this.feature("aggregate")?.bindAggregate(this);
	}
	get placed() {
		return this.placement != null && !this.ribbon && !this.fixed && !this.standalone && !this.inline;
	}
	setHostVar(e, t) {
		t === void 0 ? this.hostVars.delete(e) && this.style.removeProperty(e) : (this.style.setProperty(e, t), this.hostVars.add(e));
	}
	clippedByAncestor() {
		let e = this.ownerDocument.defaultView;
		if (!e) return !1;
		for (let t = this.parentElement; t; t = t.parentElement) {
			let n = e.getComputedStyle(t);
			if ([
				n.overflow,
				n.overflowX,
				n.overflowY
			].some((e) => e && e !== "visible")) return !0;
			if (n.position && n.position !== "static") return !1;
		}
		return !1;
	}
	syncAnchoring() {
		this.setHostVar("--war-badge-offset-x", jt(this.offsetX)), this.setHostVar("--war-badge-offset-y", jt(this.offsetY)), this.setHostVar("--war-badge-z-index", this.zIndex == null ? void 0 : String(this.zIndex)), this.toggleAttribute("data-contained", this.placed && !this.clip && this.clippedByAncestor()), this.feature("flip")?.syncFlip(this);
	}
	updated(e) {
		this.setAttribute("data-health", this.health), (e.has("lazyParts") || e.has("resizeMode") || e.has("minSize")) && this.bindObservers(), this.reportContentChange(), this.syncTheme(), this.syncBaseVars(), this.syncStates(), this.syncAnchoring(), this.checkContrast(), (e.has("clearOn") || !this.hasBoundIntegration) && this.feature("clear")?.bindClear(this), (e.has("aggregate") || !this.hasBoundIntegration) && this.feature("aggregate")?.bindAggregate(this), this.hasBoundIntegration = !0, e.has("column") && this.setHostVar("--war-badge-column-size", this.column == null ? void 0 : String(this.column)), this.toggleAttribute("data-empty", this.hideZero && this.value === 0), (e.has("label") || e.has("text") || e.has("icon") || e.has("status")) && !this.label.trim() && !this.visibleText && !this.icon && this.warn("a badge without visible text needs a label."), !this.focusable && (this.hovered || this.focused || this.pinned) && this.hideTip(), this.baseline ??= this.snapshot();
		let t = this.describe();
		if (this.lastDescription === void 0) this.lastDescription = t;
		else if (t !== this.lastDescription && (this.lastDescription = t, this.announce && this.announceLevel !== "off")) {
			let e = this.announceLevel === "verbose" ? t : this.accessibleName;
			e && this.queueAnnouncement("content", e);
		}
	}
	get focusable() {
		return this.tooltip !== "";
	}
	get selfFocusable() {
		return this.focusable && !this.isControl && !this.dismissible;
	}
	get accessibleName() {
		return this.labelText || this.visibleText;
	}
	details() {
		let e = this.visibleText, t = [];
		!e && !this.icon && !this.slottedIcon ? t.push(this.t("badgeDot")) : G.test(e) && t.push(this.t("badgeCount", { value: e }));
		let n = this.statusName;
		return n && this.statusText(n).toLowerCase() !== e.toLowerCase() && t.push(this.t("badgeStatusIs", { status: this.statusText(n) })), this.ribbon ? t.push(this.t("badgeRibbonAt", { corner: this.cornerText(this.ribbon) })) : this.fixed ? t.push(this.t("badgeFixedTo", { corner: this.cornerText(this.fixed) })) : this.placed && this.placement && t.push(this.t("badgeAnchoredTo", { corner: this.cornerText(this.placement) })), t;
	}
	describe() {
		return [this.accessibleName, ...this.details()].filter(Boolean).join("; ");
	}
	focus(e) {
		let t = this.renderRoot?.querySelector("[part=base]");
		this.selfFocusable && t ? t.focus(e) : super.focus(e);
	}
	get keymap() {
		return pt;
	}
	get keyboardAlternatives() {
		return [{
			pointer: "hover",
			keys: [
				"Tab",
				"Enter",
				"Space"
			],
			label: this.t("badgeAltHover")
		}, {
			pointer: "leave",
			keys: ["Escape"],
			label: this.t("badgeAltLeave")
		}];
	}
	snapshot() {
		return {
			text: this.visibleText,
			status: this.statusName ?? "",
			variant: this.statusName ? Z[this.statusName].tone : this.variant,
			placement: this.placement ?? this.ribbon ?? this.fixed ?? ""
		};
	}
	describeChanges() {
		let e = this.baseline ?? this.snapshot(), t = this.snapshot(), n = [], r = this.t("badgeNone"), i = (e) => e ? this.statusText(e) : r;
		if (e.text !== t.text) {
			if (G.test(e.text) && G.test(t.text)) {
				let r = Number(c(t.text)) - Number(c(e.text));
				n.push(this.t(r > 0 ? "badgeChangeCountUp" : "badgeChangeCountDown", {
					delta: this.digits(String(Math.abs(r))),
					from: e.text,
					to: t.text
				}));
			} else n.push(this.t("badgeChangeText", {
				from: e.text,
				to: t.text
			}));
		}
		e.status !== t.status && n.push(e.status ? this.t("badgeChangeStatusFrom", {
			from: i(e.status),
			to: i(t.status)
		}) : this.t("badgeChangeStatusSet", { to: i(t.status) })), e.variant !== t.variant && n.push(this.t("badgeChangeTone", {
			from: e.variant,
			to: t.variant
		})), e.placement !== t.placement && n.push(this.t("badgeChangeAnchor", {
			from: e.placement ? this.cornerText(e.placement) : r,
			to: t.placement ? this.cornerText(t.placement) : r
		}));
		let a = n.slice(0, ft);
		n.length > a.length && a.push(this.t("badgeChangeMore", { n: n.length - a.length }));
		let o = a.length ? this.t("badgeChanged", { changes: a.join("; ") }) : this.t("badgeNoChanges");
		return this.baseline = t, this.changeSummary = o, this.queueAnnouncement("summary", o), o;
	}
	queueAnnouncement(e, t) {
		this.pending.set(e, t), this.cancel(this.messageTimer), this.messageTimer = this.later(() => {
			this.messageTimer = void 0;
			let e = [...this.pending.values()].join(". ");
			this.pending.clear(), this.announcement = e, e && this.emit("announce", { message: e });
		}, dt);
	}
	disconnectedCallback() {
		clearTimeout(this.messageTimer), this.messageTimer = void 0, this.pending.clear(), super.disconnectedCallback();
	}
	refreshTooltip() {
		let e = this.focusable && !this.dismissed && !this.detailsDismissed && (this.hovered || this.focused && this.showOnFocus || this.pinned), t = e && !this.tooltipOpen;
		this.tooltipOpen = e, t && this.interact("tooltip");
	}
	step(e) {
		this.announce && this.announceLevel !== "off" && this.queueAnnouncement("step", e);
	}
	handleKeydown = (e) => {
		if (this.dismissible && (e.key === "Delete" || e.key === "Backspace")) {
			e.preventDefault(), this.dismiss();
			return;
		}
		if (!this.focusable || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
		let t = pt.find((t) => t.key === e.key);
		if (t) {
			if (t.action === "dismiss-details") {
				if (!this.tooltipOpen) return;
				this.detailsDismissed = !0, this.pinned = !1, e.stopPropagation(), this.step("Details dismissed");
			} else {
				if (!this.selfFocusable) return;
				e.preventDefault(), this.tooltipOpen ? (this.detailsDismissed = !0, this.pinned = !1, this.step("Details hidden")) : (this.detailsDismissed = !1, this.pinned = !0, this.step(`Details shown: ${this.tooltip}`));
			}
			this.refreshTooltip(), this.emit("key-action", {
				key: e.key,
				action: t.action
			});
		}
	};
	handleFocus = () => {
		this.focused = !0, this.detailsDismissed = !1, this.refreshTooltip();
	};
	handleBlur = () => {
		this.focused = this.pinned = this.detailsDismissed = !1, this.refreshTooltip();
	};
	handlePointerEnter = (e) => {
		if (e.pointerType === "touch") return;
		this.detailsDismissed = !1, clearTimeout(this.tipTimer);
		let t = () => {
			this.tipTimer = void 0, this.hovered = !0, this.refreshTooltip();
		};
		this.tooltipDelay === 0 || !this.focusable ? t() : this.tipTimer = setTimeout(t, this.tooltipDelay);
	};
	handlePointerLeave = () => {
		clearTimeout(this.tipTimer), this.tipTimer = void 0, this.hovered = this.detailsDismissed = !1, this.refreshTooltip();
	};
	get customFill() {
		let e = String(this.color ?? "").trim();
		if ($(e)) return {
			value: e,
			kind: "solid"
		};
		if (Ft(e)) return {
			value: e,
			kind: "gradient"
		};
	}
	get customForeground() {
		let e = String(this.foreground ?? "").trim();
		return $(e) ? e : void 0;
	}
	get iconGlyph() {
		return Object.prototype.hasOwnProperty.call(J, this.icon) ? J[this.icon] : this.icon;
	}
	get statusName() {
		return this.status && this.status in Z ? this.status : void 0;
	}
	get visibleText() {
		return this.slottedText || this.counterText || this.text.trim() || this.statusName || "";
	}
	checkContrast() {
		let e = this.customFill, t = !1;
		if (e && (e.kind === "gradient" || this.appearance === "filled")) {
			let n = this.renderRoot.querySelector("[part=base]"), r = this.customForeground ?? (n ? this.ownerDocument.defaultView?.getComputedStyle(n).color : void 0);
			if (r) {
				let n = (e.kind === "gradient" ? zt(e.value) : [e.value]).map((e) => Rt(e, r)).filter((e) => e !== void 0);
				t = n.length > 0 && Math.min(...n) < Qe;
			}
		}
		t !== this.hasAttribute("data-contrast-warning") && this.toggleAttribute("data-contrast-warning", t), t && this.warn(`the custom colour has less than ${Qe}:1 contrast with its text.`);
	}
	handleSlot = (e) => {
		let t = e.target, n = t.assignedNodes({ flatten: !0 });
		t.name === "icon" ? this.slottedIcon = n.length > 0 : t.name === "tooltip" ? this.slottedTooltip = n.length > 0 : t.name === "empty" ? this.slottedEmpty = n.length > 0 : this.slottedText = n.map((e) => e.textContent ?? "").join("").trim();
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
		let t = u.properties;
		for (let [n, r] of Object.entries(e)) t[n] && !t[n].state ? this[n] = r : this.warn(`updateData ignored unknown property "${n}".`);
		return this.updateComplete;
	}
	destroy() {
		let e = !1;
		try {
			e = this.matches(":focus-within");
		} catch {
			e = !1;
		}
		this.remove(), this.unbindObservers(), this.log.clear(), e && this.focusReturn?.focus();
	}
	static observerStats() {
		return Pe();
	}
	static get referenceStates() {
		return Fe;
	}
	bindObservers() {
		this.unbindObservers(), this.lazyParts && !this.partsReady && (this.stopVisible = Ne(this, (e) => {
			e && (this.partsReady = !0);
		}), this.partsReady && this.unbindObservers()), (this.resizeMode === "observe" || this.resizeMode === "adapt") && (this.stopSize = Me(this, (e) => {
			this.lastSize = e, this.compact = this.resizeMode === "adapt" && this.minSize > 0 && e.width < this.minSize;
		}));
	}
	unbindObservers() {
		this.stopVisible?.(), this.stopVisible = void 0, this.stopSize?.(), this.stopSize = void 0;
	}
	get health() {
		return this.errorInfo ? "error" : this.loading || this.isAsync && this.asyncStatus === "loading" ? "loading" : this.isInvalid ? "invalid" : this.isAsync && this.asyncStatus === "error" ? "partial" : this.baseContent.display === "" && this.hasNoContent ? "empty" : "ready";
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
		}, this.warn(`${e.source} fault: ${t}`), n || this.emit("error", {
			source: e.source,
			error: e.error,
			recoverable: !0
		});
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
	get featureList() {
		return [...this.features].map(([e, t]) => ({
			name: e,
			state: t.state,
			loads: t.loads
		}));
	}
	syncFeatures() {
		this.featureStates = Object.fromEntries([...this.features].map(([e, t]) => [e, t.state]));
	}
	get eventLog() {
		return this.log.entries;
	}
	getState() {
		let e = this.content;
		return {
			health: this.health,
			display: e.display,
			full: e.full,
			value: this.value,
			count: this.count,
			text: this.text,
			status: this.status,
			variant: this.variant,
			disabled: this.disabled,
			dismissed: this.dismissed,
			loading: this.loading,
			paused: this.paused,
			summarised: this.maxPoints > 0 && (e.count ?? 0) > this.maxPoints,
			compact: this.compact,
			partsReady: this.partsReady,
			connected: this.isConnected,
			error: this.errorInfo,
			features: this.featureList,
			perf: this.perf
		};
	}
	diagnostics() {
		return {
			perf: this.perf,
			events: this.log.entries,
			warnings: this.diagnosticsOn ? this.warnings.entries : [],
			state: this.getState()
		};
	}
	get validItems() {
		let e = Array.isArray(this.items) ? this.items : [], t = /* @__PURE__ */ new Set(), n = [];
		return e.forEach((e, r) => {
			if (typeof e != "object" || !e) {
				this.warn(`invalid item at ${r} ignored.`);
				return;
			}
			let i = e;
			if (i.hidden === !0) return;
			let a = String(i.key ?? r);
			for (; t.has(a);) a = `${a}~`;
			t.add(a), n.push({
				item: i,
				key: a
			});
		}), n;
	}
	itemText(e) {
		let t = Y(e.value);
		return (typeof e.text == "string" ? e.text.trim() : "") || (t === void 0 ? "" : String(t));
	}
	get itemStates() {
		let e = this.validItems;
		return e.map(({ item: t, key: n }, r) => {
			let i = typeof t.label == "string" ? t.label.trim() : "", a = String(t.variant ?? "neutral");
			return {
				key: n,
				name: i || this.itemText(t),
				value: Y(t.value),
				position: r + 1,
				size: e.length,
				state: [t.selected ? "selected" : "", t.disabled ? "disabled" : ""].filter(Boolean).join(", "),
				variant: /^[a-z-]+$/.test(a) ? a : "neutral"
			};
		});
	}
	renderItems() {
		let e = this.validItems, t = this.itemStates;
		return n`<span
      part="items"
      role="list"
      aria-label=${i(this.label.trim() || void 0)}
      >${a(t, (e) => e.key, (t, r) => {
			let a = e[r].item, o = this.itemText(a);
			return n`<span
            part="item"
            role="listitem"
            aria-posinset=${t.position}
            aria-setsize=${t.size}
            aria-label=${i(t.name === o ? void 0 : t.name)}
            aria-disabled=${i(a.disabled ? "true" : void 0)}
            aria-current=${i(a.selected ? "true" : void 0)}
            data-key=${t.key}
            data-variant=${t.variant}
            ?data-selected=${a.selected === !0}
            ?data-disabled=${a.disabled === !0}
            >${o}</span
          >`;
		})}</span
    >`;
	}
	render() {
		try {
			let e = this.renderView();
			return this.lastGoodView = e, e;
		} catch (e) {
			return this.recordFault("render", e), this.lastGoodView ?? n`<span part="base" data-error role="status"
          >${this.t("badgeError")}</span
        >`;
		}
	}
	renderStateMessage() {
		let e = this.health, t = Object.entries(this.featureStates), i = [];
		e === "loading" ? i.push(this.t("badgeLoading")) : e === "invalid" && !this.invalidContent.trim() ? i.push(this.t("badgeInvalid")) : e === "partial" ? i.push(this.t("badgePartial")) : e === "error" && i.push(this.t("badgeError"));
		for (let [e, n] of t) n === "loading" && i.push(this.t("badgeFeatureLoading", { name: e })), n === "failed" && i.push(this.t("badgeFeatureFailed", { name: e }));
		return i.length ? n`<span class="sr-only" part="state-message" role="status"
          >${i.join(" ")}</span
        >` : r;
	}
	renderView() {
		if (this.validItems.length > 0) return this.renderItems();
		let e = this.statusName, t = e ? Z[e] : void 0, a = t?.tone ?? this.variant, o = this.customFill, ee = Bt(this.size), s = v(this.size, H, void 0), c = this.visibleText, l = this.label.trim(), d = l !== "" && l.toLowerCase() !== c.toLowerCase(), te = e !== void 0 && !d && c.toLowerCase() !== e, ne = this.icon !== "" || this.slottedIcon, f = this.isEmpty, p = !this.lazyParts || this.partsReady, m = this.counterText, h = this.deltaInfo, g = this.suffixText, _ = this.isAsync && this.asyncStatus === "loading", y = this.content, re = this.value == null && y.display !== "" && `${y.full}${g}` !== y.display ? `${y.full}${g}` : void 0, b = this.slottedText || m || this.text.trim() || e || "", ie = Re.test(b), x = [this.selected ? "selected" : "", this.disabled ? "disabled" : ""].filter(Boolean).join(", "), S = this.isControl, C = this.focusable, w = this.selfFocusable, T = this.live && m !== void 0, E = this.slottedTooltip && !C, D = C || E ? "tooltip" : void 0, ae = this.details().join("; "), O = this.textAlternative, k = O === "hidden" ? "" : O === "visible" ? this.describe() : ae, A = [k ? "description" : "", w || E ? "tooltip" : ""].filter(Boolean).join(" ") || void 0, j = n`${d ? n`<span class="sr-only">${l}</span>` : r}
      ${x ? n`<span class="sr-only">(${x}) </span>` : r}
      ${te && !d ? n`<span class="sr-only">${e}: </span>` : r}
      ${t ? n`<span part="status" aria-hidden="true"
              >${t.glyph}</span
            >` : r}
      <span part="icon" aria-hidden="true" ?hidden=${!ne}
        ><slot name="icon" @slotchange=${this.handleSlot}
          >${this.iconGlyph}</slot
        ></span
      >
      <span
        part="label"
        data-testid=${i(u.testHooks ? "war-badge-label" : void 0)}
        aria-hidden=${i(d || T ? "true" : void 0)}
        ><span part=${i(ie ? "count" : void 0)}
          ><slot @slotchange=${this.handleSlot}
            >${m ?? Le(X(this.text.trim(), this.maxCharsValue) || e, this.pseudoLocale)}</slot
          ></span
        ></span
      >${this.summarisedExact ? n`<span class="sr-only"> (${this.summarisedExact})</span>` : r}${g && !this.compact ? n`<span part="suffix">${g}</span>` : r}${h && p && !this.compact ? n`<span part="delta" aria-hidden="true">${h.text}</span>` : r}
      <span
        part="dot"
        aria-hidden="true"
        ?hidden=${!f || this.slottedEmpty}
      ></span>
      <span part="empty" ?hidden=${!f || !this.slottedEmpty}
        ><slot name="empty" @slotchange=${this.handleSlot}></slot
      ></span>`, M = j;
		return S && this.isLink ? M = n`<a
        part="control"
        href=${i(this.disabled ? void 0 : Dt(this.href))}
        target=${i(this.target || void 0)}
        rel=${i(this.rel || (this.target === "_blank" ? "noopener" : void 0))}
        role=${i(this.disabled ? "link" : void 0)}
        tabindex=${i(this.disabled ? -1 : void 0)}
        aria-disabled=${i(this.disabled ? "true" : void 0)}
        aria-describedby=${i(D)}
        @click=${this.handleControlClick}
        >${j}</a
      >` : S && (M = n`<button
        part="control"
        type="button"
        ?disabled=${this.disabled}
        aria-describedby=${i(D)}
        @click=${this.handleControlClick}
      >
        ${j}
      </button>`), n`<span
        part="base"
        role=${i(this.live && !T ? "status" : w ? "group" : void 0)}
        tabindex=${i(w ? "0" : void 0)}
        aria-label=${i(w && this.accessibleName ? this.accessibleName : void 0)}
        aria-describedby=${i(A)}
        title=${i(re ?? (c && !d && !C && !E ? c : void 0))}
        aria-busy=${i(this.loading || _ ? "true" : void 0)}
        ?data-empty=${f}
        ?data-selected=${this.selected}
        ?data-loading=${this.loading || _}
        ?data-error=${this.isAsync && this.asyncStatus === "error"}
        ?data-dot=${this.dot}
        data-trend=${i(h?.trend)}
        ?data-interactive=${S || this.dismissible || C}
        ?data-clickable=${S && !this.disabled}
        ?data-disabled=${this.disabled}
        @pointerenter=${this.handlePointerEnter}
        @pointerleave=${this.handlePointerLeave}
        @focus=${this.handleFocus}
        @focusin=${this.handleFocus}
        @blur=${this.handleBlur}
        @focusout=${this.handleBlur}
        @keydown=${this.handleKeydown}
        data-variant=${a}
        data-appearance=${this.appearance}
        data-shape=${this.shape}
        data-elevation=${this.elevation}
        data-custom=${i(o?.kind)}
        ?data-custom-size=${!s && ee !== void 0}
        ?data-ring=${this.ring || this.bordered}
        ?data-bordered=${this.bordered}
        ?data-pulse=${this.pulse && p}
        ?data-compact=${this.compact}
        data-testid=${i(u.testHooks ? "war-badge" : void 0)}
      >
        ${M} ${this.renderStateMessage()}
        ${T ? n`<span class="sr-only" role="status">${this.announced}</span>` : r}
        ${this.dismissible ? n`<button
                part="dismiss"
                type="button"
                aria-label=${this.dismissLabel.trim() || "Dismiss"}
                aria-describedby=${i(S ? void 0 : D)}
                ?disabled=${this.disabled}
                @click=${this.handleDismissClick}
              >
                <span aria-hidden="true">✕</span>
              </button>` : r}
        <span
          part=${E ? "tooltip" : "tooltip-slot"}
          id=${i(E ? "tooltip" : void 0)}
          role=${i(E ? "tooltip" : void 0)}
          ?hidden=${!E}
          ><slot name="tooltip" @slotchange=${this.handleSlot}></slot
        ></span>
        ${C ? n`<span
                id="tooltip"
                part="tooltip"
                role="tooltip"
                ?hidden=${!this.tooltipOpen}
                ><span part="tooltip-content">${this.tooltip}</span></span
              >` : r}
      </span>
      ${k ? n`<span
              id="description"
              part="description"
              ?data-visible=${O === "visible"}
              ?hidden=${O !== "visible"}
              >${k}</span
            >` : r}
      <span part="announcer" aria-live="polite" aria-atomic="true"
        >${this.announcement}</span
      >`;
	}
};
m("badge", Ut);
export { ge as _, $ as a, A as b, _e as c, fe as d, pe as f, P as g, ce as h, Mt as i, se as l, le as m, Ut as n, Ft as o, M as p, Rt as r, Se as s, J as t, j as u, oe as v, k as y };
