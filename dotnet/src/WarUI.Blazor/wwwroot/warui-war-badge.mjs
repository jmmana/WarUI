import { i as e, r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-war-element.mjs";
import { n as a, r as o } from "./warui-dev-warn.mjs";
import { t as s } from "./warui-registration.mjs";
import { a as c, i as l, r as u } from "./warui-formatters.mjs";
import { Dn as d, En as ee, On as te, Sn as f, ln as p } from "./warui-window.mjs";
import { n as m, r as h, t as g } from "./warui-catalog.mjs";
import { t as _ } from "./warui-digits.mjs";
import { t as v } from "./warui-localize-controller.mjs";
import { t as y } from "./warui-if-defined.mjs";
import { t as ne } from "./warui-repeat.mjs";
import { t as re } from "./warui-features.mjs";
import { a as b, i as x, o as S, t as C } from "./warui-variants.mjs";
// packages/components/dist/base/reliability-kit.js
function w(e, t = !1) {
	let n = t ? e >>> 0 || 1 : e >>> 0;
	return () => {
		n = n + 0x6d2b79f5 >>> 0;
		let e = n;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function T(e, t, n = e.length) {
	let r = w(t), i = [...e];
	for (let e = i.length - 1; e > 0; --e) {
		let t = Math.floor(r() * (e + 1));
		[i[e], i[t]] = [i[t], i[e]];
	}
	return i.slice(0, Math.max(0, Math.min(n, i.length)));
}
function E(e = 0) {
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
function D() {
	let e = /* @__PURE__ */ new WeakMap(), t, n = 0, r = 0, i = /* @__PURE__ */ new WeakMap(), a, o = 0, s = 0;
	return {
		observeSize(i, a) {
			let o = globalThis.ResizeObserver;
			if (!o) return () => void 0;
			t ||= (n += 1, new o((t) => {
				for (let n of t) {
					let t = n.contentRect;
					for (let r of e.get(n.target) ?? []) r({
						width: t.width,
						height: t.height
					});
				}
			}));
			let s = e.get(i);
			return s || (s = /* @__PURE__ */ new Set(), e.set(i, s), t.observe(i), r += 1), s.add(a), () => {
				let n = e.get(i);
				!n?.delete(a) || n.size > 0 || (e.delete(i), t?.unobserve(i), --r, r === 0 && (t?.disconnect(), t = void 0));
			};
		},
		observeVisibility(e, t) {
			let n = globalThis.IntersectionObserver;
			if (!n) return t(!0), () => void 0;
			a ||= (o += 1, new n((e) => {
				for (let t of e) for (let e of i.get(t.target) ?? []) e(t.isIntersecting);
			}));
			let r = i.get(e);
			return r || (r = /* @__PURE__ */ new Set(), i.set(e, r), a.observe(e), s += 1), r.add(t), () => {
				let n = i.get(e);
				!n?.delete(t) || n.size > 0 || (i.delete(e), a?.unobserve(e), --s, s === 0 && (a?.disconnect(), a = void 0));
			};
		},
		stats: () => ({
			resizeObservers: n,
			resizeTargets: r,
			visibilityObservers: o,
			visibilityTargets: s
		})
	};
}
var O = class e {
	durations = [];
	over = 0;
	budget;
	constructor(t = 16) {
		this.budget = e.validBudget(t);
	}
	static validBudget(e) {
		return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.min(e, 1e3) : 16;
	}
	record(e) {
		!Number.isFinite(e) || e < 0 || (this.durations.push(e), this.durations.length > 200 && this.durations.shift(), e > this.budget && (this.over += 1));
	}
	reset() {
		this.durations.length = 0, this.over = 0;
	}
	report() {
		let e = [...this.durations].sort((e, t) => e - t), t = e[Math.min(e.length - 1, Math.floor(e.length * .95))] ?? 0;
		return {
			samples: this.durations.length,
			last: this.durations.at(-1) ?? 0,
			p95: t,
			max: e.at(-1) ?? 0,
			budget: this.budget,
			overBudget: this.over,
			withinBudget: t <= this.budget
		};
	}
}, ie = class {
	loader;
	onState;
	state = "idle";
	pending;
	constructor(e, t) {
		this.loader = e, this.onState = t;
	}
	set(e) {
		this.state = e, this.onState?.(e);
	}
	load() {
		return this.pending ??= (async () => {
			this.set("loading");
			try {
				let e = await this.loader();
				return this.set("ready"), e;
			} catch {
				this.pending = void 0, this.set("failed");
				return;
			}
		})(), this.pending;
	}
};
function k(e, { loading: t = !1 } = {}) {
	if (t) return {
		state: "loading",
		valid: [],
		invalid: 0,
		next: "Wait for the data to load."
	};
	if (!Array.isArray(e) || e.length === 0) return {
		state: "empty",
		valid: [],
		invalid: 0,
		next: "Add data or change the filter."
	};
	let n = e.filter((e) => typeof e == "number" && Number.isFinite(e) && e >= 0), r = e.length - n.length;
	return n.length ? r ? {
		state: "partial",
		valid: n,
		invalid: r,
		next: "Review the values marked invalid."
	} : {
		state: "ready",
		valid: n,
		invalid: 0,
		next: "Nothing to do."
	} : {
		state: "invalid",
		valid: n,
		invalid: r,
		next: "Correct the values and try again."
	};
}
function A() {
	let e = /* @__PURE__ */ new WeakMap(), t = /* @__PURE__ */ new WeakMap(), n = 0;
	function r() {
		return n;
	}
	function i(e, t, r, i, a) {
		let o = e.get(t);
		if (!o) {
			let r = /* @__PURE__ */ new Map(), i = a((e) => {
				for (let t of e) for (let e of r.get(t.target) ?? []) e(t);
			});
			if (!i) return () => void 0;
			n += 1, o = {
				observer: i,
				targets: r
			}, e.set(t, o);
		}
		let { observer: s, targets: c } = o, l = c.get(r);
		return l || (l = /* @__PURE__ */ new Set(), c.set(r, l), s.observe(r)), l.add(i), () => {
			l.delete(i), l.size || (c.delete(r), s.unobserve(r), c.size || (s.disconnect(), e.delete(t), --n));
		};
	}
	function a(t, n) {
		let r = t.ownerDocument.defaultView;
		if (!r?.ResizeObserver) return () => void 0;
		let a = "";
		return i(e, r, t, (e) => {
			let { width: t, height: r } = e.contentRect, i = `${t}x${r}`;
			i !== a && (a = i, n({
				width: t,
				height: r
			}));
		}, (e) => new r.ResizeObserver((t) => e(t)));
	}
	function o(e, n) {
		let r = e.ownerDocument.defaultView;
		if (!r?.IntersectionObserver) return n(), () => void 0;
		let a = () => void 0, o = !1;
		return a = i(t, r, e, (e) => {
			e.isIntersecting && !o && (o = !0, n(), queueMicrotask(() => a()));
		}, (e) => new r.IntersectionObserver((t) => e(t))), () => a();
	}
	return {
		observeResize: a,
		observeVisible: o,
		sharedObserverCount: r
	};
}
function j(e, t, n, r, i) {
	let a = e.now();
	try {
		r();
	} catch (e) {
		i(e);
	}
	let o = Math.max(0, e.now() - a);
	t.renders += 1, t.totalMs += o, t.lastMs = o, t.maxMs = Math.max(t.maxMs, o), o > n && (t.overBudget += 1);
}
function M(e, t, n, r) {
	for (let [i, a] of Object.entries(n)) t[i] && !t[i].state ? e[i] = a : r(`updateData ignored unknown property "${i}".`);
}
function N(e) {
	return Object.entries(e).reduce((e, [t, n]) => e.flatMap((e) => n.map((n) => ({
		...e,
		[t]: n
	}))), [{}]);
}
// packages/components/dist/components/badge/badge-theme.js
var ae = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], oe = [
	"compact",
	"comfortable",
	"spacious"
], se = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
];
function ce(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function le(e, t) {
	for (let n = ce(e); n; n = ce(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function ue(e, t, n) {
	return t === "auto" ? le(e, (e) => {
		let t = e.getAttribute("data-war-theme");
		return t === "light" || t === "dark" || t === "high-contrast" ? t : void 0;
	}) ?? (n ? "dark" : "light") : t;
}
function de(e) {
	let t = {
		compact: "compact",
		normal: "comfortable",
		comfortable: "spacious"
	};
	return le(e, (e) => {
		let n = e.getAttribute("data-war-density");
		return n === null ? void 0 : t[n];
	});
}
// packages/components/dist/components/collapse/collapse-locale.js
var fe = /* @__PURE__ */ new Set(["collapseMoreWords", "collapseFewerWords"]);
function P(e) {
	if (typeof e == "string" && e.trim()) try {
		return Intl.getCanonicalLocales(e.trim())[0];
	} catch {
		return;
	}
}
function F(e, t) {
	if (!t) return e;
	try {
		return new Intl.Locale(e, { numberingSystem: t }).toString();
	} catch {
		return e;
	}
}
function pe(e, t) {
	if (e === "ArrowDown") return "next";
	if (e === "ArrowUp") return "previous";
	if (e === "ArrowRight" || e === "ArrowLeft") return e === "ArrowRight" == (t === "ltr") ? "next" : "previous";
}
function me(e) {
	return ee(e);
}
function I(e) {
	let t = Intl.Segmenter;
	return t ? Array.from(new t(void 0, { granularity: "grapheme" }).segment(e), (e) => e.segment) : Array.from(e);
}
function he(e, t) {
	let n = I(e);
	if (!(t >= 2) || n.length <= t) return e;
	let r = t - 1, i = Math.ceil(r / 2);
	return `${n.slice(0, i).join("")}…${n.slice(n.length - (r - i)).join("")}`;
}
function ge(e, t, n) {
	if (!(t >= 2) || I(e).length <= t) return e;
	let r = e.split(/\s+/).filter(Boolean);
	return r.length < 2 ? he(e, t) : r.map((e) => I(e)[0] ?? "").join("").toLocaleUpperCase(n);
}
function _e(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e != "string" || !e.trim()) return;
	let t = _(e.trim()).replace(/[٬  ,\s]/g, "").replace("٫", "."), n = Number(t);
	return Number.isFinite(n) ? n : void 0;
}
function ve(e) {
	if (e == null || e === "") return;
	let t = typeof e == "string" ? _(e.trim()) : e, n = new Date(typeof t == "string" && /^-?\d+$/.test(t) ? Number(t) : t);
	return Number.isNaN(n.getTime()) ? void 0 : n;
}
var ye = {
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
function be(e, t, n) {
	let r = Object.hasOwn(ye, t) ? ye[t] : void 0;
	return !r || n !== "metric" && n !== "imperial" || r.system === n ? {
		value: e,
		unit: t
	} : {
		value: r.by(e),
		unit: r.to
	};
}
function xe(e, t) {
	let n = _e(e);
	if (n === void 0) return "";
	let r = t.unit;
	r && ({value: n, unit: r} = be(n, r, t.unitSystem));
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
		return l(n, t.locale, r ? {
			...e,
			numberingSystem: r
		} : e);
	} catch {}
	return String(n);
}
function Se(e, t) {
	if (!e) return "";
	let n = {};
	if (t.numberingSystem && (n.numberingSystem = t.numberingSystem), t.relative) {
		let r = Math.round((e.getTime() - t.now.getTime()) / 864e5);
		try {
			return c(r, "day", t.locale, {
				numeric: "auto",
				...n
			});
		} catch {
			return c(r, "day", t.locale, { numeric: "auto" });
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
		return u(e, t.locale, n);
	} catch {}
	return e.toISOString();
}
var Ce = {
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
function L(e, t, n) {
	if (t === "off") return e;
	let r = e;
	return t !== "mirror" && (r = `[${e.replace(/[aeioucnyAEIOUCNY]/g, (e) => Ce[e] ?? e)}${"~".repeat(Math.ceil(e.length * .4))}]`), n ? `!! ${r}` : r;
}
var we = /* @__PURE__ */ new Set([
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
function Te(e) {
	try {
		let t = new Intl.Locale(e).maximize().script;
		return t && we.has(t) ? 1.7 : void 0;
	} catch {
		return;
	}
}
var Ee = class extends v {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options();
		if (!n) return super.message(e, t);
		let r = F(this.locale, n), i = {};
		for (let [n, a] of Object.entries(t ?? {})) i[n] = typeof a == "number" && !fe.has(e) ? l(a, r) : a;
		return this.catalog.format(e, r, i);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return L(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
};
// packages/components/dist/base/inherited-direction.js
function De(e) {
	let t = e.parentElement ?? e.getRootNode().host ?? null;
	for (; t;) {
		let e = t.getAttribute("dir")?.trim().toLowerCase();
		if (e === "ltr" || e === "rtl") return e;
		if (e === "auto") return;
		t = t.parentElement ?? t.getRootNode().host ?? null;
	}
}
// packages/components/dist/components/badge/badge-locale.js
var Oe = [
	"off",
	"expand",
	"mirror",
	"full"
], ke = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr",
	"sideways-rl",
	"sideways-lr"
], Ae = [
	"auto",
	"ltr",
	"rtl"
];
function je(e, t, n) {
	if (!n) return e;
	let r = F(t, n), i = [];
	for (let e = 0; e < 10; e++) i.push(l(e, r, { useGrouping: !1 }));
	return e.replace(/[0-9]/g, (e) => i[Number(e)] ?? e);
}
var Me = class extends v {
	catalog;
	options;
	constructor(e, t, n) {
		super(e, t), this.catalog = t, this.options = n;
	}
	message(e, t) {
		let { numberingSystem: n } = this.options(), r = n ? F(this.locale, n) : this.locale;
		return this.catalog.format(e, r, t);
	}
	visible(e, t) {
		let { pseudo: n } = this.options();
		return L(this.message(e, t), n, !this.catalog.has(e, this.locale) && this.locale.split("-")[0] !== "en");
	}
}, Ne = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
}, Pe = [
	"cap",
	"compact",
	"round"
], Fe = /* @__PURE__ */ new Map();
function R(e) {
	let t = e ?? "", n = Fe.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		Fe.set(t, n);
	}
	return n;
}
function Ie(e, t = {}) {
	let n = Pe.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		method: n
	};
	if (n === "cap") return {
		summarised: !0,
		text: `${R(t.locale).format(i)}+`,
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
		text: `≈${R(t.locale).format(Math.round(e / o) * o)}`,
		exact: r,
		method: n
	};
}
function Le(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || e < 0 : typeof e != "string" || !/^\s*\d+(?:\.\d+)?\s*$/.test(e);
}
var Re = class {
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
}, z = D(), ze = z.observeSize, Be = z.observeVisibility, Ve = z.stats, He = [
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
// packages/components/dist/base/states.js
function Ue(e, t, n, r) {
	n.length ? e.setAttribute("data-state", n.join(" ")) : e.removeAttribute("data-state");
	let i = t?.states;
	if (i) for (let e of r) try {
		n.includes(e) ? i.add(e) : i.delete(e);
	} catch {}
}
// packages/components/dist/components/badge/war-badge.js
f("badge", "en", p);
var We = new g();
function Ge(e, t) {
	return e ? t === "off" ? e : L(e, t, !1) : r;
}
var B = [
	"sm",
	"md",
	"lg"
], Ke = /^\+?\p{Nd}[\p{Nd}.,\s٫٬]*[+%kKmM]?$/u, qe = [
	"circle",
	"rounded",
	"pill"
], Je = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], Ye = ["ribbon", "corner"], Xe = ["rectangular", "circular"], Ze = ["interactive", "static"], Qe = 1e3, $e = 200, et = 1e3, tt = 8, nt = 96, rt = 2, it = 10, at = 3, ot = 4.5, st = [
	"none",
	"click",
	"focus",
	"visible"
], V = 99, H = 1e9, ct = 300, lt = 5e3, ut = 500, dt = 40, ft = 500, pt = "war-badge:", mt = 200, ht = /^(?:javascript|data|vbscript):/i, gt = [
	"auto",
	"reduce",
	"full"
], _t = [
	"sr",
	"visible",
	"hidden"
], vt = [
	"off",
	"concise",
	"verbose"
], yt = 150, bt = 3, xt = [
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
], St = 50, U = /^-?\p{Nd}+$/u, Ct = [
	"cap",
	"compact",
	"locale"
], W = 12, wt = 64, Tt = 250, G = "…", Et = [
	"",
	"k",
	"M",
	"B",
	"T"
], K = {
	check: "✓",
	warning: "!",
	error: "✕",
	info: "i",
	star: "★"
};
function q(e) {
	let t;
	if (typeof e == "number") t = e;
	else if (typeof e == "string" && /^\s*-?\d+(?:\.\d+)?\s*$/.test(e)) t = Number(e);
	else return;
	if (!Number.isNaN(t)) return t === 1e400 ? 2 ** 53 - 1 : t === -1e400 ? 0 : b(Math.trunc(t), 0, 2 ** 53 - 1);
}
var Dt;
function Ot(e) {
	let t = Intl.Segmenter;
	return t ? (Dt ??= new t(void 0, { granularity: "grapheme" }), Array.from(Dt.segment(e), (e) => e.segment)) : Array.from(e);
}
function J(e, t) {
	let n = b(Math.trunc(t), 1, wt, W), r = Ot(e);
	return r.length <= n ? e : r.slice(0, n - 1).join("") + G;
}
function kt(e, t = {}) {
	let n = S(t.format, Ct, "cap");
	if (n === "compact") {
		if (e < 1e3) return String(e);
		let t = Math.min(Math.floor(Math.log10(e) / 3), Et.length - 1);
		return `${Math.floor(e / 1e3 ** t * 10) / 10}${Et[t]}`;
	}
	if (n === "locale") try {
		return t.locale && Intl.getCanonicalLocales(t.locale), R(t.locale).format(e);
	} catch {
		return String(e);
	}
	let r = Math.trunc(b(t.max, 1, 2 ** 53 - 1, V));
	return e > r ? `${r}+` : String(e);
}
function At(e) {
	return typeof e == "object" && !!e && typeof e.then == "function";
}
function jt(e) {
	return typeof e == "object" && !!e && typeof e[Symbol.asyncIterator] == "function";
}
function Mt(e) {
	return typeof e == "object" && !!e && typeof e.subscribe == "function";
}
function Nt(e) {
	return At(e) || jt(e) || Mt(e);
}
var Y = {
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
}, Pt = Object.keys(Y);
function X(e) {
	if (typeof e != "string") return;
	let t = e.trim(), n = t.replace(/[\u0000-\u0020]/g, "");
	if (t && !ht.test(n)) return t;
}
function Ft(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	return t && t.length <= mt ? pt + t : void 0;
}
function Z() {
	try {
		return globalThis.localStorage;
	} catch {
		return;
	}
}
function It(e) {
	let t = Ft(e);
	if (!t) return 0;
	try {
		let e = Z()?.getItem(t);
		if (e == null) return 0;
		let n = JSON.parse(e), r = n?.seen;
		if (n?.v === 1 && typeof r == "number" && Number.isFinite(r) && r >= 0) return Math.min(Math.floor(r), H);
		Z()?.removeItem(t);
	} catch {}
	return 0;
}
function Lt(e, t) {
	let n = Ft(e);
	if (n) try {
		t === void 0 ? Z()?.removeItem(n) : Z()?.setItem(n, JSON.stringify({
			v: 1,
			seen: t
		}));
	} catch {}
}
function Q(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(-?\d+(?:\.\d+)?)(px|%)?\s*$/.exec(t);
	if (!n) return;
	let r = n[2] ?? "px", i = r === "%" ? $e : Qe;
	return `${b(Number(n[1]), -i, i)}${r}`;
}
function Rt(e, t, n, r, i) {
	return {
		x: r.endsWith("end") === i ? e.left - t.width / 2 < 0 : e.right + t.width / 2 > n.width,
		y: r.startsWith("top") ? e.top - t.height / 2 < 0 : e.bottom + t.height / 2 > n.height
	};
}
var zt = /[;{}<>\\]|url\(|var\(|expression|@import|\/\*/i;
function Bt() {
	try {
		return typeof CSS < "u" && typeof CSS.supports == "function" && CSS.supports("color", "currentcolor") && !CSS.supports("color", "not-a-colour");
	} catch {
		return !1;
	}
}
function $(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 100 || zt.test(t)) return !1;
	if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)) return !0;
	let n = Bt();
	return /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/a-z+-]+\)$/i.test(t) ? !n || CSS.supports("color", t) : /^[a-z]+$/i.test(t) && n && CSS.supports("color", t);
}
function Vt(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t || t.length > 300 || zt.test(t) || !/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.+\)$/is.test(t)) return !1;
	let n = 0;
	for (let e of t) if (e === "(" && (n += 1), e === ")" && --n, n < 0) return !1;
	return n === 0 ? !Bt() || CSS.supports("background-image", t) : !1;
}
function Ht(e) {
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
	return i.length === 3 && i.every((e) => Number.isFinite(e)) ? i.map((e) => b(e, 0, 255)) : void 0;
}
function Ut([e, t, n]) {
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
function Wt(e, t) {
	let n = Ht(e), r = Ht(t);
	if (!n || !r) return;
	let [i, a] = [Ut(n), Ut(r)].sort((e, t) => t - e);
	return (i + .05) / (a + .05);
}
function Gt(e) {
	return e.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
}
function Kt(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return b(Number(n[1]), tt, nt);
}
function qt() {
	let e = (e) => `var(--war-color-${e})`, t = [];
	for (let n of x) {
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
		for (let e of C) {
			let [i, a, o] = r[e];
			t.push(`[part='base'][data-variant='${n}'][data-appearance='${e}'] { --war-badge-fill: ${i}; --war-badge-text: ${a}; --war-badge-stroke: ${o}; }`);
		}
	}
	return t.join("\n");
}
function Jt(e) {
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
var Yt = class s extends i {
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
	static features = re({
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
	});
	static styles = [i.styles, t`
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
      ${e(qt())}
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
        ${e(Jt(""))}
      }
      ${e(Jt(":host([forced-preview]) "))}
    `];
	catalog = new g();
	i18n = new Me(this, this.catalog, () => ({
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
	log = new Re(St);
	warnings = new Re(St);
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
		super(), this.variant = "neutral", this.size = "md", this.appearance = "filled", this.shape = "pill", this.pulse = !1, this.pulseCount = at, this.ring = !1, this.elevation = 0, this.icon = "", this.text = "", this.ribbonStyle = "ribbon", this.overlap = "rectangular", this.standalone = !1, this.host = "interactive", this.bordered = !1, this.inline = !1, this.autoFlip = !1, this.secondary = !1, this.clip = !1, this.label = "", this.live = !1, this.clickable = !1, this.disabled = !1, this.dismissible = !1, this.dismissed = !1, this.dismissLabel = "Dismiss", this.max = V, this.showZero = !1, this.dot = !1, this.format = "cap", this.numberingSystem = "", this.currency = "", this.unit = "", this.unitSystem = "", this.relativeDate = !1, this.calendar = "", this.timeZone = "", this.bidi = "auto", this.isolate = !0, this.abbreviate = !1, this.pseudoLocale = "off", this.writingMode = "horizontal-tb", this.lineHeight = 0, this.animateChanges = !1, this.hideWhenEmpty = !1, this.maxChars = W, this.fallback = "–", this.asyncStatus = "idle", this.hideZero = !1, this.clearOn = "none", this.tooltipDelay = ct, this.announced = "", this.tooltip = "", this.showOnFocus = !0, this.textAlternative = "sr", this.announce = !1, this.announceLevel = "concise", this.motion = "auto", this.touchTargets = !1, this.forcedPreview = !1, this.changeSummary = "", this.announcement = "", this.tooltipOpen = !1, this.slottedText = "", this.slottedIcon = !1, this.slottedTooltip = !1, this.slottedEmpty = !1, this.selected = !1, this.loading = !1, this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.paused = !1, this.lazy = !0, this.lazyParts = !1, this.resizeMode = "none", this.minSize = 0, this.emptyText = "", this.invalidContent = "", this.compact = !1, this.partsReady = !1, this.featureStates = {};
		try {
			this.internals = this.attachInternals();
		} catch {
			this.internals = void 0;
		}
	}
	emit(e, t, n = {}) {
		s.testHooks && this.log.push({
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
		this.diagnosticsOn && this.warnings.push(e), a("war-badge", e, s.development || o());
	}
	get diagnosticsOn() {
		return s.diagnosticsEnabled || o();
	}
	get activeClock() {
		return this.clock ?? Ne;
	}
	later(e, t) {
		return this.activeClock.setTimeout(e, t);
	}
	cancel(e) {
		e !== void 0 && this.activeClock.clearTimeout(e);
	}
	say(e, t, n) {
		let r = te(this.language);
		r !== "en" && We.load(r);
		let i = We.format(e, r, n);
		return i === e ? t : i;
	}
	willUpdate(e) {
		if (e.has("variant") && (this.variant = S(this.variant, x, "neutral")), e.has("appearance") && (this.appearance = S(this.appearance, C, "filled")), e.has("shape") && (this.shape = S(this.shape, qe, "pill")), e.has("size")) {
			let e = S(this.size, B, void 0);
			e ? this.size = e : Kt(this.size) === void 0 && (this.size = "md");
		}
		if (e.has("status") && this.status !== void 0) {
			let e = S(this.status, Pt, void 0);
			e === void 0 && this.warn(`unknown status "${String(this.status)}" ignored.`), this.status = e;
		}
		e.has("ribbon") && this.ribbon !== void 0 && (this.ribbon = S(this.ribbon, Je, void 0)), e.has("ribbonStyle") && (this.ribbonStyle = S(this.ribbonStyle, Ye, "ribbon"));
		for (let t of ["placement", "fixed"]) {
			let n = this[t];
			if (e.has(t) && n != null) {
				let e = S(n, Je, void 0);
				e === void 0 && this.warn(`invalid ${t} "${String(n)}" ignored.`), this[t] = e;
			}
		}
		e.has("theme") && this.theme != null && (this.theme = S(this.theme, ae, "auto")), e.has("density") && this.density != null && (this.density = S(this.density, oe, void 0)), e.has("overlap") && (this.overlap = S(this.overlap, Xe, "rectangular")), e.has("host") && (this.host = S(this.host, Ze, "interactive"));
		for (let t of ["offsetX", "offsetY"]) {
			let n = this[t];
			e.has(t) && n != null && Q(n) === void 0 && (this.warn(`invalid ${t} "${String(n)}" ignored.`), this[t] = void 0);
		}
		if (e.has("zIndex") && this.zIndex != null) {
			let e = Number(this.zIndex);
			Number.isFinite(e) ? this.zIndex = Math.round(b(e, 0, et)) : (this.warn(`invalid z-index "${String(this.zIndex)}" ignored.`), this.zIndex = void 0);
		}
		e.has("elevation") && (this.elevation = Math.round(b(Number(this.elevation), 0, rt, 0))), e.has("pulseCount") && (this.pulseCount = Math.round(b(Number(this.pulseCount), 1, it, at))), (e.has("text") || e.has("icon") || e.has("label")) && (this.text = typeof this.text == "string" ? this.text : "", this.icon = typeof this.icon == "string" ? this.icon : "", this.label = typeof this.label == "string" ? this.label : ""), e.has("motion") && (this.motion = S(this.motion, gt, "auto")), this.validateLocale(e), e.has("textAlternative") && (this.textAlternative = S(this.textAlternative, _t, "sr")), e.has("announceLevel") && (this.announceLevel = S(this.announceLevel, vt, "concise")), e.has("tooltip") && (this.tooltip = typeof this.tooltip == "string" ? this.tooltip.trim() : ""), e.has("color") && this.color !== void 0 && !this.customFill && this.warn(`invalid color "${String(this.color)}" ignored.`), this.validateInteraction(e);
	}
	validateLocale(e) {
		e.has("pseudoLocale") && (this.pseudoLocale = S(this.pseudoLocale, Oe, "off")), e.has("bidi") && (this.bidi = S(this.bidi, Ae, "auto")), e.has("writingMode") && (this.writingMode = S(this.writingMode, ke, "horizontal-tb"));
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
			let e = h(this.messageFormat);
			e.length && (this.warn(`invalid messageFormat ignored: ${e.join(", ")}.`), this.messageFormat = void 0);
		}
		if (e.has("locale")) {
			let e = P(this.locale);
			this.locale != null && this.locale !== "" && !e && this.warn(`invalid locale "${String(this.locale)}" ignored.`), e ? (this.setAttribute("lang", e), this.langOwned = !0) : this.langOwned &&= (this.removeAttribute("lang"), !1), this.i18n.refresh();
		}
	}
	validateInteraction(e) {
		if (e.has("href") && this.href != null && X(this.href) === void 0 && (this.warn("invalid or unsafe href ignored."), this.href = void 0), e.has("clearOn") && (this.clearOn = S(this.clearOn, st, "none")), e.has("tooltipDelay") && (this.tooltipDelay = Math.round(b(Number(this.tooltipDelay), 0, lt, ct))), e.has("tooltip") && this.tooltip.length > ut && (this.tooltip = this.tooltip.slice(0, ut).trim()), e.has("dismissLabel") && typeof this.dismissLabel != "string" && (this.dismissLabel = "Dismiss"), e.has("column") && this.column != null) {
			let e = Number(this.column);
			!Number.isFinite(e) || e < 1 ? (this.warn(`invalid column "${String(this.column)}" ignored.`), this.column = void 0) : this.column = Math.min(Math.round(e), dt);
		}
		if (e.has("text") && typeof this.text != "string" && (this.text = typeof this.text == "number" ? String(this.text) : ""), e.has("value") && (Nt(this.value) ? (this.asyncSource = this.value, this.value = void 0, this.bindAsync()) : this.asyncSource !== void 0 && (this.asyncSource = void 0, this.unbindAsync(), this.asyncStatus = "idle", this.resolved = void 0)), e.has("max") && (this.max = Math.round(b(Number(this.max), 1, H, V))), this.value === null && (this.value = void 0), (e.has("value") || e.has("max")) && this.value != null) {
			let t = Number(this.value);
			if (!Number.isFinite(t)) this.warn(`invalid value "${String(this.value)}" ignored.`), this.value = e.get("value"), this.pendingOverflow = void 0;
			else {
				let n = Math.round(t), r = n > this.max;
				this.value = b(n, 0, this.max), this.overflow = this.pendingOverflow ?? (e.has("value") ? r : this.overflow || r), this.pendingOverflow = void 0;
			}
		}
		if (e.has("persistKey") && (this.seen = It(this.persistKey), this.seen > 0 && this.value != null)) {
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
		return se.filter((t) => e[t]);
	}
	syncStates() {
		Ue(this, this.internals, this.states, se);
	}
	get resolvedTheme() {
		let e = this.ownerDocument.defaultView;
		return ue(this, this.theme ?? "auto", e?.matchMedia?.("(prefers-color-scheme: dark)").matches ?? !1);
	}
	syncTheme() {
		this.theme && this.theme !== "auto" ? (this.setAttribute("data-war-theme", this.theme), this.themeApplied = !0) : this.themeApplied &&= (this.removeAttribute("data-war-theme"), !1);
		let e = this.density ?? de(this);
		e ? this.setAttribute("data-density", e) : this.removeAttribute("data-density");
	}
	syncBaseVars() {
		let e = this.renderRoot.querySelector("[part=base]");
		if (!e) return;
		let t = this.customFill, n = Kt(this.size), r = String(this.ringColor ?? "").trim(), i = {
			"--war-badge-custom-size": !S(this.size, B, void 0) && n !== void 0 ? `${n}px` : void 0,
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
		if (this.asyncStatus = "loading", this.resolved = void 0, At(e)) e.then(r, i);
		else if (jt(e)) {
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
		} else if (Mt(e)) try {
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
		return P(this.fixedLocale) || P(this.locale) || this.lang || this.ownerDocument.documentElement.lang || void 0;
	}
	get numberLocale() {
		return P(this.language) ?? this.i18n.locale;
	}
	t(e, t) {
		return this.i18n.message(e, t);
	}
	digits(e) {
		return this.numberingSystem ? je(e, this.numberLocale, this.numberingSystem) : e;
	}
	get measured() {
		return this.format === "locale" || this.currency !== "" || this.unit !== "" || Object.keys(this.numberFormat ?? {}).length > 0;
	}
	measure(e, t) {
		return xe(e, {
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
		if (this.maxPoints > 0 && e > this.maxPoints) return this.digits(Ie(e, {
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
		return this.measured ? this.measure(e, !1) || String(e) : this.digits(kt(e, {
			max: this.max,
			format: this.format,
			locale: this.language
		}));
	}
	get dateValue() {
		return ve(this.date);
	}
	dateText(e) {
		return Se(this.dateValue, {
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
		if (e === "auto") return me(this.directionText) ?? this.i18n.direction;
		let t = P(this.locale);
		return t ? d(t) : De(this) ?? this.i18n.direction;
	}
	get directionText() {
		return this.slottedText || this.text.trim() || this.label.trim();
	}
	arrowMove(e) {
		return pe(e, this.direction);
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
			return m(this.messageFormat, this.i18n.locale, { count: e });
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
		return b(Math.trunc(Number(this.maxChars)), 1, wt, W);
	}
	get content() {
		let e = this.baseContent, t = this.maxCharsValue;
		if (this.isInvalid && this.invalidContent.trim() !== "") {
			let e = this.invalidContent.trim();
			return {
				display: J(e, t),
				full: e,
				count: void 0
			};
		}
		if (e.display === "" && this.emptyText.trim() !== "" && this.hasNoContent) {
			let e = this.emptyText.trim();
			return {
				display: J(e, t),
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
		return this.isAsync ? !1 : typeof this.value == "number" && Number.isNaN(this.value) ? !0 : this.count != null && Le(this.count);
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
				display: G,
				full: G,
				count: void 0
			};
			if (this.asyncStatus === "error") {
				let t = String(this.fallback ?? "");
				return {
					display: J(t, e),
					full: t,
					count: void 0
				};
			}
		}
		if (this.value != null && !this.isAsync) {
			let t = this.value;
			return {
				display: J(this.overflow ? `${this.measured ? this.shownCount(this.max) : this.digits(String(this.max))}+` : this.shownCount(t), e),
				full: String(t),
				count: t,
				spoken: n(t)
			};
		}
		if (typeof this.text == "string" && this.text.trim() !== "") return t;
		let r = q(this.isAsync ? this.resolved : this.count);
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
			display: J(this.shownCount(r), e),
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
		let t = e > 0 ? "up" : e < 0 ? "down" : "flat", n = J(this.digits(kt(Math.min(Math.abs(e), 2 ** 53 - 1), {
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
		let e = this.isAsync ? q(this.resolved) : q(this.value ?? this.count);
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
		}, Tt));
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
		e ? t() : this.announceTimer = this.later(t, ft);
	}
	get isLink() {
		return this.href != null && X(this.href) !== void 0;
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
		let n = Math.round(e), r = b(n, 0, this.max), i = n > this.max, a = this.value ?? 0;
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
		return t && (this.seen = Math.min(this.seen + e, H), this.persistKey && Lt(this.persistKey, this.seen), this.interact("clear")), t;
	}
	resetSeen() {
		this.seen = 0, Lt(this.persistKey, void 0);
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
		this.setHostVar("--war-badge-offset-x", Q(this.offsetX)), this.setHostVar("--war-badge-offset-y", Q(this.offsetY)), this.setHostVar("--war-badge-z-index", this.zIndex == null ? void 0 : String(this.zIndex)), this.toggleAttribute("data-contained", this.placed && !this.clip && this.clippedByAncestor()), this.feature("flip")?.syncFlip(this);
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
		!e && !this.icon && !this.slottedIcon ? t.push(this.t("badgeDot")) : U.test(e) && t.push(this.t("badgeCount", { value: e }));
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
		return xt;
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
			variant: this.statusName ? Y[this.statusName].tone : this.variant,
			placement: this.placement ?? this.ribbon ?? this.fixed ?? ""
		};
	}
	describeChanges() {
		let e = this.baseline ?? this.snapshot(), t = this.snapshot(), n = [], r = this.t("badgeNone"), i = (e) => e ? this.statusText(e) : r;
		if (e.text !== t.text) {
			if (U.test(e.text) && U.test(t.text)) {
				let r = Number(_(t.text)) - Number(_(e.text));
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
		let a = n.slice(0, bt);
		n.length > a.length && a.push(this.t("badgeChangeMore", { n: n.length - a.length }));
		let o = a.length ? this.t("badgeChanged", { changes: a.join("; ") }) : this.t("badgeNoChanges");
		return this.baseline = t, this.changeSummary = o, this.queueAnnouncement("summary", o), o;
	}
	queueAnnouncement(e, t) {
		this.pending.set(e, t), this.cancel(this.messageTimer), this.messageTimer = this.later(() => {
			this.messageTimer = void 0;
			let e = [...this.pending.values()].join(". ");
			this.pending.clear(), this.announcement = e, e && this.emit("announce", { message: e });
		}, yt);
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
		let t = xt.find((t) => t.key === e.key);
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
		if (Vt(e)) return {
			value: e,
			kind: "gradient"
		};
	}
	get customForeground() {
		let e = String(this.foreground ?? "").trim();
		return $(e) ? e : void 0;
	}
	get iconGlyph() {
		return Object.prototype.hasOwnProperty.call(K, this.icon) ? K[this.icon] : this.icon;
	}
	get statusName() {
		return this.status && this.status in Y ? this.status : void 0;
	}
	get visibleText() {
		return this.slottedText || this.counterText || this.text.trim() || this.statusName || "";
	}
	checkContrast() {
		let e = this.customFill, t = !1;
		if (e && (e.kind === "gradient" || this.appearance === "filled")) {
			let n = this.renderRoot.querySelector("[part=base]"), r = this.customForeground ?? (n ? this.ownerDocument.defaultView?.getComputedStyle(n).color : void 0);
			if (r) {
				let n = (e.kind === "gradient" ? Gt(e.value) : [e.value]).map((e) => Wt(e, r)).filter((e) => e !== void 0);
				t = n.length > 0 && Math.min(...n) < ot;
			}
		}
		t !== this.hasAttribute("data-contrast-warning") && this.toggleAttribute("data-contrast-warning", t), t && this.warn(`the custom colour has less than ${ot}:1 contrast with its text.`);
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
		j(this.activeClock, this.stats, this.budget, () => super.update(e), (e) => this.recordFault("update", e));
	}
	pause() {
		this.paused = !0, this.setAttribute("paused", "");
	}
	resume() {
		this.paused = !1, this.removeAttribute("paused"), this.requestUpdate();
	}
	updateData(e) {
		return M(this, s.properties, e, (e) => this.warn(e)), this.updateComplete;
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
		return Ve();
	}
	static get referenceStates() {
		return He;
	}
	bindObservers() {
		this.unbindObservers(), this.lazyParts && !this.partsReady && (this.stopVisible = Be(this, (e) => {
			e && (this.partsReady = !0);
		}), this.partsReady && this.unbindObservers()), (this.resizeMode === "observe" || this.resizeMode === "adapt") && (this.stopSize = ze(this, (e) => {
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
		let t = q(e.value);
		return (typeof e.text == "string" ? e.text.trim() : "") || (t === void 0 ? "" : String(t));
	}
	get itemStates() {
		let e = this.validItems;
		return e.map(({ item: t, key: n }, r) => {
			let i = typeof t.label == "string" ? t.label.trim() : "", a = String(t.variant ?? "neutral");
			return {
				key: n,
				name: i || this.itemText(t),
				value: q(t.value),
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
      aria-label=${y(this.label.trim() || void 0)}
      >${ne(t, (e) => e.key, (t, r) => {
			let i = e[r].item, a = this.itemText(i);
			return n`<span
            part="item"
            role="listitem"
            aria-posinset=${t.position}
            aria-setsize=${t.size}
            aria-label=${y(t.name === a ? void 0 : t.name)}
            aria-disabled=${y(i.disabled ? "true" : void 0)}
            aria-current=${y(i.selected ? "true" : void 0)}
            data-key=${t.key}
            data-variant=${t.variant}
            ?data-selected=${i.selected === !0}
            ?data-disabled=${i.disabled === !0}
            >${a}</span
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
		let e = this.statusName, t = e ? Y[e] : void 0, i = t?.tone ?? this.variant, a = this.customFill, o = Kt(this.size), c = S(this.size, B, void 0), l = this.visibleText, u = this.label.trim(), d = u !== "" && u.toLowerCase() !== l.toLowerCase(), ee = e !== void 0 && !d && l.toLowerCase() !== e, te = this.icon !== "" || this.slottedIcon, f = this.isEmpty, p = !this.lazyParts || this.partsReady, m = this.counterText, h = this.deltaInfo, g = this.suffixText, _ = this.isAsync && this.asyncStatus === "loading", v = this.content, ne = this.value == null && v.display !== "" && `${v.full}${g}` !== v.display ? `${v.full}${g}` : void 0, re = this.slottedText || m || this.text.trim() || e || "", b = Ke.test(re), x = [this.selected ? "selected" : "", this.disabled ? "disabled" : ""].filter(Boolean).join(", "), C = this.isControl, w = this.focusable, T = this.selfFocusable, E = this.live && m !== void 0, D = this.slottedTooltip && !w, O = w || D ? "tooltip" : void 0, ie = this.details().join("; "), k = this.textAlternative, A = k === "hidden" ? "" : k === "visible" ? this.describe() : ie, j = [A ? "description" : "", T || D ? "tooltip" : ""].filter(Boolean).join(" ") || void 0, M = n`${d ? n`<span class="sr-only">${u}</span>` : r}
      ${x ? n`<span class="sr-only">(${x}) </span>` : r}
      ${ee && !d ? n`<span class="sr-only">${e}: </span>` : r}
      ${t ? n`<span part="status" aria-hidden="true"
              >${t.glyph}</span
            >` : r}
      <span part="icon" aria-hidden="true" ?hidden=${!te}
        ><slot name="icon" @slotchange=${this.handleSlot}
          >${this.iconGlyph}</slot
        ></span
      >
      <span
        part="label"
        data-testid=${y(s.testHooks ? "war-badge-label" : void 0)}
        aria-hidden=${y(d || E ? "true" : void 0)}
        ><span part=${y(b ? "count" : void 0)}
          ><slot @slotchange=${this.handleSlot}
            >${m ?? Ge(J(this.text.trim(), this.maxCharsValue) || e, this.pseudoLocale)}</slot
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
      ></span>`, N = M;
		return C && this.isLink ? N = n`<a
        part="control"
        href=${y(this.disabled ? void 0 : X(this.href))}
        target=${y(this.target || void 0)}
        rel=${y(this.rel || (this.target === "_blank" ? "noopener" : void 0))}
        role=${y(this.disabled ? "link" : void 0)}
        tabindex=${y(this.disabled ? -1 : void 0)}
        aria-disabled=${y(this.disabled ? "true" : void 0)}
        aria-describedby=${y(O)}
        @click=${this.handleControlClick}
        >${M}</a
      >` : C && (N = n`<button
        part="control"
        type="button"
        ?disabled=${this.disabled}
        aria-describedby=${y(O)}
        @click=${this.handleControlClick}
      >
        ${M}
      </button>`), n`<span
        part="base"
        role=${y(this.live && !E ? "status" : T ? "group" : void 0)}
        tabindex=${y(T ? "0" : void 0)}
        aria-label=${y(T && this.accessibleName ? this.accessibleName : void 0)}
        aria-describedby=${y(j)}
        title=${y(ne ?? (l && !d && !w && !D ? l : void 0))}
        aria-busy=${y(this.loading || _ ? "true" : void 0)}
        ?data-empty=${f}
        ?data-selected=${this.selected}
        ?data-loading=${this.loading || _}
        ?data-error=${this.isAsync && this.asyncStatus === "error"}
        ?data-dot=${this.dot}
        data-trend=${y(h?.trend)}
        ?data-interactive=${C || this.dismissible || w}
        ?data-clickable=${C && !this.disabled}
        ?data-disabled=${this.disabled}
        @pointerenter=${this.handlePointerEnter}
        @pointerleave=${this.handlePointerLeave}
        @focus=${this.handleFocus}
        @focusin=${this.handleFocus}
        @blur=${this.handleBlur}
        @focusout=${this.handleBlur}
        @keydown=${this.handleKeydown}
        data-variant=${i}
        data-appearance=${this.appearance}
        data-shape=${this.shape}
        data-elevation=${this.elevation}
        data-custom=${y(a?.kind)}
        ?data-custom-size=${!c && o !== void 0}
        ?data-ring=${this.ring || this.bordered}
        ?data-bordered=${this.bordered}
        ?data-pulse=${this.pulse && p}
        ?data-compact=${this.compact}
        data-testid=${y(s.testHooks ? "war-badge" : void 0)}
      >
        ${N} ${this.renderStateMessage()}
        ${E ? n`<span class="sr-only" role="status">${this.announced}</span>` : r}
        ${this.dismissible ? n`<button
                part="dismiss"
                type="button"
                aria-label=${this.dismissLabel.trim() || "Dismiss"}
                aria-describedby=${y(C ? void 0 : O)}
                ?disabled=${this.disabled}
                @click=${this.handleDismissClick}
              >
                <span aria-hidden="true">✕</span>
              </button>` : r}
        <span
          part=${D ? "tooltip" : "tooltip-slot"}
          id=${y(D ? "tooltip" : void 0)}
          role=${y(D ? "tooltip" : void 0)}
          ?hidden=${!D}
          ><slot name="tooltip" @slotchange=${this.handleSlot}></slot
        ></span>
        ${w ? n`<span
                id="tooltip"
                part="tooltip"
                role="tooltip"
                ?hidden=${!this.tooltipOpen}
                ><span part="tooltip-content">${this.tooltip}</span></span
              >` : r}
      </span>
      ${A ? n`<span
              id="description"
              part="description"
              ?data-visible=${k === "visible"}
              ?hidden=${k !== "visible"}
              >${A}</span
            >` : r}
      <span part="announcer" aria-live="polite" aria-atomic="true"
        >${this.announcement}</span
      >`;
	}
};
s("badge", Yt);
export { w as A, ie as C, A as D, E, N as M, D as O, O as S, k as T, L as _, $ as a, P as b, De as c, pe as d, xe as f, _e as g, ve as h, Rt as i, T as j, j as k, Ee as l, me as m, Yt as n, Vt as o, Se as p, Wt as r, Ue as s, K as t, ge as u, Te as v, M as w, F as x, he as y };
