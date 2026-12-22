import { r as e } from "./warui-lit.mjs";
import { a as t, s as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-war-element.mjs";
import { n as a, r as o, t as s } from "./warui-dev-warn.mjs";
import { t as c } from "./warui-registration.mjs";
import { t as l } from "./warui-live-region.mjs";
import { i as u } from "./warui-formatters.mjs";
import { Dn as d, En as f, On as p, Sn as m, hn as ee, qt as h } from "./warui-window.mjs";
import { n as te, r as ne, t as re } from "./warui-catalog.mjs";
import { t as ie } from "./warui-digits.mjs";
import { t as ae } from "./warui-localize-controller.mjs";
import { t as g } from "./warui-if-defined.mjs";
import { a as oe, t as se } from "./warui-features.mjs";
import { a as _, i as ce, o as v, s as le, t as ue } from "./warui-variants.mjs";
import { t as y } from "./warui-style-map.mjs";
import { A as de, C as fe, D as pe, O as me, T as he, b as ge, i as _e } from "./warui-war-badge.mjs";
import { t as ve } from "./warui-keyed.mjs";
import { i as ye, r as be } from "./warui-i18n-kit.mjs";
// packages/components/dist/components/avatar/avatar-constants.js
var xe = [
	"skeleton",
	"blur",
	"none",
	"silhouette"
], Se = 1e4, Ce = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
], we = [
	"circle",
	"rounded",
	"square"
], Te = ["solid", "gradient"], Ee = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], De = [
	"upper",
	"lower",
	"none"
], Oe = ["cover", "contain"], ke = [
	"none",
	"xs",
	"sm",
	"md",
	"lg"
], Ae = 5e3, je = {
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
}, Me = Object.keys(je), Ne = {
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
}, Pe = Object.keys(Ne), b = {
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
}, Fe = Object.keys(b), Ie = [
	"sr-only",
	"visible",
	"hidden"
], Le = [
	"off",
	"brief",
	"verbose"
], Re = [
	"auto",
	"reduce",
	"full"
], ze = { fromAttribute: (e) => e !== "false" };
function Be(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
function Ve(e, t = 99) {
	if (e == null || typeof e != "string" && typeof e != "number") return "";
	let n = String(e).trim();
	if (n === "") return "";
	if (/^-?\d+(?:\.\d+)?$/.test(n)) {
		let e = Math.floor(Number(n));
		return !Number.isFinite(e) || e <= 0 ? "" : e > t ? `${t}+` : String(e);
	}
	return Array.from(n).slice(0, 3).join("");
}
// packages/components/dist/components/avatar/avatar-name-initials.js
function He(e) {
	let t = Intl.Segmenter;
	return t ? [...new t(void 0, { granularity: "grapheme" }).segment(e)].map((e) => e.segment) : Array.from(e);
}
var Ue = /^[\p{L}\p{N}]/u;
function We(e) {
	for (let t of He(e)) if (Ue.test(t)) return t;
	return "";
}
function Ge(e, t = 2) {
	return typeof e == "string" ? Ke(e.split(/[\s\u200b]+/u), t, !1) : "";
}
function Ke(e, t, n) {
	let r = _(Math.trunc(Number(t)), 1, 2, 2), i = e.map(We).filter(Boolean);
	if (!i.length) return "";
	let a = r === 1 || i.length === 1 ? [i[0]] : [i[0], i[i.length - 1]];
	return n && a.length === 2 && r === 2 && (a = a.reverse()), a.join("").toLocaleUpperCase();
}
var qe = Object.freeze([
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
]), Je = Object.freeze([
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
]), Ye = Object.freeze([
	"zh",
	"ja",
	"ko",
	"vi",
	"hu"
]);
function Xe(e, t) {
	return Array.isArray(e) ? new Set(e.filter((e) => typeof e == "string").map((e) => e.trim().replace(/\.$/u, "").toLocaleLowerCase()).filter(Boolean)) : new Set(t);
}
function Ze(e) {
	if (typeof e == "string" && e.trim()) try {
		let [t] = Intl.getCanonicalLocales(e.trim());
		return t?.split("-")[0]?.toLowerCase();
	} catch {
		return;
	}
}
function Qe(e) {
	let t = Ze(e);
	return t !== void 0 && Ye.includes(t);
}
function $e(e, t = void 0, n = void 0) {
	if (typeof e != "string") return "";
	let r = typeof t == "object" && t ? t : {}, i = Xe(r.prefixes, Je), a = Xe(r.particles, qe), o = (e) => e.replace(/\.$/u, "").toLocaleLowerCase(), s = e.split(/[\s\u200b]+/u).filter(Boolean);
	for (; s.length > 1 && i.has(o(s[0]));) s.shift();
	r.splitHyphens === !0 && (s = s.flatMap((e) => e.split(/[-\u2010\u2011]+/u)).filter(Boolean));
	let c = s.length - 1;
	return s = s.filter((e, t) => t === 0 || t === c || !a.has(o(e))), Ke(s, r.max ?? 2, Qe(n));
}
function et(e) {
	return typeof e == "string" ? He(e.trim()).slice(0, 2).join("") : "";
}
// packages/components/dist/components/avatar/avatar-color-palette.js
var tt = Object.freeze([
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
	"info"
]), nt = /^[a-z][a-z0-9-]*$/;
function rt(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n += 1) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function it(e, t = tt) {
	if (typeof e != "string") return;
	let n = e.trim().replace(/\s+/gu, " ").normalize("NFC").toLowerCase();
	if (!n) return;
	let r = Array.isArray(t) ? t.filter((e) => typeof e == "string" && nt.test(e)) : [], i = r.length ? r : tt, a = i[rt(n) % i.length];
	return {
		background: `var(--war-color-${a})`,
		foreground: `var(--war-color-on-${a})`
	};
}
// packages/components/dist/components/avatar/avatar-image-safety.js
function at(e) {
	if (typeof e != "string") return;
	let t = e.trim().split(/[\s,]+/u);
	if (t.length < 1 || t.length > 2 || t[0] === "") return;
	let n = [];
	for (let e of t) {
		let t = /^(-?\d+(?:\.\d+)?)%?$/.exec(e);
		if (!t) return;
		n.push(_(Number(t[1]), 0, 100));
	}
	return `${n[0]}% ${n[1] ?? 50}%`;
}
var ot = [
	"http:",
	"https:",
	"blob:"
];
function st(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t) return !1;
	if (/^data:/i.test(t)) return /^data:image\//i.test(t);
	try {
		let e = new URL(t, "https://war.invalid/");
		return ot.includes(e.protocol);
	} catch {
		return !1;
	}
}
function ct(e) {
	let t = [];
	for (let n of e.matchAll(/\s*([^\s,]+)(?:\s+[^\s,]+)?\s*(?:,|$)/gu)) t.push(n[1]);
	return t;
}
function lt(e) {
	if (typeof e != "string" || !e.trim()) return !1;
	let t = ct(e);
	return t.length > 0 && t.every(st);
}
var ut = 6e4, x = /* @__PURE__ */ new Map();
function dt(e, t = Date.now()) {
	x.set(e, t + ut);
}
function ft(e, t = Date.now()) {
	let n = x.get(e);
	return n === void 0 ? !1 : n <= t ? (x.delete(e), !1) : !0;
}
function pt(e) {
	x.delete(e);
}
var mt = 3e5, ht = /* @__PURE__ */ new WeakMap();
function gt(e, t, n = {}) {
	let r = n.now ?? Date.now(), i = n.ttl ?? 3e5, a = ht.get(e);
	a || (a = /* @__PURE__ */ new Map(), ht.set(e, a));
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
function _t(e, t) {
	ht.get(e)?.delete(t);
}
var vt = [
	"no-referrer",
	"no-referrer-when-downgrade",
	"origin",
	"origin-when-cross-origin",
	"same-origin",
	"strict-origin",
	"strict-origin-when-cross-origin",
	"unsafe-url"
], yt = ["anonymous", "use-credentials"], bt = "strict-origin-when-cross-origin";
function xt(e) {
	return v(e, vt, bt);
}
function St(e) {
	return v(e, yt, void 0);
}
// packages/components/dist/components/avatar/avatar-sprite-team.js
var Ct = 100;
function wt(e, t) {
	if (typeof e != "object" || !e) return;
	let { src: n, columns: r, rows: i } = e;
	if (typeof n != "string" || !n.trim() || !Number.isInteger(r) || !Number.isInteger(i) || r < 1 || i < 1 || r > Ct || i > Ct) return;
	let a = r * i, o = typeof t == "number" ? t : NaN;
	if (!(!Number.isInteger(o) || o < 0 || o >= a)) return {
		src: n.trim(),
		columns: r,
		rows: i,
		column: o % r,
		row: Math.floor(o / r)
	};
}
var Tt = [
	"person",
	"bot",
	"system"
];
function Et(e) {
	return v(e, Tt, "person");
}
function Dt(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { name: e, src: r } = n, i = typeof e == "string" ? e.trim() : "", a = st(r) ? r.trim() : void 0;
		(i || a) && t.push({
			src: a,
			text: Ge(i, 1),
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
// packages/components/dist/components/avatar/avatar-theme.js
var Ot = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], kt = [
	"compact",
	"comfortable",
	"spacious"
], At = [
	"accessible",
	"sequential",
	"diverging",
	"warm",
	"cool"
], jt = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"error",
	"empty"
], Mt = [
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
], Nt = {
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
function Pt(e, t) {
	return t?.length ? t : Nt[e] ?? Nt.accessible;
}
var Ft = {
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
function It(e) {
	let t = /^\s*rgb\(\s*(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})\s*\)\s*$/i.exec(e);
	if (!t) return;
	let n = t.slice(1).map(Number);
	if (!n.some((e) => e < 0 || e > 255)) return n;
}
function Lt(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * (t ?? 0) + .7152 * (n ?? 0) + .0722 * (r ?? 0);
}
function Rt(e, t) {
	let [n, r] = [Lt(e), Lt(t)].sort((e, t) => t - e);
	return Math.round(((n ?? 0) + .05) / ((r ?? 0) + .05) * 100) / 100;
}
function zt(e) {
	return [
		"rgb",
		"(",
		e.join(" "),
		")"
	].join("");
}
var S = (e, t) => {
	let n = e?.trim() ?? "";
	return n && n.length <= 120 && !/[;{}<>\\]|url\(|expression|@import|\/\*/i.test(n) ? n : t;
};
function Bt(e) {
	let t = S(e?.color, "var(--war-color-primary)"), n = It(t), r = [
		255,
		255,
		255
	], i = [
		0,
		0,
		0
	], a = n ? Rt(i, n) >= Rt(r, n) ? zt(i) : zt(r) : "var(--war-color-on-primary)", o = n ? Math.max(Rt(i, n), Rt(r, n)) : 0, s = [{
		pair: "brand foreground on brand background",
		ratio: o,
		required: 4.5,
		passes: o >= 4.5
	}], c = {
		"--war-avatar-background": t,
		"--war-avatar-foreground": a,
		"--war-avatar-radius": S(e?.radius, "var(--war-radius-full)"),
		...e?.fontFamily ? { "--war-avatar-font-family": S(e.fontFamily, "var(--war-font-family)") } : {}
	};
	return {
		tokens: c,
		contrast: s,
		failing: s.filter((e) => !e.passes).map((e) => e.pair),
		css: Vt(c)
	};
}
function Vt(e, t = "war-avatar") {
	let n = Object.entries(e).filter(([e]) => /^--war-avatar-[a-z0-9-]+$/.test(e)).map(([e, t]) => `  ${e}: ${S(t, "initial")};`).join("\n");
	return `${S(t, "war-avatar")} {\n${n}\n}`;
}
function Ht(e) {
	let t = {
		...Ft,
		...e?.tokens ?? {}
	}, n = Object.entries(t).map(([e, t]) => `${e}: ${t}`);
	for (let t of e?.contrast ?? []) n.push(`/* ${t.pair}: ${t.ratio}:1 (minimum ${t.required}) ${t.passes ? "pass" : "check"} */`);
	return n.join("\n");
}
function Ut(e, t, n = {}) {
	let r = Vt(t, n.selector), i = e.nodeType === 9 ? e : e.ownerDocument, a = i.defaultView?.CSSStyleSheet;
	if (!n.nonce && a && "adoptedStyleSheets" in e) try {
		let t = new a();
		return t.replaceSync(r), e.adoptedStyleSheets = [...e.adoptedStyleSheets, t], () => {
			e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== t);
		};
	} catch {}
	let o = i.createElement("style");
	return n.nonce && (o.nonce = n.nonce), o.textContent = r, (e.nodeType === 9 ? i.head : e).append(o), () => o.remove();
}
function Wt() {
	return Ft;
}
// packages/components/dist/components/avatar/avatar-base-styles.js
var Gt = e`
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
      ${le("avatar")}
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
`, Kt = e`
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
`, qt = e`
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
`, Jt = e`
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
`;
// packages/components/dist/components/avatar/avatar-host.js
function C(e) {
	return e;
}
function Yt(e) {
	return e;
}
// packages/components/dist/components/avatar/avatar-image-source.js
function Xt(e) {
	return e.phase;
}
function Zt(e) {
	return e.phase === "loading";
}
function Qt(e) {
	let t = nn(e);
	t && pt(t), typeof e.resolver == "function" && e.identity && _t(e.resolver, e.identity), e.failedTiles = /* @__PURE__ */ new Set(), e.attempt += 1;
}
function $t(e) {
	e.refresh();
}
function en(e) {
	let t = e.pending;
	e.pending = [];
	for (let [n, r] of t) try {
		e.emit(n, r);
	} catch (t) {
		(e.constructor.development || o()) && a("war-avatar", `a war-${n} listener threw: ${String(t)}`, !0);
	}
}
function tn(e) {
	e.timer !== void 0 && clearTimeout(e.timer), e.timer = void 0;
}
function nn(e) {
	return e.src?.trim() || e.resolvedSrc || e.srcset?.trim() || void 0;
}
function rn(e, t, n) {
	e.phase = "error", e.pending.push(["error", {
		src: t,
		reason: n
	}]);
}
function an(e) {
	e.token += 1;
	let t = e.token;
	if (e.resolvedSrc = void 0, e.activeSprite = void 0, e.isPlaceholderShown = !1, e.isTimerDirty = !0, e.anonymous || e.tiles.length) {
		e.phase = "idle";
		return;
	}
	let n = e.src?.trim(), r = e.srcset?.trim();
	if (n || r) {
		e.applySource(n, r);
		return;
	}
	if (e.sprite !== void 0 && e.sprite !== null) {
		let t = wt(e.sprite, e.index);
		if (!t) {
			let t = e.sprite.src;
			e.applyFailure(typeof t == "string" ? t : "", "sprite");
			return;
		}
		e.activeSprite = t, e.resolvedSrc = t.src, e.applySource(t.src, void 0);
		return;
	}
	let i = e.identity?.trim();
	e.resolver && i ? on(e, t, i) : e.phase = "idle";
}
function on(e, t, n) {
	e.phase = "loading", gt(e.resolver, n, { ttl: e.constructor.resolverTtl }).then((n) => {
		t === e.token && (n ? (e.resolvedSrc = n, e.applySource(n, void 0)) : e.phase = "idle");
	}, () => {
		t === e.token && e.applyFailure(n, "resolver");
	});
}
function sn(e, t, n) {
	let r = t || n || "";
	t && !st(t) || n && !lt(n) ? e.applyFailure(r, "invalid-src") : ft(r) ? e.applyFailure(r, "cached") : e.phase = "loading";
}
function cn(e) {
	if (e.phase !== "loaded" || !e.activeSprite || e.src?.trim() || e.srcset?.trim()) return !1;
	let t = wt(e.sprite, e.index);
	return !t || t.src !== e.activeSprite.src ? !1 : (e.activeSprite = t, !0);
}
function ln(e, t) {
	let n = t.target;
	e.phase = "loaded", e.pending.push(["load", { src: n.currentSrc || n.getAttribute("src") || "" }]);
}
function un(e, t) {
	let n = t.target, r = n.currentSrc || n.getAttribute("src") || nn(e) || "", i = nn(e);
	i && dt(i), e.applyFailure(r, "load");
}
// packages/components/dist/components/avatar/avatar-initials.js
function dn(e) {
	return e.display === "image" ? "the image" : e.display === "initials" ? `initials ${e.initials}` : "a placeholder";
}
var fn = (e) => /[\p{L}\p{N}]/u.test(e);
function pn(e) {
	let t = e.trim().split(/[\s\u200b]+/u).map((e) => Array.from(e).find(fn)).filter((e) => e !== void 0);
	return t.length === 0 ? "" : t.length === 1 ? t[0] : `${t[0]}${t[t.length - 1]}`;
}
function mn(e, t = "upper") {
	return typeof e == "string" ? t === "none" ? pn(e) : Be(Ge(e), t) : "";
}
function hn(e) {
	return e.value || e.cleanName;
}
function gn(e) {
	return typeof e.name == "string" ? e.name.trim() : "";
}
function _n(e) {
	if (e.tiles.length && !e.anonymous) return "image";
	let t = yn(e);
	return t === "initials" ? "initials" : t === "icon" ? "placeholder" : "image";
}
function vn(e) {
	if (e.anonymous) return e.anonymousLabel?.trim() || "Anonymous user";
	let t = e.accessibleLabel?.trim() || e.alt?.trim() || e.name?.trim() || "";
	!t && e.tiles.length && (t = e.tiles.map((e) => e.name || e.text).filter(Boolean).join(", ")), !t && e.showsSilhouette && (t = "Unknown user");
	let n = Et(e.kind);
	return t && n !== "person" ? `${t} (${e.kindLabel?.trim() || n})` : t;
}
function yn(e) {
	if (e.anonymous) return "icon";
	if (!e.tiles.length && e.phase !== "loading" && e.phase !== "loaded") return bn(e) ? "initials" : "icon";
}
function bn(e) {
	let t = e.initialsCase;
	return et(e.initials) || (e.nameRules !== void 0 || e.initialsLocale ? Be($e(e.name, e.nameRules, e.initialsLocale), t) : mn(e.name, t));
}
// packages/components/dist/components/avatar/avatar-announcements.js
function xn(e, t) {
	let n = [];
	return e.name !== t.name && n.push(t.name ? `Name changed to ${t.name}` : "Name removed"), e.display === t.display && e.initials === t.initials || e.display === t.display && t.display !== "initials" || n.push(`Now showing ${dn(t)}`), e.status !== t.status && n.push(t.status === void 0 ? "Status removed" : e.status === void 0 ? `Status is now ${b[t.status].text}` : `Status changed from ${b[e.status].text} to ${b[t.status].text}`), e.selected !== t.selected && n.push(t.selected ? "Selected" : "No longer selected"), n;
}
function Sn(e) {
	if (!e.length) return "No changes.";
	let t = e.slice(0, 3).join(". "), n = e.length - 3;
	return n > 0 ? `${t}. And ${n} more change${n > 1 ? "s" : ""}.` : `${t}.`;
}
function Cn(e) {
	return Sn(e.described ? xn(e.described, w(e)) : []);
}
function wn(e) {
	let t = e.changeSummary;
	return e.described = w(e), e.announceLevel !== "off" && e.live.announce(t), t;
}
function Tn(e, t) {
	e.announceLevel !== "off" && t && e.live.announce(t);
}
function w(e) {
	return {
		name: e.baseName,
		display: e.display,
		initials: bn(e),
		status: e.status,
		selected: e.selected
	};
}
function En(e) {
	e.announceLevel !== "off" && (e.groupTimer !== void 0 && clearTimeout(e.groupTimer), e.groupTimer = setTimeout(() => {
		e.groupTimer = void 0;
		let t = e.announced, n = w(e);
		if (e.announced = n, !t) return;
		let r = xn(t, n);
		if (!r.length || e.announceLevel === "off") return;
		let i = Sn(r);
		e.live.announce(e.announceLevel === "verbose" ? `${i} ${e.describe()}` : i);
	}, 150));
}
// packages/components/dist/components/avatar/avatar-layout.js
function Dn(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return _(Number(n[1]), 16, 256);
}
function On(e) {
	return !!(e.label?.trim() || e.subtitle?.trim());
}
// packages/components/dist/components/avatar/avatar-appearance.js
function kn(e) {
	e.theme === "auto" ? e.isThemeApplied &&= (e.removeAttribute("data-war-theme"), !1) : (e.setAttribute("data-war-theme", e.theme), e.isThemeApplied = !0);
	let t = e.density ?? An(e);
	t ? (e.setAttribute("data-density", t), e.isDensityApplied = !0) : e.isDensityApplied &&= (e.removeAttribute("data-density"), !1);
}
function An(e) {
	let t = e.parentNode;
	for (; t;) {
		let e = (t instanceof Element ? t : void 0)?.getAttribute("data-war-density");
		if (e && kt.includes(e)) return e;
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
}
function T(e) {
	ge(e, e.internals, e.states, jt);
}
function jn(e) {
	let t = !e.src?.trim() && !e.srcset?.trim() && !e.cleanName && !e.initials?.trim() && !e.members?.length, n = {
		hovered: e.isHovered,
		focused: e.isFocused,
		selected: e.selected,
		disabled: e.disabled,
		loading: e.phase === "loading",
		error: e.phase === "error",
		empty: t
	};
	return jt.filter((e) => n[e]);
}
function Mn(e) {
	if (e.theme !== "auto") return e.theme;
	let t = e.parentNode;
	for (; t;) {
		let e = (t instanceof Element ? t : void 0)?.getAttribute("data-war-theme");
		if (e === "light" || e === "dark" || e === "high-contrast") return e;
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
	return e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
// packages/components/dist/components/avatar/avatar-tooltip.js
function Nn(e) {
	let t = e.tooltipText?.trim() || (e.tooltip ? e.cleanName : ""), n = e.formatLastSeen();
	return [t, n && e.i18n.message("avatarLastSeen", { time: n })].filter(Boolean).join(" · ");
}
function E(e) {
	clearTimeout(e.tipTimer), e.tipTimer = void 0, e.isTipOpen &&= !1;
}
function Pn(e, t) {
	if (!e.tipText) return;
	clearTimeout(e.tipTimer);
	let n = t ? 0 : e.tooltipDelay;
	n === 0 ? e.isTipOpen = !0 : e.tipTimer = setTimeout(() => {
		e.isTipOpen = !0;
	}, n);
}
function Fn(e, t) {
	t.pointerType !== "touch" && (e.isHovered = !0, T(e), Pn(e, !1));
}
function In(e) {
	e.isFocused = !0, T(e), e.showOnFocus && Pn(e, !1);
}
function Ln(e) {
	e.isHovered = !1, T(e), e.isFocused || E(e);
}
function Rn(e) {
	e.isFocused = !1, T(e), e.isHovered || E(e);
}
// packages/components/dist/components/avatar/avatar-lifecycle.js
function zn(e, t) {
	kn(e), e.renderCount += 1, e.testId ? e.setAttribute("data-testid", e.testId) : e.removeAttribute("data-testid"), Bn(e), Vn(t, e), Hn(t, e);
	let n = yn(e);
	n !== e.lastFallback && (e.lastFallback = n, n && e.pending.push(["fallback", { kind: n }])), T(e), e.phase !== e.lastStatus && (e.pending.push(["status-change", {
		state: e.phase,
		previous: e.lastStatus
	}]), e.lastStatus = e.phase), en(e), Un(e), Wn(t, e), e.tipText || E(e);
	let r = w(e);
	e.described ??= r, e.announced ? xn(e.announced, r).length && En(e) : e.announced = r;
}
function Bn(e) {
	if (e.perf) {
		let t = Math.max(0, e.getNow() - e.renderStartedAt), n = _(Number(e.renderBudget), .1, 1e3, 16.7);
		e.emit("perf", {
			duration: t,
			budget: n,
			withinBudget: t <= n,
			renderCount: e.renderCount
		});
	}
}
function Vn(e, t) {
	if (e.has("locale") || e.has("lang")) {
		t.i18n.refresh();
		let e = t.locale || t.i18n.locale;
		if (e !== t.lastLocale) {
			let n = t.lastLocale;
			t.lastLocale = e, t.emit("locale-change", {
				locale: e,
				previous: n
			}), t.announce(t.formatMessage("avatarLocaleChanged", { language: e }));
		}
	}
}
function Hn(e, t) {
	if (e.has("phase") || e.has("placeholderDelay") || t.isTimerDirty) {
		if (t.isTimerDirty = !1, tn(t), t.isPlaceholderShown = !1, t.phase === "loading") {
			let e = _(t.placeholderDelay, 0, Se, 0);
			e === 0 ? t.isPlaceholderShown = !0 : t.timer = setTimeout(() => {
				t.timer = void 0, t.isPlaceholderShown = !0;
			}, e);
		}
		t.toggleAttribute("loading", t.phase === "loading"), t.setAttribute("data-state", t.phase);
	}
}
function Un(e) {
	e.isWarned || !e.src && !e.srcset || e.accessibleName || e.rowMode || !e.constructor.development && !o() || (e.isWarned = !0, a("war-avatar", "has an image but no alt or name; it is treated as decorative.", !0));
}
function Wn(e, t) {
	(e.has("interactive") || e.has("selectable") || e.has("href")) && t.interaction !== "static" && !t.accessibleName && a("war-avatar", "an interactive avatar needs a name as its accessible name.", t.constructor.development || o());
}
function Gn(e) {
	return e.testClock?.() ?? e.ownerDocument.defaultView?.performance.now() ?? 0;
}
function Kn(e, t) {
	e.renderStartedAt = e.getNow(), qn(t, e), Jn(t, e), (t.has("src") || t.has("srcset") || t.has("identity") || t.has("resolver") || t.has("attempt") || t.has("sprite") || t.has("anonymous") || t.has("members") || !e.hasUpdated || t.has("index") && !cn(e)) && an(e), Yn(e);
}
function qn(e, t) {
	if (e.has("theme") && (t.theme = v(t.theme, Ot, "auto")), e.has("density") && t.density !== void 0 && (t.density = v(t.density, kt, void 0)), e.has("colorScale") && (t.colorScale = v(t.colorScale, At, "accessible")), e.has("fontScale") && (t.fontScale = v(t.fontScale, [
		"sm",
		"md",
		"lg"
	], "md")), (e.has("members") || !t.hasUpdated) && (t.tiles = Dt(t.members), t.failedTiles = /* @__PURE__ */ new Set()), e.has("size")) {
		let e = v(t.size, Ce, void 0), n = e ? void 0 : Dn(t.size);
		e ? t.size = e : n === void 0 && (t.size = "md"), n === void 0 ? t.isCustomSized &&= (t.style.removeProperty("--war-avatar-size"), !1) : (t.style.setProperty("--war-avatar-size", `${n}px`), t.isCustomSized = !0);
	}
	if (e.has("ring") && t.ring !== void 0 && (t.ring = v(t.ring, Te, void 0)), e.has("status") && t.status !== void 0) {
		let e = v(t.status, Me, void 0);
		e === void 0 && a("war-avatar", `unknown status "${String(t.status)}" ignored.`, t.constructor.development || o()), t.status = e;
	}
}
function Jn(e, t) {
	e.has("statusPosition") && (t.statusPosition = v(t.statusPosition, Ee, "bottom-end")), e.has("initialsCase") && (t.initialsCase = v(t.initialsCase, De, "upper")), e.has("elevation") && (t.elevation = Math.round(_(Number(t.elevation), 0, 2, 0))), e.has("badgeMax") && (t.badgeMax = Math.round(_(Number(t.badgeMax), 1, 999, 99))), e.has("fit") && (t.fit = v(t.fit, Oe, "cover")), e.has("padding") && t.padding !== void 0 && (t.padding = v(t.padding, ke, void 0)), e.has("mark") && t.mark !== void 0 && (t.mark = v(t.mark, Pe, void 0)), e.has("shape") && (t.shape = v(t.shape, we, "circle")), e.has("tooltipDelay") && (t.tooltipDelay = _(t.tooltipDelay, 0, Ae, 400)), e.has("selected") && (t.selected = !!t.selected), e.has("status") && t.status !== void 0 && (t.status = v(t.status, Fe, void 0)), e.has("textAlternative") && (t.textAlternative = v(t.textAlternative, Ie, "sr-only")), e.has("announceLevel") && (t.announceLevel = v(t.announceLevel, Le, "brief")), e.has("motion") && (t.motion = v(t.motion, Re, "auto"));
}
function Yn(e) {
	let t = e.accessibleName, n = e.rowMode;
	e.toggleAttribute("data-row", n), e.removeAttribute("aria-description"), e.hostRoleExternal || (e.focusableStatic ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")) : e.decorative && e.interaction === "static" ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.setAttribute("aria-hidden", "true")) : e.interaction === "static" ? n ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")) : t ? (e.setAttribute("role", "img"), e.setAttribute("aria-label", t), e.removeAttribute("aria-hidden"), e.textAlternative !== "hidden" && e.setAttribute("aria-description", e.describe())) : (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.setAttribute("aria-hidden", "true")) : (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")));
}
// packages/components/dist/components/avatar/avatar-locale.js
function Xn(e, t = "en", n = {}, r) {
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
function Zn(e, t = "en", n = {}) {
	let r = e instanceof Date ? e : new Date(e);
	if (!Number.isFinite(r.getTime())) return "";
	try {
		return new Intl.DateTimeFormat(t, n).format(r);
	} catch {
		return new Intl.DateTimeFormat("en").format(r);
	}
}
function Qn(e, t = "en") {
	let n;
	try {
		n = new Intl.Collator(t, { sensitivity: "base" });
	} catch {
		n = new Intl.Collator("en", { sensitivity: "base" });
	}
	return [...e].sort(n.compare);
}
function $n(e, t = 24, n = "en") {
	let r = Math.max(1, Math.floor(t)), i;
	try {
		i = [...new Intl.Segmenter(n, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		i = Array.from(e);
	}
	return i.length <= r ? e : `${i.slice(0, Math.max(0, r - 1)).join("")}…`;
}
function D(e) {
	return `［${e.replace(/[aeiou]/gi, (e) => `${e}${e.toLowerCase()}`)}］`;
}
function er(e) {
	for (let t of e) {
		if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u.test(t) && /\p{L}/u.test(t)) return "rtl";
		if (/\p{L}/u.test(t)) return "ltr";
	}
}
// packages/components/dist/components/avatar/avatar-render-parts.js
function tr(e) {
	let n = e.src?.trim(), r = n || e.resolvedSrc, i = e.srcset?.trim(), a = at(e.focalPoint), o = !n && !i ? e.activeSprite : void 0, s = o ? `inline-size: ${o.columns * 100}%; block-size: ${o.rows * 100}%; object-fit: fill; transform: translate(${-o.column / o.columns * 100}%, ${-o.row / o.rows * 100}%)` : a ? `object-position: ${a}` : void 0;
	return ve(`${e.attempt}:${r ?? ""}:${i ?? ""}`, t`<img
      part="image"
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable="false"
      loading=${e.lazy ? "lazy" : "eager"}
      src=${g(r)}
      srcset=${g(i)}
      sizes=${g(i && e.sizes?.trim() || void 0)}
      crossorigin=${g(St(e.crossOrigin))}
      referrerpolicy=${xt(e.referrerPolicy)}
      style=${g(s)}
      ?data-loaded=${e.phase === "loaded"}
      @load=${e.handleLoad}
      @error=${e.handleError}
    />`);
}
function nr(e, r) {
	if (r === "initials") return t`<span
      part="initials"
      data-case=${e.initialsCase}
      aria-hidden="true"
      >${bn(e)}</span
    >`;
	if (e.showsSilhouette) return t`<span part="icon" aria-hidden="true"
      ><slot name="placeholder"
        >${n`<svg class="silhouette" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
      ></span
    >`;
	let i = e.fallbackIcon?.trim();
	return t`<span part="icon" aria-hidden="true"
    ><slot name="empty"
      ><slot name="icon"
      >${i ? t`<span>${i}</span>` : n`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`}</slot></slot
    ></span
  >`;
}
function rr(e) {
	let n = e.tiles.length;
	return t`<span part="team" data-count=${n} aria-hidden="true">
    ${e.tiles.map((n, i) => {
		let a = n.src && !e.failedTiles.has(i);
		return t`<span part="tile"
        >${n.text}${a ? t`<img
                alt=""
                decoding="async"
                loading=${e.lazy ? "lazy" : "eager"}
                src=${g(n.src)}
                crossorigin=${g(St(e.crossOrigin))}
                referrerpolicy=${xt(e.referrerPolicy)}
                @error=${() => {
			e.failedTiles = /* @__PURE__ */ new Set([...e.failedTiles, i]);
		}}
              />` : r}</span
      >`;
	})}
  </span>`;
}
function ir(e) {
	let i = Et(e.kind);
	return e.anonymous || i === "person" ? r : t`<span part="mark" data-kind=${i} aria-hidden="true"
    ><slot name="mark"
      >${i === "bot" ? n`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>` : n`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`}</slot
    ></span
  >`;
}
function ar(e) {
	let n = ir(e) !== r, i = e.roleMark ? Ne[e.roleMark] : void 0;
	return n ? i ? t`<span
          part="mark"
          aria-hidden="true"
          data-tone=${i.tone}
          data-corner=${e.roleMarkCorner}
          >${i.glyph}</span
        >` : r : !i && !e.isSlottedMark ? t`<slot
      name="mark"
      hidden
      @slotchange=${e.handleSlot}
    ></slot>` : t`<span
    part="mark"
    aria-hidden="true"
    data-tone=${g(i?.tone)}
    data-corner=${e.roleMarkCorner}
    ><slot name="mark" @slotchange=${e.handleSlot}
      >${i?.glyph ?? r}</slot
    ></span
  >`;
}
function or(e) {
	let n = e.status ? je[e.status] : void 0;
	return n ? t`<span
        part="status"
        aria-hidden="true"
        data-status=${e.status}
        data-tone=${n.tone}
        data-corner=${e.statusPosition}
        >${n.glyph}</span
      >` : r;
}
function sr(e) {
	let n = e.badgeText;
	return n ? t`<span part="badge" aria-hidden="true">${n}</span>` : r;
}
function cr(e) {
	return e.disabled ? t`<slot
      name="overlay"
      hidden
      @slotchange=${e.handleSlot}
    ></slot>` : t`<span part="overlay" ?hidden=${!e.hasOverlay}
    ><slot name="overlay" @slotchange=${e.handleSlot}
      ><span aria-hidden="true">${(e.overlay ?? "").trim()}</span></slot
    ></span
  >`;
}
function lr(e) {
	if (!e.rowMode) return r;
	let n = e.anonymous ? e.accessibleName : e.label?.trim() || "", i = e.anonymous ? "" : e.subtitle?.trim() || "";
	return t`<span part="text" style=${g(e.writingMode ? `writing-mode: ${e.writingMode}` : void 0)}
    >${n ? t`<span part="label" dir="auto" title=${n}>${e.pseudoLocale ? D(n) : n}</span>` : r}${i ? t`<span part="subtitle" dir="auto" title=${i}>${e.pseudoLocale ? D(i) : i}</span>` : r}</span
  >`;
}
// packages/components/dist/components/avatar/avatar-render.js
function ur(e, n) {
	let i = v(e.placeholder, xe, "skeleton");
	return t`${e.tiles.length && !e.anonymous ? rr(e) : r}${(e.phase === "loading" || e.phase === "loaded") && nn(e) ? e.renderImage() : r}${n ? nr(e, n) : r}${e.phase === "loading" && e.isPlaceholderShown && i !== "none" && i !== "silhouette" ? t`<span
          part="placeholder"
          data-kind=${i}
          aria-hidden="true"
        ></span>` : r}${e.selectable && e.selected ? t`<span part="check" aria-hidden="true">✓</span>` : r}`;
}
function dr(e) {
	let { tipText: t, hasTooltipSlot: n, detailTip: r, interaction: i, style: a, sprite: o, padding: s, label: c, face: l, row: u, ring: d, frameStyle: f, staticRow: p, alt: m } = fr(e), ee = pr(t, n, r, e), { describedBy: h, decorativeStatic: te, showDescription: ne, mode: re } = mr(e, i, r), ie = e.focusableStatic, ae = e.touchTargets && (i !== "static" || ie), g = e.disabled ? "true" : void 0, oe = e.disabled ? "-1" : void 0;
	return vr(ae, e, d, f, p, m, i === "link" ? hr(e, a, o, s, c, h, g, oe, l) : i === "button" ? gr(a, o, e, s, c, h, g, oe, l) : _r(e, ie, u, te, c, a, o, s, h, l), ee, ne, c, re, i);
}
function fr(e) {
	let t = yn(e), n = e.colorFromName && !e.anonymous ? it(e.name, Pt(e.colorScale, e.palette)) : void 0, r = e.rowMode, i = e.anonymous ? "" : e.alt?.trim(), a = t && n ? {
		"--war-avatar-fill": n.background,
		"--war-avatar-text": n.foreground
	} : {}, o = e.accessibleName || void 0, s = e.interaction, c = r && s === "static", l = !!e.activeSprite, u = e.ringKind, d = String(e.ringColor ?? "").trim(), f = u === "solid" && _e(d) ? d : void 0, p = e.padding ?? (e.fit === "contain" ? "sm" : void 0), m = { "--war-avatar-ring-custom": f }, ee = ur(e, t), h = e.tipText, te = e.isSlottedTooltip || !!e.querySelector("[slot=\"tooltip\"]");
	return {
		tipText: h,
		hasTooltipSlot: te,
		detailTip: !!(e.tooltipText?.trim() || te),
		interaction: s,
		style: a,
		sprite: l,
		padding: p,
		label: o,
		face: ee,
		row: r,
		ring: u,
		frameStyle: m,
		staticRow: c,
		alt: i
	};
}
function pr(e, n, i, a) {
	return !e && !n ? r : i ? t`<span
          part="tooltip"
          id=${a.tipId}
          role="tooltip"
          ?hidden=${!a.isTipOpen}
          ><slot name="tooltip" @slotchange=${a.handleSlot}>${e}</slot></span
        >` : a.isTipOpen ? t`<span
            part="tooltip"
            id=${a.tipId}
            role="tooltip"
            aria-hidden="true"
            ><slot name="tooltip" @slotchange=${a.handleSlot}>${e}</slot></span
          >` : r;
}
function mr(e, t, n) {
	let r = e.textAlternative, i = e.decorative && t === "static", a = r !== "hidden" && !i;
	return {
		describedBy: [
			a ? e.descId : "",
			n ? e.tipId : "",
			t !== "static" && e.announceLevel === "verbose" ? e.keysId : ""
		].filter(Boolean).join(" ") || void 0,
		decorativeStatic: i,
		showDescription: a,
		mode: r
	};
}
function hr(e, n, r, i, a, o, s, c, l) {
	let u = e.target;
	return t`<a
      part="base"
      style=${y(n)}
      ?data-sprite=${r}
      data-fit=${e.fit}
      data-padding=${g(i)}
      href=${g(e.disabled ? void 0 : e.safeHref)}
      role=${g(e.disabled ? "link" : void 0)}
      target=${g(u || void 0)}
      rel=${g(u === "_blank" ? "noopener noreferrer" : void 0)}
      aria-label=${g(a)}
      aria-describedby=${g(o)}
      aria-disabled=${g(s)}
      tabindex=${g(c)}
      @click=${e.handleClick}
      >${l}</a
    >`;
}
function gr(e, n, r, i, a, o, s, c, l) {
	return t`<button
      part="base"
      type="button"
      style=${y(e)}
      ?data-sprite=${n}
      data-fit=${r.fit}
      data-padding=${g(i)}
      aria-label=${g(a)}
      aria-pressed=${g(r.selectable ? r.selected ? "true" : "false" : void 0)}
      aria-describedby=${g(o)}
      aria-disabled=${g(s)}
      tabindex=${g(c)}
      @click=${r.handleClick}
    >
      ${l}
    </button>`;
}
function _r(e, n, r, i, a, o, s, c, l, u) {
	let d = (e.hostRoleExternal || n) && !r, f = i || d && !a;
	return t`<span
      part="base"
      style=${y(o)}
      ?data-sprite=${s}
      data-fit=${e.fit}
      data-padding=${g(c)}
      role=${g(d && a && !i ? "img" : void 0)}
      aria-label=${g(d && !i ? a : void 0)}
      aria-describedby=${g(d && a ? l : void 0)}
      aria-hidden=${g(f && d ? "true" : void 0)}
      tabindex=${g(n ? "0" : void 0)}
      >${u}</span
    >`;
}
function vr(e, n, i, a, o, s, c, l, u, d, f, p) {
	return t`<span
      class="frame"
      part="frame avatar"
      ?data-touch-target=${e}
      data-elevation=${n.elevation}
      ?data-ring=${i !== void 0}
      style=${y(a)}
      role=${g(o && s ? "img" : void 0)}
      aria-label=${g(o && s ? s : void 0)}
      aria-hidden=${g(o && !s ? "true" : void 0)}
    >
      ${i ? t`<span
              part="ring"
              aria-hidden="true"
              data-ring=${i}
              ?data-seen=${i === "gradient" && n.seen}
            ></span>` : r}
      ${c}${n.copyValue ? t`<button part="copy" type="button" aria-label=${n.i18n.message("avatarCopyIdentity")} ?disabled=${n.disabled} @click=${n.handleCopyButtonClick}>⧉</button>` : r}${ir(n)}${ar(n)}${or(n)}${sr(n)}${cr(n)}${l}
    </span>
    ${lr(n)}${u && (d || n.status || n.description) ? t`<span
            id=${n.descId}
            part="description"
            class=${f === "sr-only" ? "sr-only" : ""}
            >${n.describe()}</span
          >` : r}${p !== "static" && n.announceLevel === "verbose" ? t`<span id=${n.keysId} class="sr-only"
            >${n.keymapHelp}</span
          >` : r}`;
}
// packages/components/dist/components/avatar/avatar-localization.js
function yr(e, t) {
	e.locale = p(t), e.lang = e.locale, e.requestUpdate();
}
function br(e, t, n = e.locale || e.i18n.locale) {
	let r = e.avatarMessages.register(n, t);
	return e.messages = t, e.requestUpdate(), r;
}
function xr(e, t, n = {}) {
	let r = e.avatarMessages.format(t, e.locale || e.i18n.locale, n);
	return e.pseudoLocale ? D(r) : r;
}
function Sr(e, t, n = {}) {
	return Xn(t, e.locale || e.i18n.locale, {
		...e.numberFormat,
		...n
	}, e.numberingSystem);
}
function Cr(e, t, n = {}) {
	return Zn(t, e.locale || e.i18n.locale, {
		calendar: e.calendar,
		timeZone: e.timeZone,
		...n
	});
}
function wr(e, t) {
	return Qn(t, e.locale || e.i18n.locale);
}
function Tr(e, t, n = 24) {
	return $n(t, n, e.locale || e.i18n.locale);
}
function Er(e) {
	return er(`${e.label ?? ""} ${e.subtitle ?? ""}`) ?? e.i18n.direction;
}
function Dr(e, t = Date.now()) {
	let n = Date.parse(e.lastSeen ?? "");
	if (!Number.isFinite(n)) return "";
	let r = (n - t) / 1e3, i = [
		[31536e3, "year"],
		[2592e3, "month"],
		[86400, "day"],
		[3600, "hour"],
		[60, "minute"]
	].find(([e]) => Math.abs(r) >= e), a = i?.[0] ?? 1, o = i?.[1] ?? "second", s = e.lang || e.i18n.locale || "en";
	try {
		return new Intl.RelativeTimeFormat(s, { numeric: "auto" }).format(Math.round(r / a), o);
	} catch {
		return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(r / a), o);
	}
}
// packages/components/dist/components/avatar/avatar-accessibility.js
function Or(e) {
	let t = e.getAttribute("role");
	return t !== null && t !== "img";
}
function kr(e) {
	let t = e.baseName;
	if (e.anonymous) return t;
	let n = [t];
	e.status && n.push(e.status);
	let r = e.badgeText;
	return r && n.push(`${r} notifications`), e.roleMark && n.push(e.roleMark), e.ring === "gradient" && n.push(e.seen ? "story seen" : "new story"), n.filter(Boolean).join(", ");
}
function Ar(e) {
	return e.selectable ? "button" : e.safeHref ? "link" : e.interactive ? "button" : "static";
}
function jr(e) {
	return e.motion === "reduce" ? !0 : e.motion === "full" ? !1 : e.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
}
function Mr(e) {
	return e.accessibleName;
}
function Nr(e) {
	return e.constructor.keymap.map(({ key: e, description: t }) => `${e}: ${t}`).join(" ");
}
function Pr(e) {
	let t = w(e), n = [t.display === "image" ? "Showing the image." : t.display === "initials" ? `Showing initials ${t.initials}.` : "No image or initials."];
	t.status && n.push(`Status: ${b[t.status].text}.`), t.selected && n.push("Selected.");
	let r = e.description?.trim();
	return r && n.push(r), n.join(" ");
}
function Fr(e, t) {
	let n = e.renderRoot?.querySelector("[part=base]");
	n && (n.matches("a[href], button") || n.hasAttribute("tabindex") && n.tabIndex >= 0) && n.focus(t);
}
function Ir(e) {
	return e.interaction === "static" && !e.decorative && !e.rowMode && !e.hostRoleExternal && e.tipText !== "";
}
// packages/components/dist/components/chip/chip-styles-layout.js
var Lr = e`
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
`, Rr = e`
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
  ${le("chip")}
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
`, zr = e`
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
`, Br = [
	i.styles,
	Lr,
	Rr,
	zr
], Vr = [
	"cap",
	"compact",
	"round",
	"window"
], Hr = [
	"none",
	"observe",
	"adapt"
], Ur = {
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
}, O = {
	enabled: !0,
	testId(e) {
		return this.enabled ? Ur[e] : void 0;
	}
}, Wr = [
	"Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.",
	"performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createChipFakeClock() for repeatable timing assertions.",
	"Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping."
], k = [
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
function Gr(e, t = k.length) {
	return de(k, e, t);
}
// packages/components/dist/components/chip/chip-reliability.js
var Kr = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
};
function qr(e = 0) {
	return he(e);
}
var Jr = 16, Yr = 50, Xr = /* @__PURE__ */ new Map();
function Zr(e) {
	let t = e ?? "", n = Xr.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		Xr.set(t, n);
	}
	return n;
}
function Qr(e, t, n, r) {
	let i = Zr(r);
	if (n === "cap") return `${i.format(t)}+`;
	if (n === "compact") {
		let t = [
			"",
			"k",
			"M",
			"B",
			"T"
		], n = Math.min(Math.floor(Math.log10(e) / 3), t.length - 1);
		return `≈${Math.floor(e / 1e3 ** n * 10) / 10}${t[n]}`;
	}
	if (n === "window") return `1–${i.format(t)} / ${i.format(e)}`;
	let a = Math.floor(Math.log10(e)) + 1, o = 10 ** Math.max(0, a - 2);
	return `≈${i.format(Math.round(e / o) * o)}`;
}
function $r(e, t = {}) {
	let n = Vr.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		hidden: 0,
		method: n
	};
	let a = Math.max(0, e - i);
	return {
		summarised: !0,
		text: Qr(e, i, n, t.locale),
		exact: r,
		hidden: a,
		method: n
	};
}
function ei(e, t) {
	let n = e.length, r = [], i = (n - 1) / Math.max(1, t - 1);
	for (let a = 0; a < t; a += 1) {
		let t = Math.min(n - 1, Math.round(a * i));
		r.push(e[t]);
	}
	let a = n - r.length;
	return {
		visible: r,
		total: n,
		hidden: a,
		offset: 0,
		summarised: !0,
		method: "sample",
		summaryText: `Sampled ${r.length} of ${n} items (${a} hidden)`
	};
}
function ti(e, t = {}) {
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
	if (r === "sample") return ei(e, i);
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
function ni(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || !Number.isInteger(e) || e < 0 : typeof e != "string" || !/^\s*\d+\s*$/.test(e);
}
var ri = class {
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
}, ii = pe(), ai = ii.observeSize, oi = ii.observeVisibility, si = ii.stats, A = new re(), ci = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, li = /^var\(--[\w-]+(?:\s*,\s*[^;{}<>"'\\()]+)?\)$/, ui = /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, di = /^(?:repeating-)?(?:linear|radial|conic)-gradient\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, fi = /url\s*\(|expression\s*\(|javascript:|@import|[;{}<>"'\\]/i;
function pi(e) {
	let t = 0;
	for (let n of e) if (n === "(") t += 1;
	else if (n === ")" && (--t, t < 0)) return !1;
	return t === 0;
}
function mi(e) {
	if (!ci.test(e)) return;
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
function hi(e) {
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
function gi(e) {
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
function _i(e) {
	let t = e.trim();
	return mi(t) ?? hi(t) ?? gi(t);
}
function vi([e, t, n]) {
	let r = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * r(e) + .7152 * r(t) + .0722 * r(n);
}
function yi(e, t) {
	let n = vi(e), r = vi(t), i = Math.max(n, r), a = Math.min(n, r);
	return Math.round((i + .05) / (a + .05) * 100) / 100;
}
function bi(e) {
	let t = [
		255,
		255,
		255
	], n = [
		0,
		0,
		0
	], r = 1e400, i = 1e400;
	for (let a of e) r = Math.min(r, yi(a, t)), i = Math.min(i, yi(a, n));
	return r >= i ? {
		foregroundTone: "light",
		ratio: r
	} : {
		foregroundTone: "dark",
		ratio: i
	};
}
function xi(e) {
	let t = e.indexOf("("), n = e.slice(t + 1, -1), r = [], i = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|(?:rgba?|hsla?)\([^)]*\)/gi, a;
	for (; (a = i.exec(n)) !== null;) {
		let e = _i(a[0]);
		e && r.push(e);
	}
	return r;
}
function Si(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!(!t || t.length > 400) && !fi.test(t) && pi(t)) {
		if (li.test(t)) return {
			value: t,
			kind: "token",
			lowContrast: !1
		};
		if (di.test(t)) {
			let e = t.indexOf("(");
			if (!t.slice(e + 1, -1).trim().includes(",")) return;
			let n = xi(t);
			if (n.length === 0) return {
				value: t,
				kind: "gradient",
				lowContrast: !1
			};
			let { foregroundTone: r, ratio: i } = bi(n);
			return {
				value: t,
				kind: "gradient",
				foregroundTone: r,
				contrastRatio: i,
				passesAA: i >= 4.5,
				lowContrast: i < 4.5
			};
		}
		if (ci.test(t) || ui.test(t)) {
			let e = _i(t);
			if (!e) return {
				value: t,
				kind: "solid",
				lowContrast: !1
			};
			let { foregroundTone: n, ratio: r } = bi([e]);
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
// packages/components/dist/components/chip/chip-host.js
function j(e) {
	return e;
}
// packages/components/dist/components/chip/chip-constants.js
var Ci = [
	"default",
	"filter",
	"choice",
	"input",
	"suggestion"
], wi = [
	"sm",
	"md",
	"lg"
], Ti = ["rounded", "pill"], Ei = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], Di = [
	"compact",
	"normal",
	"comfortable"
], Oi = [
	"selected",
	"disabled",
	"readonly",
	"invalid",
	"empty"
], ki = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
], Ai = ["http:", "https:"], ji = ["Backspace", "Delete"], Mi = {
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
}, Ni = Object.keys(Mi), Pi = [
	"off",
	"brief",
	"verbose"
], Fi = [
	"hidden",
	"visible",
	"assistive"
], Ii = [
	"auto",
	"reduce",
	"full"
], Li = {
	default: "Chip",
	filter: "Filter chip",
	choice: "Choice chip",
	input: "Input chip",
	suggestion: "Suggestion chip"
}, M = { fromAttribute: (e) => e !== "false" }, Ri = [
	"isolate",
	"plaintext",
	"none"
];
// packages/components/dist/components/chip/chip-url.js
function zi(e, t) {
	for (let n of [t.baseURI, "http://localhost/"]) try {
		return new URL(e, n);
	} catch {}
}
function Bi(e, t = document, n = ki) {
	if (typeof e != "string") return;
	let r = e.trim();
	if (!r) return;
	let i = zi(r, t);
	return i && n.includes(i.protocol) ? r : void 0;
}
// packages/components/dist/components/chip/chip-state.js
function Vi(e) {
	let t = e.shadowRoot?.querySelectorAll("[part=\"control\"], [part=\"remove\"]") ?? [];
	for (let e of t) if (e.localName === "button" && !e.disabled || e.localName === "a" && e.hasAttribute("href") && e.getAttribute("aria-disabled") !== "true") return e;
	return null;
}
function Hi(e) {
	let t = {
		selected: e.selected,
		disabled: P(e),
		readonly: e.isReadonly,
		invalid: F(e),
		empty: !e.label.trim() && !e.textContent?.trim()
	};
	return Oi.filter((e) => t[e]);
}
function Ui(e, t, n) {
	n === void 0 ? e.managedScope.delete(t) && e.removeAttribute(t) : (e.setAttribute(t, n), e.managedScope.add(t));
}
function Wi(e) {
	ge(e, e.internals, Hi(e), Oi);
}
function N(e) {
	return e.selectable || e.groupSelectable || e.variant === "filter" || e.variant === "choice";
}
function P(e) {
	return e.disabled || e.groupDisabled || (e.disableEmpty || e.groupDisableEmpty) && e.count === 0;
}
function F(e) {
	if (e.invalid || e.error) return !0;
	if (!e.pattern) return !1;
	try {
		return !new RegExp(e.pattern, "u").test(e.resolvedValue);
	} catch {
		return !1;
	}
}
function I(e) {
	return Bi(e.href, e.ownerDocument);
}
function Gi(e) {
	if (e.target === "_blank") return !0;
	let t = I(e);
	if (!t) return !1;
	let n = zi(t, e.ownerDocument);
	if (!n || !["http:", "https:"].includes(n.protocol)) return !1;
	let r = e.ownerDocument.defaultView?.location.origin;
	return n.origin !== r;
}
function Ki(e) {
	return e.renderRoot.querySelector("button[part=\"control\"]:not(:disabled), a[part=\"control\"][href]");
}
function qi(e) {
	return e.renderRoot?.querySelector("button[part=control]:not(:disabled), a[part=control][href], span[part=control][tabindex=\"0\"], [part=remove]:not(:disabled), [part=undo]") ?? null;
}
function L(e) {
	return e.clickable || N(e) || e.variant === "suggestion" || I(e) !== void 0;
}
// packages/components/dist/components/chip/chip-tooltip.js
function Ji(e) {
	return [...e.children].some((e) => e.slot === "tooltip");
}
function R(e) {
	return !!e.tooltip || e.hasSlottedTooltipContent || Ji(e);
}
function Yi(e) {
	return [...e.children].filter((e) => e.slot === "tooltip").map((e) => e.textContent?.trim() ?? "").filter(Boolean).join(" ") || e.tooltip?.trim() || "";
}
function Xi(e) {
	e.tooltipTimer !== void 0 && (q(e).clearTimeout(e.tooltipTimer), e.tooltipTimer = void 0);
}
function Zi(e, t) {
	e.tooltipOpen !== t && (e.tooltipOpen = t, t && e.updateComplete.then(() => {
		e.tooltipOpen && Qi(e);
	}), e.emit("chip-tooltip-toggle", {
		open: t,
		placement: e.tooltipPlacement
	}));
}
function Qi(e) {
	let t = e.shadowRoot?.querySelector("[part=\"tooltip\"]"), n = e.shadowRoot?.querySelector("[part=\"base\"]"), r = e.ownerDocument.defaultView;
	if (!t || !n || !r) return;
	let i = t.getBoundingClientRect(), a = n.getBoundingClientRect(), o = r.innerHeight - a.bottom, s = i.height > o && a.top > o, c = e.direction === "rtl" ? i.left < 0 : i.right > r.innerWidth;
	e.tooltipPlacement = s ? "top" : "bottom", s ? t.setAttribute("data-placement", "top") : t.removeAttribute("data-placement"), c ? t.setAttribute("data-align", "end") : t.removeAttribute("data-align");
}
function z(e) {
	Xi(e), R(e) && !e.tooltipDismissed && (e.hovered && e.showOnHover || e.focused && e.showOnFocus || e.touchTooltipOpen) ? e.tooltipOpen || (e.tooltipDelay > 0 && !e.touchTooltipOpen ? e.tooltipTimer = q(e).setTimeout(() => {
		e.tooltipTimer = void 0, Zi(e, !0);
	}, e.tooltipDelay) : Zi(e, !0)) : Zi(e, !1);
}
function $i(e) {
	e.hovered = !0, z(e);
}
function ea(e) {
	e.hovered = !1, !e.focused && !e.touchTooltipOpen && (e.tooltipDismissed = !1), z(e);
}
function ta(e, t) {
	t.pointerType === "touch" && R(e) && !P(e) && (e.tooltipDismissed = !1, e.touchTooltipOpen = !e.touchTooltipOpen, z(e));
}
function na(e, t) {
	t.composedPath().includes(e) || (e.touchTooltipOpen = !1, z(e));
}
function ra(e) {
	e.focused = !0, z(e);
}
function ia(e) {
	e.focused = !1, !e.hovered && !e.touchTooltipOpen && (e.tooltipDismissed = !1), z(e);
}
// packages/components/dist/components/chip/chip-keymap.js
var aa = [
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
function oa(e) {
	return e === " " ? "Space" : e;
}
// packages/components/dist/components/chip/chip-a11y.js
function B(e) {
	return pa(e, e.ariaLabelledbyIds) || e.ariaLabelText?.trim() || e.label.trim() || e.status || (e.textContent ?? "").trim();
}
function sa(e) {
	let t = [];
	e.variant !== "default" && t.push(`${Li[e.variant]}.`);
	for (let n of V(e)) n.action === "remove" && t.push(`${la(e, n)} ${n.description}.`);
	let n = pa(e, e.ariaDescribedbyIds);
	return n && t.push(n), t.join(" ");
}
function ca(e) {
	let t = B(e), n = Li[e.variant] ?? "Chip", r = t ? `${n} "${t}"` : n, i = [];
	if (N(e) && i.push(e.selected ? "selected" : "not selected"), e.status && i.push(`status ${e.status}`), e.count !== void 0 && i.push(`count ${e.count}`), I(e) !== void 0 && i.push(`link to ${I(e)}${Gi(e) ? ` (${e.externalLabel})` : ""}`), F(e) && i.push("invalid"), P(e) ? i.push("disabled") : e.isReadonly && i.push("read-only"), e.reason && (P(e) || e.isReadonly) && i.push(e.reason), R(e)) {
		let t = Yi(e);
		t && i.push(`details: ${t}`);
	}
	let a = i.length ? `: ${i.join(", ")}` : "", o = ua(e);
	return `${r}${a}.${o ? ` ${o}` : ""}`;
}
function V(e) {
	let t = !P(e) && !e.isReadonly;
	return aa.map((t) => t.action === "remove" ? {
		...t,
		keys: e.removeKeys
	} : t).filter((n) => {
		switch (n.action) {
			case "activate": return L(e) && t;
			case "remove": return e.canRemove && t && e.removeKeys.length > 0;
			default: return R(e);
		}
	});
}
function la(e, t) {
	return t.keys.map(oa).join(" or ");
}
function ua(e) {
	return V(e).map((t) => `${la(e, t)} ${t.description}.`).join(" ");
}
function da(e) {
	return V(e).map((t) => ({
		pointerAction: t.pointerAction,
		keys: t.keys.map(oa),
		label: `${la(e, t)} ${t.description}`
	}));
}
function fa(e) {
	let t = (t) => {
		let n = Number(e.getAttribute(t));
		return Number.isInteger(n) && n > 0 ? n : void 0;
	};
	return {
		name: B(e),
		value: e.resolvedValue,
		position: t("aria-posinset"),
		size: t("aria-setsize"),
		role: e.variant === "choice" ? "radio" : I(e) ? "link" : L(e) ? "button" : "text",
		selected: e.selected,
		disabled: P(e),
		readonly: e.isReadonly
	};
}
function pa(e, t) {
	if (!t) return "";
	let n = e.getRootNode();
	return typeof n.getElementById == "function" ? t.split(/\s+/).filter(Boolean).map((e) => n.getElementById?.(e)?.textContent?.trim() ?? "").filter(Boolean).join(" ") : "";
}
function ma(e) {
	if (!e.animated || s.instantTransitions || e.motion === "reduce") return !0;
	if (e.motion === "full") return !1;
	let t = e.ownerDocument.defaultView;
	return typeof t?.matchMedia == "function" && t.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function ha(e) {
	let { position: t, size: n } = fa(e);
	return t && n ? `${t} of ${n}` : "";
}
// packages/components/dist/components/chip/chip-announce.js
function H(e, t) {
	let n = t.trim().replace(/\.$/, "");
	n && e.announceLevel !== "off" && (e.announceQueue.push(n), e.announceTimer !== void 0 && q(e).clearTimeout(e.announceTimer), e.announceTimer = q(e).setTimeout(() => ga(e), 150));
}
function ga(e) {
	e.announceTimer !== void 0 && q(e).clearTimeout(e.announceTimer), e.announceTimer = void 0;
	let t = [...new Set(e.announceQueue)].join(". ");
	if (e.announceQueue = [], t) {
		if (e.isConnected) e.live ??= new l(e, { debounce: 0 }), e.live.announce(t);
		else {
			let n = new l({
				ownerDocument: e.ownerDocument,
				isConnected: !0,
				addController: () => void 0
			}, { debounce: 0 });
			n.announce(t), setTimeout(() => n.hostDisconnected(), 1e3);
		}
		e.emit("announce", { message: t });
	}
}
function U(e, t) {
	return e.announceLevel === "verbose" ? [
		t,
		ha(e),
		sa(e)
	].filter(Boolean).join(". ") : t;
}
// packages/components/dist/components/chip/chip-menu.js
function _a(e) {
	return e.shadowRoot?.querySelector("[part=\"menu-button\"]") ?? null;
}
function va(e) {
	return [...e.children].filter((e) => e instanceof HTMLElement && e.slot === "menu" && !e.hasAttribute("disabled") && e.getAttribute("aria-disabled") !== "true");
}
function W(e, t, n = !1) {
	e.menuOpen !== t && (e.menuOpen = t, e.emit("menu-toggle", { open: t }), t && (G(e, "menu-open"), e.updateComplete.then(() => {
		e.feature("menuPosition")?.positionMenu(e);
		let t = va(e);
		n !== !1 && (n === "last" ? t.at(-1) : t[0])?.focus();
	})));
}
function ya(e, t) {
	t.composedPath().includes(e) || W(e, !1);
}
function ba(e) {
	P(e) || e.isReadonly || W(e, !e.menuOpen, "first");
}
function xa(e, t) {
	P(e) || e.isReadonly || (t.key === "ArrowDown" || t.key === "ArrowUp") && (t.preventDefault(), W(e, !0, t.key === "ArrowUp" ? "last" : "first"));
}
function Sa(e, t) {
	let n = va(e), r = t.composedPath(), i = n.findIndex((e) => r.includes(e));
	if (!e.menuOpen || i < 0) return;
	if (t.key === "Escape" || t.key === "Tab") {
		t.key === "Escape" && t.preventDefault(), W(e, !1), t.key === "Escape" && _a(e)?.focus();
		return;
	}
	let a;
	if (t.key === "ArrowDown") a = (i + 1) % n.length;
	else if (t.key === "ArrowUp") a = (i <= 0 ? n.length : i) - 1;
	else if (t.key === "Home") a = 0;
	else if (t.key === "End") a = n.length - 1;
	else return;
	t.preventDefault(), n[a]?.focus();
}
function Ca(e, t) {
	return t.composedPath().some((e) => e instanceof HTMLElement && (e.getAttribute("part") === "menu" || e.getAttribute("part") === "menu-button"));
}
function wa(e, t) {
	let n = va(e).find((e) => t.composedPath().includes(e));
	if (!n) return;
	let r = n.dataset.action ?? n.getAttribute("value") ?? (n.textContent?.trim() || "");
	e.emit("menu-select", {
		action: r,
		value: e.resolvedValue,
		data: e.data
	}), G(e, "menu-select"), W(e, !1), _a(e)?.focus();
}
// packages/components/dist/components/chip/chip-interaction.js
function Ta(e, t) {
	if (Ca(e, t)) return;
	if (P(e)) {
		t.preventDefault(), t.stopImmediatePropagation();
		return;
	}
	if (e.isReadonly) {
		t.preventDefault();
		return;
	}
	if (!L(e)) return;
	let n = e.resolvedValue;
	if (!e.emit("click", {
		variant: e.variant,
		value: n,
		data: e.data
	}, { cancelable: !0 })) t.preventDefault();
	else {
		if (G(e, "click"), N(e)) {
			let t = !e.selected;
			if (!t && e.required && e.variant === "choice" || !e.emit("change", {
				selected: t,
				value: n,
				data: e.data
			}, { cancelable: !0 })) return;
			e.selected = t, G(e, t ? "select" : "deselect"), t && e.variant === "choice" && Oa(e), H(e, U(e, `${B(e)} ${t ? "selected" : "not selected"}`));
		}
		e.variant === "suggestion" && e.emit("suggest", {
			value: n,
			data: e.data
		});
	}
}
function G(e, t) {
	try {
		e.emit("interaction", {
			component: "war-chip",
			action: t,
			variant: e.variant
		});
	} catch {}
}
function Ea(e, t) {
	if (e.pendingRemoval) {
		(t.ctrlKey || t.metaKey) && t.key.toLowerCase() === "z" && (t.preventDefault(), Fa(e));
		return;
	}
	if (Ca(e, t) || t.defaultPrevented || t.isComposing || t.ctrlKey || t.metaKey || t.altKey) return;
	let n = V(e).find((e) => e.action !== "focus" && e.keys.includes(t.key));
	if (!n) return;
	let r = {
		key: t.key,
		action: n.action,
		variant: e.variant
	};
	if (n.action === "dismiss") {
		if (!e.tooltipOpen) return;
		e.tooltipDismissed = !0, e.touchTooltipOpen = !1, z(e), t.stopPropagation(), e.emit("key", r);
	} else if (n.action === "activate") {
		let n = t.target;
		!t.repeat && n?.getAttribute("part") === "control" && e.emit("key", r);
	} else {
		if (t.preventDefault(), t.repeat) return;
		e.emit("key", r), ja(e);
	}
}
function Da(e, t) {
	if (t.stopPropagation(), P(e) || e.isReadonly) return;
	let n = !e.pinned;
	e.emit("pin", {
		value: e.resolvedValue,
		label: e.label,
		data: e.data,
		pinned: n
	}, { cancelable: !0 }) && (e.pinned = n, G(e, n ? "pin" : "unpin"));
}
// packages/components/dist/components/chip/chip-removal.js
function K(e) {
	e.removeTimer !== void 0 && (q(e).clearTimeout(e.removeTimer), e.removeTimer = void 0);
}
function Oa(e) {
	let t = e.getRootNode(), n = (e.name ? t : e.parentElement)?.querySelectorAll("war-chip") ?? [];
	for (let t of n) t !== e && t instanceof $ && t.variant === "choice" && t.name === e.name && (t.selected = !1);
}
function ka(e, t) {
	t.stopPropagation(), ja(e);
}
function Aa(e) {
	let t = [...e.parentElement?.children ?? []].filter((e) => e instanceof $ && !e.hasAttribute("data-war-overflow") && qi(j(e)) !== null), n = t.indexOf(e);
	return t[n + 1] ?? t[n - 1];
}
function ja(e) {
	if (P(e) || e.isReadonly) return;
	let t = e.ownerDocument, n = t.activeElement === e, r = n ? Aa(e) : void 0, i = B(e);
	if (e.pendingRemoval || e.hasAttribute("data-removing") || !e.emit("remove", {
		value: e.resolvedValue,
		label: e.label,
		data: e.data
	}, { cancelable: !0 })) return;
	if (G(e, "remove"), H(e, U(e, `${i} removed`)), e.removable && e.variant !== "input") {
		e.undoWindow > 0 ? Na(e) : Pa(e);
		return;
	}
	if (!n || !r) return;
	let a = () => {
		let n = t.activeElement;
		e.isConnected || n && n !== t.body || r.focus();
	};
	queueMicrotask(a), setTimeout(a, 0);
}
function Ma(e) {
	return e.shadowRoot?.activeElement != null || e.ownerDocument.activeElement === e;
}
function Na(e) {
	let t = Ma(e);
	e.pendingRemoval = !0, t && e.updateComplete.then(() => e.focus()), K(e), e.removeTimer = q(e).setTimeout(() => Pa(e), e.undoWindow);
}
function Pa(e) {
	K(e), Ma(e) && Aa(e)?.focus(), e.setAttribute("data-removing", ""), e.removeTimer = q(e).setTimeout(() => {
		e.removeTimer = void 0, e.emit("removed", {
			value: e.resolvedValue,
			label: e.label
		}), e.remove();
	}, ma(e) ? 0 : 160);
}
function Fa(e) {
	e.pendingRemoval && (K(e), e.pendingRemoval = !1, e.emit("undo", {
		value: e.resolvedValue,
		label: e.label
	}), e.updateComplete.then(() => e.focus()));
}
// packages/components/dist/components/chip/chip-runtime.js
function q(e) {
	return e.clock ?? Kr;
}
function J() {
	return $.diagnosticsEnabled || $.development || o();
}
function Y(e, t) {
	J() && e.warnings.push(t);
}
function X(e, t) {
	return O.testId(t);
}
function Ia(e) {
	let t = Number(e.renderBudget);
	return Number.isFinite(t) && t > 0 ? t : 16;
}
function La(e) {
	let { renders: t, totalMs: n, lastMs: r, maxMs: i, overBudget: a, layoutReads: o } = e.stats;
	return {
		renders: t,
		lastMs: r,
		maxMs: i,
		averageMs: t === 0 ? 0 : n / t,
		budgetMs: Ia(e),
		overBudget: a,
		layoutReads: o
	};
}
function Ra(e, t) {
	return fe(e, $.properties, t, (t) => Y(e, t)), e.updateComplete;
}
function za(e) {
	let t = Ma(e);
	if (!t) try {
		t = e.matches(":focus-within");
	} catch {
		t = !1;
	}
	Xi(e), K(e), e.announceTimer !== void 0 && (q(e).clearTimeout(e.announceTimer), e.announceTimer = void 0), e.announceQueue = [], e.remove(), Va(e), e.log.clear(), e.warnings.clear(), t && e.focusReturn?.isConnected && e.focusReturn.focus();
}
function Ba(e) {
	Va(e), e.isConnected && (e.lazyParts && !e.partsReady && (e.stopVisible = oi(e, (t) => {
		t && (e.partsObserved = !0, e.partsReady = !0, e.stopVisible?.(), e.stopVisible = void 0);
	}), e.partsReady && (e.stopVisible?.(), e.stopVisible = void 0)), (e.resizeMode === "observe" || e.resizeMode === "adapt") && (e.stopSize = ai(e, (t) => {
		t.width === 0 && t.height === 0 || e.lastSize && e.lastSize.width === t.width && e.lastSize.height === t.height || (e.lastSize = t, e.compact = e.resizeMode === "adapt" && e.minSize > 0 && t.width < e.minSize);
	})));
}
function Va(e) {
	e.stopVisible?.(), e.stopVisible = void 0, e.stopSize?.(), e.stopSize = void 0;
}
function Ha(e, t) {
	if (!e.paused) return e.heldChanges.clear(), !0;
	for (let n of t.keys()) e.heldChanges.set(n, !0);
	return !1;
}
// packages/components/dist/components/chip/chip-faults.js
function Z(e, t, n) {
	e.pendingFault = {
		source: t,
		error: n
	}, queueMicrotask(() => Ua(e));
}
function Ua(e) {
	let t = e.pendingFault;
	if (!t) return;
	e.pendingFault = void 0, e.faultCount += 1;
	let n = t.error instanceof Error ? t.error.message : String(t.error), r = e.errorInfo?.source === t.source && e.errorInfo.message === n;
	e.errorInfo = {
		source: t.source,
		message: n,
		count: e.faultCount
	}, Y(e, `${t.source} fault: ${n}`), H(e, U(e, `Error in ${B(e) || "chip"}: ${n}`)), r || e.emit("chip-error", {
		source: t.source,
		message: n,
		error: t.error,
		recoverable: !0
	});
}
function Wa(e) {
	let t = e.errorInfo !== void 0;
	return e.errorInfo = void 0, e.pendingFault = void 0, e.faultCount = 0, e.requestUpdate(), t;
}
function Ga(e) {
	return e.errorInfo ? "error" : e.loading ? "loading" : F(e) || e.invalidCount ? "invalid" : e.partial ? "partial" : !e.label.trim() && !e.status && !e.textContent?.trim() ? "empty" : "ready";
}
// packages/components/dist/components/chip/chip-i18n.js
var Ka = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr"
], qa = ["metric", "imperial"];
function Ja(e) {
	return be(e);
}
function Ya(e, t) {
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
var Xa = {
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
function Za(e, t, n) {
	let r = t.trim().toLowerCase();
	if (n !== "imperial" || !(r in Xa)) return {
		converted: e,
		targetUnit: r
	};
	if (r === "celsius") return {
		converted: e * 9 / 5 + 32,
		targetUnit: "fahrenheit"
	};
	let i = Xa[r];
	return {
		converted: Math.round(e * i.factor * 10) / 10,
		targetUnit: i.unit
	};
}
function Qa(e, t) {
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
		let { converted: t, targetUnit: r } = Za(e, i, a);
		try {
			return new Intl.NumberFormat(n, {
				...s,
				style: "unit",
				unit: r,
				unitDisplay: "short"
			}).format(t);
		} catch {}
	}
	try {
		return new Intl.NumberFormat(n, s).format(e);
	} catch {
		return String(e);
	}
}
function $a(e, t, n = "en", r) {
	return ye(e, t, n, r);
}
function eo(e, t, n = "en") {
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
// packages/components/dist/components/chip/chip-locale.js
function to(e, t) {
	if (typeof t == "string" && t.trim()) try {
		return Intl.getCanonicalLocales(t.trim())[0];
	} catch {
		return;
	}
}
function no(e) {
	return to(e, e.fixedLocale) ?? to(e, e.locale);
}
function ro(e) {
	let t = e.getAttribute("dir")?.trim().toLowerCase();
	if (t === "ltr" || t === "rtl") return t;
	if (t === "auto") {
		let t = f(e.label || e.textContent || "");
		if (t) return t;
	}
	let n = no(e);
	return n ? d(n) : e.direction;
}
function io(e) {
	return Ya(e.date, {
		locale: e.effectiveLocale,
		dateFormat: e.dateFormat,
		calendar: e.calendar,
		timeZone: e.timeZone
	});
}
function Q(e, t, n) {
	let r = Object.hasOwn(e.catalog, t) ? e.catalog[t] : void 0, i = r === void 0 ? A.format(t, e.effectiveLocale, n) : te(r, e.effectiveLocale, n);
	return e.pseudoLocale ? Ja(i) : i;
}
function ao(e, t) {
	if (e.currency || e.unit) return Qa(t, {
		locale: e.effectiveLocale,
		currency: e.currency,
		unit: e.unit,
		unitSystem: e.unitSystem,
		numberingSystem: e.numberingSystem
	});
	let n = e.effectiveLocale;
	if (e.numberingSystem) try {
		n = new Intl.Locale(n, { numberingSystem: e.numberingSystem }).toString();
	} catch {}
	try {
		return u(t, n, e.numberFormat ?? {});
	} catch {
		return u(t, n);
	}
}
function oo(e) {
	let t = e.effectiveLocale, n = ro(e);
	t !== e.loadedFor && (e.loadedFor = t, A.load(t).then(() => {
		e.isConnected && e.loadedFor === t && e.requestUpdate();
	}, () => {}));
	let r = `${t}|${n}`, i = e.announced;
	e.announced = r, i !== void 0 && i !== r && e.emit("localechange", {
		locale: t,
		direction: n
	});
}
// packages/components/dist/components/chip/chip-render-control.js
function so(e, n, i, a, o) {
	let s = Gi(e);
	return t`<a
    part="control"
    data-testid=${g(X(e, "control"))}
    aria-label=${g(i)}
    aria-describedby=${g(a)}
    aria-busy=${g(e.loading ? "true" : void 0)}
    href=${g(P(e) ? void 0 : o)}
    target=${g(e.target)}
    rel=${g(e.rel ?? (e.target === "_blank" ? "noopener noreferrer" : void 0))}
    role=${g(P(e) ? "link" : void 0)}
    tabindex=${g(P(e) || !e.rovingTabStop ? -1 : void 0)}
    aria-disabled=${g(P(e) ? "true" : void 0)}
    data-external=${g(s ? "" : void 0)}
    >${n}${s ? t`<span class="sr-only">
            (${e.externalLabel ?? Q(e, "externalLink")})</span
          >` : r}</a
  >`;
}
function co(e, n, r, i) {
	let a = F(e), o = e.variant === "choice";
	return t`<button
    part="control"
    data-testid=${g(X(e, "control"))}
    type="button"
    role=${g(o ? "radio" : void 0)}
    aria-label=${g(r)}
    aria-describedby=${g(i)}
    aria-busy=${g(e.loading ? "true" : void 0)}
    tabindex=${g(e.rovingTabStop ? void 0 : -1)}
    ?disabled=${P(e)}
    aria-pressed=${g(N(e) && !o ? String(e.selected) : void 0)}
    aria-checked=${g(o ? String(e.selected) : void 0)}
    aria-invalid=${g(a ? "true" : void 0)}
  >
    ${n}
  </button>`;
}
function lo(e, n, r, i) {
	let a = F(e), o = R(e), s = !!(r || i);
	return t`<span
    part="control"
    data-testid=${g(X(e, "control"))}
    role=${g(s ? "group" : void 0)}
    tabindex=${g(o && !P(e) ? 0 : void 0)}
    aria-label=${g(r)}
    aria-describedby=${g(i)}
    aria-busy=${g(e.loading ? "true" : void 0)}
    aria-invalid=${g(a ? "true" : void 0)}
    >${n}</span
  >`;
}
function uo(e, t, n, r) {
	let i = I(e);
	return i === void 0 ? L(e) ? co(e, t, n, r) : lo(e, t, n, r) : so(e, t, n, r, i);
}
// packages/components/dist/components/chip/chip-lifecycle.js
function fo(e, t) {
	t.has("menuOpen") && (e.ownerDocument.removeEventListener("click", e.handleOutsideClick), e.menuOpen && e.ownerDocument.addEventListener("click", e.handleOutsideClick)), t.has("tooltipOpen") && (e.ownerDocument.removeEventListener("pointerdown", e.handleOutsideTooltip), e.tooltipOpen && e.touchTooltipOpen && e.ownerDocument.addEventListener("pointerdown", e.handleOutsideTooltip));
}
function po(e, t) {
	(t.has("label") || t.has("clickable") || t.has("variant") || t.has("ariaLabelText") || t.has("ariaLabelledbyIds")) && (L(e) || e.variant === "input") && !B(e) && a("war-chip", "an interactive chip requires a label or text content as its accessible name.", $.development || o());
}
function mo(e, t) {
	e.toggleAttribute("data-invalid", F(e));
	let n = F(e);
	e.wasInvalid !== void 0 && n && !e.wasInvalid && H(e, U(e, `${B(e)} is invalid`)), e.wasInvalid = n, fo(e, t), t.has("menu") && e.menu && !e.hasMenuContent && !ho(e) && a("war-chip", "the menu attribute needs content in the menu slot; no actions button is shown.", $.development || o()), Wi(e), oo(e), e.setAttribute("data-health", Ga(e)), e.toggleAttribute("data-compact", e.compact), e.toggleAttribute("data-no-animate", !e.animated), (t.has("lazyParts") || t.has("resizeMode") || t.has("minSize") || t.has("partsReady")) && Ba(e), po(e, t);
}
function ho(e) {
	return [...e.children].some((e) => e.slot === "menu");
}
// packages/components/dist/components/chip/chip-render-actions.js
function go(e) {
	return e.errorInfo ? t`<span class="sr-only" role="alert">${e.errorInfo.message}</span
        ><button
          part="retry"
          data-testid=${g(X(e, "retry"))}
          type="button"
          aria-label="Retry"
          @click=${(t) => {
		t.stopPropagation(), Wa(e);
	}}
        >
          Retry
        </button>` : r;
}
function _o(e) {
	return e.canRemove && !e.isReadonly ? t`<button
        part="remove"
        data-testid=${g(X(e, "remove"))}
        type="button"
        ?disabled=${P(e)}
        tabindex=${g(e.rovingTabStop ? void 0 : -1)}
        aria-label=${`${e.removeLabel ?? Q(e, "remove")} ${e.label}`.trim()}
        @click=${e.handleRemove}
      >
        <span aria-hidden="true">✕</span>
      </button>` : r;
}
function vo(e) {
	return e.pinnable && !e.isReadonly ? t`<button
        part="pin"
        data-testid=${g(X(e, "pin"))}
        type="button"
        ?disabled=${P(e)}
        tabindex=${g(e.rovingTabStop ? void 0 : -1)}
        aria-pressed=${String(e.pinned)}
        aria-label=${`${e.pinned ? e.unpinLabel : e.pinLabel} ${e.label}`.trim()}
        @click=${e.handlePin}
      >
        <span aria-hidden="true">${e.pinned ? "★" : "☆"}</span>
      </button>` : r;
}
function yo(e) {
	return e.menu && e.hasMenuContent && !e.isReadonly ? t`<button
        part="menu-button"
        data-testid=${g(X(e, "menuButton"))}
        type="button"
        ?disabled=${P(e)}
        tabindex=${g(e.rovingTabStop ? void 0 : -1)}
        aria-haspopup="menu"
        aria-expanded=${e.menuOpen ? "true" : "false"}
        aria-label=${`${e.menuLabel} ${e.label}`.trim()}
        @click=${e.handleMenuButtonClick}
        @keydown=${e.handleMenuButtonKeydown}
      >
        <span aria-hidden="true">⋯</span>
      </button>` : r;
}
function bo(e) {
	return t`
    ${go(e)} ${_o(e)}
    ${vo(e)} ${yo(e)}
  `;
}
function xo(e, n) {
	return n ? t`<div
        part="menu"
        data-testid=${g(X(e, "menu"))}
        role="menu"
        aria-label=${`${e.menuLabel} ${e.label}`.trim()}
        ?hidden=${!(e.menu && e.menuOpen)}
      >
        <slot
          name="menu"
          @slotchange=${() => {
		e.hasMenuContent = ho(e);
	}}
        ></slot>
      </div>` : r;
}
function So(e, n, i) {
	let a = R(e);
	return n ? a ? t`<span
          part="tooltip"
          data-testid=${g(X(e, "tooltip"))}
          id=${i}
          role="tooltip"
          ?hidden=${!e.tooltipOpen}
          ><slot
            name="tooltip"
            @slotchange=${() => {
		e.hasSlottedTooltipContent = Ji(e), z(e);
	}}
            >${e.tooltip ?? ""}</slot
          ></span
        >` : t`<span hidden
          ><slot
            name="tooltip"
            @slotchange=${() => {
		e.hasSlottedTooltipContent = Ji(e);
	}}
          ></slot
        ></span>` : r;
}
function Co(e, n) {
	let r = !e.lazyParts || e.partsReady;
	return t`
    ${xo(e, r)}
    ${So(e, r, n)}
  `;
}
// packages/components/dist/components/chip/chip-render-leading.js
function wo(e) {
	let n = [...e.label.trim()][0]?.toUpperCase() ?? "", i = e.partsReady || !e.lazyParts ? Bi(e.avatar, e.ownerDocument, Ai) : void 0;
	return t`
    <span part="avatar"
      ><slot name="avatar"
        >${i && !e.avatarFailed ? t`<img
                src=${i}
                alt=""
                @error=${() => {
		e.avatarFailed = !0;
	}}
              />` : e.avatar === void 0 ? r : t`<span aria-hidden="true">${n}</span>`}</slot
      ></span
    >
  `;
}
function To(e) {
	let n = e.status ? Mi[e.status] : void 0;
	return t`
    ${e.variant === "filter" ? t`<span
            part="check"
            aria-hidden="true"
            ?data-hidden=${!e.selected}
            >✓</span
          >` : r}
    ${n ? t`<span part="status" aria-hidden="true">${n.glyph}</span>` : r}
    ${e.loading ? t`<span
            part="loading"
            data-testid=${g(X(e, "loading"))}
            role="status"
            aria-live="polite"
            aria-label="Loading"
            >…</span
          >` : r}
    <span part="icon"><slot name="icon"></slot></span>
    ${wo(e)}
  `;
}
function Eo(e) {
	let n = e.label || e.resolvedValue;
	return t`<span
    part="base"
    role="status"
    aria-live="polite"
    data-pending
    @keydown=${e.handleKeydown}
  >
    <span part="undo-text">${n} ${e.removedLabel}</span>
    <button
      part="undo"
      type="button"
      aria-label=${`${e.undoLabel} ${n}`.trim()}
      @click=${() => Fa(e)}
    >
      ${e.undoLabel}
    </button>
  </span>`;
}
// packages/components/dist/components/chip/chip-features.js
function Do(e, t, n) {
	e.features.set(t, {
		loader: n,
		state: "idle",
		loads: 0
	}), jo(e), e.lazy || Oo(e, t);
}
async function Oo(e, t) {
	let n = e.features.get(t);
	return n ? n.state === "ready" || (n.promise ||= (n.state = "loading", n.loads += 1, jo(e), Promise.resolve().then(() => n.loader()).then((e) => {
		n.result = e, n.state = "ready";
	}).catch((r) => {
		n.state = "failed", n.promise = void 0, Z(e, `feature:${t}`, r);
	}).finally(() => jo(e))), await n.promise, n.state === "ready") : !1;
}
function ko(e) {
	return [...e.features].map(([e, t]) => ({
		name: e,
		state: t.state,
		loads: t.loads
	}));
}
function Ao(e) {
	return Object.values(e.featureStates).includes("loading");
}
function jo(e) {
	e.featureStates = Object.fromEntries([...e.features].map(([e, t]) => [e, t.state]));
}
// packages/components/dist/components/chip/chip-render-contents.js
function Mo(e) {
	let t = e.label;
	if (e.labelFormatter && e.label) try {
		t = String(e.labelFormatter(e.label)), e.lastGoodLabel = t;
	} catch (n) {
		Z(e, "labelFormatter", n), t = e.lastGoodLabel ?? e.label;
	}
	else e.label && (e.lastGoodLabel = e.label);
	return t;
}
function No(e, t) {
	let n, r = !1, i;
	if (t !== void 0) {
		if (e.formatter) try {
			n = String(e.formatter(t)), e.lastGoodCountText = n;
		} catch (r) {
			Z(e, "formatter", r), n = e.lastGoodCountText ?? ao(e, t);
		}
		else if (e.maxPoints > 0 && t > e.maxPoints) {
			let a = $r(t, {
				maxPoints: e.maxPoints,
				sampling: e.windowing ? "window" : e.sampling,
				locale: e.effectiveLocale
			});
			n = a.text, r = a.summarised, i = a.exact;
		} else n = t > e.countMax ? `${ao(e, e.countMax)}+` : ao(e, t);
	}
	return {
		shown: n,
		summarised: r,
		exact: i
	};
}
function Po(e, n) {
	return t`
    ${n ? t`<span
            part="state-message"
            data-testid=${g(X(e, "stateMessage"))}
            role="status"
            aria-live="polite"
            >${n}</span
          >` : r}
    ${Ao(e) ? t`<span
            part="feature-placeholder"
            data-testid=${g(X(e, "featurePlaceholder"))}
            role="status"
            aria-live="polite"
            >Loading…</span
          >` : r}
    ${e.reason && (P(e) || e.isReadonly) ? t`<span class="sr-only"> (${e.reason})</span>` : r}
    ${e.error ? t`<span class="sr-only"> (${e.error})</span>` : r}
  `;
}
function Fo(e, n, i) {
	return t`
    ${i.shown !== void 0 && n !== void 0 ? t`<span
              part="count"
              data-testid=${g(X(e, "count"))}
              ?data-summarised=${i.summarised}
              title=${Q(e, "items", { count: n })}
              >${i.shown}</span
            >${i.summarised && i.exact ? t`<span class="sr-only"> (${i.exact} total)</span>` : r}` : r}
  `;
}
function Io(e, t) {
	return t === "invalid" && e.invalidContent ? e.invalidContent : t === "empty" && e.emptyContent ? e.emptyContent : t === "loading" ? "Loading…" : "";
}
function Lo(e, t) {
	let n = e.abbreviate && e.abbreviate > 0 ? eo(t, e.abbreviate, e.effectiveLocale) : t;
	return e.pseudoLocale ? Ja(n) : n;
}
function Ro(e, t, n) {
	return t === "invalid" && e.invalidContent && n ? e.invalidContent : t === "partial" ? e.partialContent ?? "Partial data" : void 0;
}
function zo(e, n, i, a, o) {
	let s = io(e);
	return t`
    <span part="content">
      <span
        part="label"
        data-testid=${g(X(e, "label"))}
        title=${g(e.tooltip ? void 0 : n || void 0)}
        dir=${g(e.bidi === "none" ? void 0 : "auto")}
        data-bidi=${e.bidi}
        >${a && e.label ? t`<span class="sr-only">${i}: </span>` : r}<slot name="label">${o}</slot><slot></slot
      ></span>
      ${e.compact ? r : t`<span part="secondary"
              ><slot name="secondary">${s ?? ""}</slot></span
            >`}
    </span>
  `;
}
function Bo(e) {
	let n = e.status, i = n ? Q(e, `status${n[0]?.toUpperCase()}${n.slice(1)}`) : void 0, a = Mo(e), o = Ga(e), s = Io(e, o), c = a || i || s, l = n !== void 0 && ![n, i?.toLowerCase()].includes(e.label.toLowerCase()), u = e.count, d = Lo(e, c), f = No(e, u), p = Ro(e, o, !!(a || i));
	return t`
    ${To(e)}
    ${zo(e, c, i, l, d)}
    ${e.compact ? r : t`<span part="trailing"><slot name="trailing"></slot></span>`}
    ${Po(e, p)}
    ${Fo(e, u, f)}
  `;
}
// packages/components/dist/components/chip/chip-render.js
function Vo(e, n, i, a) {
	let o = e.textAlternative !== "hidden";
	return t`
    ${n ? t`<span class="sr-only" id=${i}>${n}</span>` : r}
    ${o ? t`<span
            part="text-alternative"
            id=${a}
            class=${e.textAlternative === "assistive" ? "sr-only" : ""}
            >${ca(e)}</span
          >` : r}
  `;
}
function Ho(e) {
	return pa(e, e.ariaLabelledbyIds) || e.ariaLabelText?.trim() || void 0;
}
function Uo(e) {
	if (e.pendingRemoval) return Eo(e);
	let n = Bo(e), r = Ho(e), i = `war-chip-${e.uid}-description`, a = `war-chip-${e.uid}-tooltip`, o = `war-chip-${e.uid}-text`, s = sa(e), c = e.textAlternative !== "hidden", l = R(e), u = uo(e, n, r, [
		c ? o : "",
		s ? i : "",
		l ? a : ""
	].filter(Boolean).join(" ") || void 0), d = e.resolvedColor, f = d ? `--war-chip-custom-fill: ${d.value}` : void 0;
	return t`<span
      part="base"
      data-testid=${g(X(e, "base"))}
      style=${g(f)}
      ?data-custom-color=${!!d}
      data-custom-tone=${g(d?.foregroundTone)}
      ?data-low-contrast=${!!d?.lowContrast}
      @mouseenter=${e.handlePointerEnter}
      @mouseleave=${e.handlePointerLeave}
      @pointerdown=${e.handlePointerDown}
      @focusin=${e.handleFocusIn}
      @focusout=${e.handleFocusOut}
      dir=${ro(e)}
      lang=${g(no(e))}
      title=${g(e.reason && (P(e) || e.isReadonly) ? e.reason : e.error || void 0)}
      ?data-disabled=${P(e)}
      ?data-readonly=${e.isReadonly}
      @click=${e.handleClick}
      @keydown=${e.handleKeydown}
    >
      ${u} ${bo(e)} ${Co(e, a)}
    </span>
    ${Vo(e, s, i, o)}`;
}
// packages/components/dist/components/chip/chip-connection.js
function Wo(e) {
	e.disposables.add(() => Va(e)), e.disposables.add(() => {
		e.announceTimer !== void 0 && ga(e);
	}), e.addEventListener("click", e.handleMenuClick), e.addEventListener("keydown", e.handleMenuKeydown), e.hasSlottedTooltipContent = Ji(e), e.disposables.add(() => {
		e.removeEventListener("click", e.handleMenuClick), e.removeEventListener("keydown", e.handleMenuKeydown);
	}), Ba(e);
}
function Go(e) {
	e.ownerDocument.removeEventListener("click", e.handleOutsideClick), e.ownerDocument.removeEventListener("pointerdown", e.handleOutsideTooltip), Xi(e), K(e), Va(e), e.menuOpen = !1, e.tooltipOpen = !1, e.touchTooltipOpen = !1;
}
// packages/components/dist/components/chip/chip-report.js
function Ko(e) {
	return e.count !== void 0 && e.maxPoints > 0 && e.count > e.maxPoints;
}
function qo(e) {
	return {
		health: Ga(e),
		label: e.label,
		value: e.resolvedValue,
		variant: e.variant,
		size: e.size,
		status: e.status,
		count: e.count,
		selected: e.selected,
		disabled: P(e),
		readonly: e.isReadonly,
		invalid: F(e) || e.invalidCount,
		loading: e.loading,
		partial: e.partial,
		paused: e.paused,
		pinned: e.pinned,
		menuOpen: e.menuOpen,
		tooltipOpen: e.tooltipOpen,
		summarised: Ko(e),
		compact: e.compact,
		partsReady: e.partsReady,
		connected: e.isConnected,
		locale: e.effectiveLocale,
		direction: ro(e),
		error: e.errorInfo,
		features: ko(e),
		perf: La(e)
	};
}
function Jo(e, t = {}) {
	let n = {
		perf: La(e),
		events: e.log.entries,
		warnings: J() ? e.warnings.entries : [],
		state: qo(e),
		localOnly: !0,
		enabled: J()
	};
	return t.emit && J() && e.emit("chip-diagnostics", n), n;
}
function Yo(e) {
	return {
		label: e.label,
		selected: e.selected,
		count: e.count,
		status: e.status,
		invalid: F(e),
		disabled: P(e),
		readonly: e.isReadonly
	};
}
function Xo(e, t = {}) {
	let n = Yo(e), r = e.baseline ?? n, i = [];
	if (r.label !== n.label && i.push(`label changed from "${String(r.label)}" to "${String(n.label)}"`), r.selected !== n.selected && i.push(n.selected ? "now selected" : "no longer selected"), r.count !== n.count) {
		if (typeof r.count == "number" && typeof n.count == "number") {
			let e = n.count - r.count;
			i.push(`count ${e > 0 ? "rose" : "fell"} by ${Math.abs(e)}, from ${r.count} to ${n.count}`);
		} else i.push(n.count === void 0 ? "count removed" : `count is now ${n.count}`);
	}
	r.status !== n.status && i.push(`status changed to ${String(n.status ?? "none")}`), r.invalid !== n.invalid && i.push(n.invalid ? "now invalid" : "no longer invalid"), r.disabled !== n.disabled && i.push(n.disabled ? "now disabled" : "enabled again"), r.readonly !== n.readonly && i.push(n.readonly ? "now read-only" : "editable again");
	let a = i.slice(0, 3), o = i.length - a.length, s = i.length ? `${B(e) || "Chip"}: ${a.join("; ")}${o > 0 ? `; and ${o} more` : ""}.` : "No changes.";
	return e.baseline = n, e.changeSummary = s, t.announce !== !1 && H(e, s), s;
}
// packages/components/dist/components/chip/chip-property-sync.js
function Zo(e, t) {
	t.has("variant") && (e.variant = v(e.variant, Ci, "default")), t.has("size") && (e.size = v(e.size, wi, "md")), t.has("shape") && (e.shape = v(e.shape, Ti, "rounded")), t.has("theme") && (e.theme !== void 0 && (e.theme = v(e.theme, Ei, void 0)), Ui(e, "data-war-theme", e.theme === "auto" ? void 0 : e.theme)), t.has("density") && (e.density !== void 0 && (e.density = v(e.density, Di, void 0)), Ui(e, "data-war-density", e.density)), t.has("tone") && e.tone !== void 0 && (e.tone = v(e.tone, ce, void 0));
}
function Qo(e, t) {
	if (t.has("color")) {
		if (e.color === void 0 || e.color === "") e.resolvedColor = void 0, e.color === "" && (e.color = void 0);
		else {
			let t = String(e.color), n = Si(t);
			n ? (e.resolvedColor = n, e.color = n.value, n.lowContrast && n.contrastRatio !== void 0 && (e.emit("chip-color-contrast", {
				color: n.value,
				contrastRatio: n.contrastRatio,
				passesAA: !1
			}), a("war-chip", `custom color "${n.value}" has low contrast (${n.contrastRatio}:1).`, $.development || o()))) : (e.resolvedColor = void 0, e.color = void 0, e.emit("chip-color-invalid", { color: t }));
		}
	}
}
function $o(e, t) {
	if (t.has("tooltipDelay")) {
		let t = Number(e.tooltipDelay);
		e.tooltipDelay = Number.isFinite(t) ? Math.min(5e3, Math.max(0, Math.round(t))) : 0;
	}
	if (t.has("appearance") && e.appearance !== void 0 && (e.appearance = v(e.appearance, ue, void 0)), t.has("status") && e.status !== void 0) {
		let t = v(e.status, Ni, void 0);
		t === void 0 && Y(e, `invalid status "${String(e.status)}" ignored.`), e.status = t;
	}
	t.has("bidi") && (e.bidi = v(e.bidi, Ri, "isolate")), t.has("writingMode") && (e.writingMode = v(e.writingMode, Ka, "horizontal-tb")), t.has("unitSystem") && e.unitSystem !== void 0 && (e.unitSystem = v(e.unitSystem, qa, void 0));
}
function es(e, t) {
	if (t.has("sampling")) {
		let t = v(e.sampling, Vr, "cap");
		t !== e.sampling && Y(e, `invalid sampling "${String(e.sampling)}" fell back to "cap".`), e.sampling = t;
	}
	if (t.has("resizeMode")) {
		let t = v(e.resizeMode, Hr, "none");
		t !== e.resizeMode && Y(e, `invalid resizeMode "${String(e.resizeMode)}" fell back to "none".`), e.resizeMode = t, t !== "adapt" && (e.compact = !1);
	}
	if (t.has("maxPoints")) {
		let t = Number(e.maxPoints);
		e.maxPoints = Number.isFinite(t) && t > 0 ? Math.trunc(t) : 0;
	}
	if (t.has("minSize")) {
		let t = Number(e.minSize);
		e.minSize = Number.isFinite(t) && t > 0 ? t : 0;
	}
	t.has("lazyParts") && (e.lazyParts ? e.partsObserved || (e.partsReady = !1) : e.partsReady = !0);
}
function ts(e, t) {
	if (t.has("messages")) {
		let t = {}, n = e.messages;
		if (typeof n == "object" && n) for (let [e, r] of Object.entries(n)) ne(r).length === 0 && (t[e] = r);
		e.catalog = t;
	}
	if (t.has("count")) {
		if (e.count === void 0 || e.count === null || e.count === "") e.invalidCount = !1, e.count = void 0;
		else {
			let t = e.count, n = typeof t == "string" ? ie(t.trim()) : t, r = typeof n == "number" ? n : typeof n == "string" && n !== "" ? Number(n) : NaN;
			ni(n) || !Number.isFinite(r) || !Number.isInteger(r) || r < 0 ? (e.invalidCount = !0, e.count = void 0, Y(e, `invalid count "${String(t)}" ignored.`)) : (e.invalidCount = !1, e.count = r);
		}
	}
	if (t.has("countMax")) {
		let t = Number(e.countMax);
		e.countMax = Number.isFinite(t) && t >= 0 ? Math.floor(t) : 99;
	}
}
function ns(e, t) {
	if (t.has("avatar") && (e.avatarFailed = !1), t.has("removeKeys") && (e.removeKeys = Array.isArray(e.removeKeys) ? e.removeKeys.filter((e) => typeof e == "string" && e) : [...ji]), t.has("undoWindow")) {
		let t = Number(e.undoWindow);
		e.undoWindow = Number.isFinite(t) && t > 0 ? Math.floor(t) : 0;
	}
	if (t.has("announceLevel") && (e.announceLevel = v(e.announceLevel, Pi, "off")), t.has("textAlternative") && (e.textAlternative = v(e.textAlternative, Fi, "hidden")), t.has("motion") && (e.motion = v(e.motion, Ii, "auto")), (t.has("tooltip") || t.has("showOnFocus") || t.has("showOnHover")) && z(e), e.hasUpdated || (e.hasMenuContent = ho(e)), t.has("value")) {
		let t = e.value;
		typeof t == "number" || typeof t == "bigint" ? e.value = Number.isFinite(Number(t)) ? String(t) : "" : typeof t == "object" && t ? (e.data ??= t, e.value = "") : typeof t != "string" && (e.value = "");
	}
	t.has("menu") && !e.menu && W(e, !1);
}
function rs(e, t) {
	Zo(e, t), Qo(e, t), $o(e, t), es(e, t), ts(e, t), ns(e, t);
}
// packages/components/dist/components/chip/chip-ids.js
var is = 0;
function as() {
	return ++is;
}
// packages/components/dist/components/chip/chip-properties-runtime.js
var os = class extends i {
	static properties = {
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
			converter: M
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
			converter: M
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
	constructor() {
		super(), this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.windowing = !1, this.animated = !0, this.paused = !1, this.lazyParts = !1, this.lazy = !0, this.loading = !1, this.partial = !1, this.resizeMode = "none", this.minSize = 0, this.compact = !1, this.partsReady = !0, this.featureStates = {};
	}
}, ss = class extends os {
	static properties = {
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
			converter: M
		},
		showOnHover: {
			attribute: "show-on-hover",
			converter: M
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
		hasMenuContent: { state: !0 }
	};
	constructor() {
		super(), this.announceLevel = "off", this.textAlternative = "hidden", this.tooltipDelay = 0, this.showOnFocus = !0, this.showOnHover = !0, this.motion = "auto", this.touchTargets = !1, this.tooltipOpen = !1, this.hasSlottedTooltipContent = !1, this.changeSummary = "", this.groupDisabled = !1, this.groupReadonly = !1, this.groupSelectable = !1, this.avatarFailed = !1, this.groupDisableEmpty = !1, this.rovingTabStop = !0, this.menuOpen = !1, this.hasMenuContent = !1;
	}
}, cs = class extends ss {
	static properties = {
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
		menuLabel: { attribute: "menu-label" }
	};
	constructor() {
		super(), this.selectable = !1, this.selected = !1, this.required = !1, this.name = "", this.value = "", this.invalid = !1, this.removable = !1, this.removeKeys = [...ji], this.undoWindow = 0, this.undoLabel = "Undo", this.removedLabel = "removed", this.pendingRemoval = !1, this.disabled = !1, this.readonly = !1, this.shape = "rounded", this.disableEmpty = !1, this.pinnable = !1, this.pinned = !1, this.pinLabel = "Pin", this.unpinLabel = "Unpin", this.menu = !1, this.menuLabel = "Actions";
	}
}, ls = class extends cs {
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
				fromAttribute: (e) => e === null ? void 0 : Number(ie(e.trim())),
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
		externalLabel: { attribute: "external-label" }
	};
	constructor() {
		super(), this.label = "", this.variant = "default", this.size = "md", this.countMax = 99, this.clickable = !1, this.bidi = "isolate", this.pseudoLocale = !1, this.writingMode = "horizontal-tb";
	}
}, us = class extends ls {
	managedScope = /* @__PURE__ */ new Set();
	internals;
	uid = as();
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
	i18n = new ae(this, A);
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
	log = new ri(50);
	warnings = new ri(50);
	features = /* @__PURE__ */ new Map();
	stats = {
		renders: 0,
		totalMs: 0,
		lastMs: 0,
		maxMs: 0,
		overBudget: 0,
		layoutReads: 0
	};
	focused = !1;
	handlePointerEnter = () => $i(j(this));
	handlePointerLeave = () => ea(j(this));
	handlePointerDown = (e) => ta(j(this), e);
	handleOutsideTooltip = (e) => na(j(this), e);
	handleFocusIn = () => ra(j(this));
	handleFocusOut = () => ia(j(this));
	removeTimer;
	wasInvalid;
	handleClick = (e) => Ta(j(this), e);
	handleRemove = (e) => ka(j(this), e);
	handlePin = (e) => Da(j(this), e);
	handleOutsideClick = (e) => ya(j(this), e);
	handleMenuButtonClick = () => ba(j(this));
	handleMenuButtonKeydown = (e) => xa(j(this), e);
	handleMenuKeydown = (e) => Sa(j(this), e);
	handleMenuClick = (e) => wa(j(this), e);
	handleKeydown = (e) => Ea(j(this), e);
}, ds = class extends us {
	setMessages(e) {
		this.messages = {
			...this.messages,
			...e
		};
	}
	get effectiveLocale() {
		return no(j(this)) ?? this.i18n.locale;
	}
	get resolvedDirection() {
		return ro(j(this));
	}
	get formattedDate() {
		return io(j(this));
	}
	get focusable() {
		return Vi(j(this)) !== null;
	}
	get states() {
		return Hi(j(this));
	}
	get isSelectable() {
		return N(j(this));
	}
	get isDisabled() {
		return P(j(this));
	}
	get isReadonly() {
		return this.readonly || this.groupReadonly;
	}
	get resolvedValue() {
		return this.value || this.label;
	}
	get isInvalid() {
		return F(j(this));
	}
	get focusableControl() {
		return Ki(j(this));
	}
	click() {
		this.renderRoot.querySelector("[part=control]")?.click();
	}
	focus(e) {
		qi(j(this))?.focus(e);
	}
	get accessibleName() {
		return B(j(this));
	}
	get accessibleDescription() {
		return sa(j(this));
	}
	describe() {
		return ca(j(this));
	}
	get keymap() {
		return V(j(this));
	}
	get keyHelp() {
		return ua(j(this));
	}
	get keyboardAlternatives() {
		return da(j(this));
	}
	get itemState() {
		return fa(j(this));
	}
	get isMotionReduced() {
		return ma(j(this));
	}
	announce(e) {
		H(j(this), e);
	}
	describeChanges(e = {}) {
		return Xo(j(this), e);
	}
	get colorContrast() {
		return this.resolvedColor;
	}
	get canRemove() {
		return this.variant === "input" || this.removable;
	}
}, fs = class extends ds {
	willUpdate(e) {
		rs(j(this), e);
	}
	firstUpdated() {
		this.baseline = Yo(j(this)), this.wasInvalid = F(j(this));
	}
	updated(e) {
		mo(j(this), e);
	}
	shouldUpdate(e) {
		return Ha(j(this), e);
	}
	get perf() {
		return La(j(this));
	}
	pause() {
		this.paused = !0, this.setAttribute("paused", "");
	}
	resume() {
		this.paused = !1, this.removeAttribute("paused"), this.requestUpdate();
	}
	updateData(e) {
		return Ra(j(this), e);
	}
	destroy() {
		za(j(this));
	}
	get health() {
		return Ga(j(this));
	}
	get errorState() {
		return this.errorInfo;
	}
	reportError(e, t) {
		Z(j(this), e, t);
	}
	retry() {
		return Wa(j(this));
	}
	registerFeature(e, t) {
		Do(j(this), e, t);
	}
	async loadFeature(e) {
		return Oo(j(this), e);
	}
	getFeatureResult(e) {
		let t = this.features.get(e);
		return t?.state === "ready" ? t.result : void 0;
	}
	get featureList() {
		return ko(j(this));
	}
	get eventLog() {
		return this.log.entries;
	}
	getState() {
		return qo(j(this));
	}
	diagnostics(e = {}) {
		return Jo(j(this), e);
	}
};
// packages/components/dist/components/chip/war-chip.js
m("chip", "en", h);
var $ = class e extends fs {
	static development = !1;
	static diagnosticsEnabled = !1;
	static get testHooks() {
		return O.enabled;
	}
	static set testHooks(e) {
		O.enabled = e;
	}
	static features = se({ menuPosition: {
		props: { menu: !1 },
		load: () => import("./warui-menu-position.mjs")
	} });
	static styles = Br;
	static instances = /* @__PURE__ */ new Set();
	static setMessages(t, n) {
		let r = A.register(t, n);
		for (let t of e.instances) t.requestUpdate();
		return r;
	}
	emit(t, n, r = {}) {
		return e.testHooks && this.log.push({
			type: `war-${t}`,
			detail: n,
			at: q(j(this)).now()
		}), super.emit(t, n, r);
	}
	connectedCallback() {
		super.connectedCallback(), e.instances.add(this), this.disposables.add(() => e.instances.delete(this)), Wo(j(this));
	}
	constructor() {
		super();
		try {
			this.internals = this.attachInternals();
		} catch {}
	}
	disconnectedCallback() {
		Go(j(this)), super.disconnectedCallback();
	}
	update(e) {
		me(q(j(this)), this.stats, Ia(j(this)), () => super.update(e), (e) => Z(j(this), "update", e));
	}
	static observerStats() {
		return si();
	}
	static get referenceStates() {
		return k;
	}
	render() {
		return Uo(j(this));
	}
};
c("chip", $);
// packages/components/dist/components/avatar/avatar-interaction.js
function ps(e) {
	return Bi(e.href, e.ownerDocument);
}
async function ms(e) {
	let t = (e.copyValue ?? e.resolvedValue).trim(), n = !1;
	try {
		let r = e.ownerDocument.defaultView?.navigator.clipboard;
		if (!t || !r?.writeText) throw Error("Clipboard unavailable");
		await r.writeText(t), n = !0;
	} catch {
		n = !1;
	}
	return e.emit("copy", {
		value: t,
		copied: n
	}), e.announce(e.i18n.message(n ? "avatarIdentityCopied" : "avatarIdentityCopyFailed")), n;
}
function hs(e, t) {
	t.stopPropagation(), e.copyIdentity();
}
function gs(e, t) {
	let n = t.target, r = n.assignedNodes({ flatten: !0 }).length > 0;
	n.name === "mark" ? e.isSlottedMark = r : n.name === "overlay" ? e.isSlottedOverlay = r : n.name === "tooltip" ? e.isSlottedTooltip = r : n.name === "empty" && (e.isSlottedEmpty = r);
}
function _s(e, t) {
	if (!t.isComposing) {
		if (t.key === "Escape") {
			if (!e.isTipOpen) return;
			E(e), e.emit("key", {
				key: "Escape",
				action: "dismiss"
			}), t.stopPropagation();
		} else if (!(e.interaction === "static" || e.disabled) && (t.key === "Enter" || t.key === " ")) {
			if (t.repeat) {
				t.preventDefault();
				return;
			}
			e.emit("key", {
				key: t.key === " " ? "Space" : "Enter",
				action: "activate"
			});
		}
	}
}
function vs(e, t) {
	if (e.handledClicks.has(t)) return;
	if (e.handledClicks.add(t), e.disabled) {
		t.preventDefault(), t.stopPropagation();
		return;
	}
	if (e.interaction !== "static") {
		let n = t.detail === 0 ? "keyboard" : "pointer";
		if (!e.emit("activate", { source: n }, { cancelable: !0 })) {
			t.preventDefault();
			return;
		}
	}
	let n = e.interaction === "link" ? e.safeHref : void 0;
	if (!e.emit("click", {
		value: e.resolvedValue,
		name: e.baseName,
		kind: Et(e.kind),
		href: n,
		ctrlKey: t.ctrlKey,
		metaKey: t.metaKey,
		shiftKey: t.shiftKey,
		altKey: t.altKey
	}, { cancelable: !0 })) t.preventDefault();
	else {
		if (e.selectable) {
			let t = !e.selected;
			e.emit("select", {
				value: e.resolvedValue,
				name: e.cleanName,
				selected: t
			}, { cancelable: !0 }) && (e.selected = t);
		}
		e.interaction !== "static" && e.announceLevel === "verbose" && e.live.announce(`${e.accessibleName || "Avatar"} activated.`);
	}
}
// packages/components/dist/components/avatar/avatar-marks.js
function ys(e) {
	let t = typeof e.badge == "string" ? Number(e.badge.trim()) : e.badge;
	if (typeof t == "number" && Number.isFinite(t) && t > 0) {
		let n = Math.floor(t);
		return n > e.badgeMax ? `${e.formatNumber(e.badgeMax)}+` : e.formatNumber(n);
	}
	return Ve(e.badge, e.badgeMax);
}
function bs(e) {
	return e.ring ? e.ring : e.bordered ? "solid" : void 0;
}
function xs(e) {
	return e.mark && e.mark in Ne ? e.mark : void 0;
}
function Ss(e) {
	return e.status && e.statusPosition === "bottom-start" ? "top-start" : "bottom-start";
}
function Cs(e) {
	return !e.disabled && (typeof e.overlay == "string" && e.overlay.trim() !== "" || e.isSlottedOverlay);
}
function ws(e) {
	return e.placeholder === "silhouette" && !e.anonymous && yn(e) === "icon";
}
// packages/components/dist/components/avatar/avatar-base-source.js
var Ts = class extends i {
	isCustomSized = !1;
	tiles = [];
	activeSprite;
	lastStatus = "idle";
	token = 0;
	timer;
	pending = [];
	lastFallback;
	isWarned = !1;
	isTimerDirty = !1;
	get state() {
		return Xt(C(this));
	}
	get loading() {
		return Zt(C(this));
	}
	get resolvedValue() {
		return hn(C(this));
	}
	get cleanName() {
		return gn(C(this));
	}
	get safeHref() {
		return ps(C(this));
	}
	get display() {
		return _n(C(this));
	}
	refresh() {
		Qt(C(this));
	}
	retry() {
		$t(C(this));
	}
	applyFailure(e, t) {
		rn(C(this), e, t);
	}
	applySource(e, t) {
		sn(C(this), e, t);
	}
	get rowMode() {
		return On(C(this));
	}
	get badgeText() {
		return ys(C(this));
	}
	get ringKind() {
		return bs(C(this));
	}
	get roleMark() {
		return xs(C(this));
	}
	get roleMarkCorner() {
		return Ss(C(this));
	}
	get hasOverlay() {
		return Cs(C(this));
	}
	get showsSilhouette() {
		return ws(C(this));
	}
	get baseName() {
		return vn(C(this));
	}
	handleLoad = (e) => ln(C(this), e);
	handleError = (e) => un(C(this), e);
}, Es = 0, Ds = class extends Ts {
	handledClicks = /* @__PURE__ */ new WeakSet();
	internals;
	tipId = `war-avatar-tip-${++Es}`;
	descId = `war-avatar-desc-${Es}`;
	keysId = `war-avatar-keys-${Es}`;
	tipTimer;
	live = new l(this, { debounce: 0 });
	lastLocale = "";
	announced;
	described;
	groupTimer;
	isHovered = !1;
	isFocused = !1;
	get interaction() {
		return Ar(C(this));
	}
	get reducedMotion() {
		return jr(C(this));
	}
	get computedName() {
		return Mr(C(this));
	}
	get keymapHelp() {
		return Nr(C(this));
	}
	describe() {
		return Pr(C(this));
	}
	get changeSummary() {
		return Cn(C(this));
	}
	describeChanges() {
		return wn(C(this));
	}
	announce(e) {
		Tn(C(this), e);
	}
	focus(e) {
		Fr(C(this), e);
	}
	async copyIdentity() {
		return ms(C(this));
	}
	handleCopyButtonClick = (e) => hs(C(this), e);
	get tipText() {
		return Nn(C(this));
	}
	get focusableStatic() {
		return Ir(C(this));
	}
	get hostRoleExternal() {
		return Or(C(this));
	}
	get accessibleName() {
		return kr(C(this));
	}
	handleSlot = (e) => gs(C(this), e);
	handlePointerEnter = (e) => Fn(C(this), e);
	handleFocusIn = () => In(C(this));
	handlePointerLeave = () => Ln(C(this));
	handleFocusOut = () => Rn(C(this));
	handleKeydown = (e) => _s(C(this), e);
	handleClick = (e) => vs(C(this), e);
}, Os = class extends Ds {
	isThemeApplied = !1;
	isDensityApplied = !1;
	avatarMessages = new re();
	i18n = new ae(this, this.avatarMessages);
	setLocale(e) {
		yr(C(this), e);
	}
	setMessages(e, t = C(this).locale || this.i18n.locale) {
		return br(C(this), e, t);
	}
	formatMessage(e, t = {}) {
		return xr(C(this), e, t);
	}
	formatNumber(e, t = {}) {
		return Sr(C(this), e, t);
	}
	formatDate(e, t = {}) {
		return Cr(C(this), e, t);
	}
	sortLabels(e) {
		return wr(C(this), e);
	}
	abbreviateLabel(e, t = 24) {
		return Tr(C(this), e, t);
	}
	get resolvedTextDirection() {
		return Er(C(this));
	}
	get states() {
		return jn(C(this));
	}
	get resolvedTheme() {
		return Mn(C(this));
	}
	formatLastSeen(e = Date.now()) {
		return Dr(C(this), e);
	}
}, ks = class extends Os {
	renderCount = 0;
	renderStartedAt = 0;
	async toImage(e = 96) {
		let t = _(Number(e), 16, 1024, 96), n = await oe(this, "image");
		if (!n) throw Error("war-avatar: the image feature failed to load");
		return n.renderImage(Yt(this), t);
	}
	connectedCallback() {
		let e = C(this);
		super.connectedCallback(), this.addEventListener("pointerenter", e.handlePointerEnter), this.addEventListener("pointerleave", e.handlePointerLeave), this.addEventListener("focusin", e.handleFocusIn), this.addEventListener("focusout", e.handleFocusOut), this.addEventListener("keydown", e.handleKeydown), this.disposables.add(() => {
			tn(C(this)), this.removeEventListener("pointerenter", e.handlePointerEnter), this.removeEventListener("pointerleave", e.handlePointerLeave), this.removeEventListener("focusin", e.handleFocusIn), this.removeEventListener("focusout", e.handleFocusOut), this.removeEventListener("keydown", e.handleKeydown), clearTimeout(e.tipTimer), e.groupTimer !== void 0 && clearTimeout(e.groupTimer), e.groupTimer = void 0;
		});
	}
	willUpdate(e) {
		Kn(C(this), e);
	}
	updated(e) {
		zn(C(this), e);
	}
	getNow() {
		return Gn(C(this));
	}
	renderImage() {
		return tr(C(this));
	}
	render() {
		return dr(C(this));
	}
}, As = class extends ks {
	static properties = {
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
		tooltipDelay: {
			type: Number,
			attribute: "tooltip-delay",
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
			converter: ze
		},
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		motion: { reflect: !0 },
		touchTargets: {
			attribute: "touch-targets",
			converter: ze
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
		isSlottedMark: { state: !0 },
		isSlottedOverlay: { state: !0 },
		isSlottedTooltip: { state: !0 },
		isSlottedEmpty: { state: !0 },
		phase: { state: !0 },
		resolvedSrc: { state: !0 },
		attempt: { state: !0 },
		isPlaceholderShown: { state: !0 },
		failedTiles: { state: !0 },
		isTipOpen: { state: !0 }
	};
	constructor() {
		super(), this.interactive = !1, this.disabled = !1, this.selectable = !1, this.selected = !1, this.tooltip = !1, this.tooltipDelay = 400, this.textAlternative = "sr-only", this.decorative = !1, this.showOnFocus = !0, this.announceLevel = "brief", this.motion = "auto", this.touchTargets = !0, this.bordered = !1, this.seen = !1, this.statusPosition = "bottom-end", this.badgeMax = 99, this.initialsCase = "upper", this.elevation = 0, this.fit = "cover", this.isSlottedMark = !1, this.isSlottedOverlay = !1, this.isSlottedTooltip = !1, this.isSlottedEmpty = !1, this.phase = "idle", this.attempt = 0, this.isPlaceholderShown = !1, this.failedTiles = /* @__PURE__ */ new Set(), this.isTipOpen = !1;
	}
}, js = class extends As {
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
		target: { reflect: !0 }
	};
	constructor() {
		super(), this.perf = !1, this.renderBudget = 16.7, this.placeholder = "skeleton", this.placeholderDelay = 100, this.lazy = !1, this.colorFromName = !1, this.theme = "auto", this.colorScale = "accessible", this.fontScale = "md", this.anonymous = !1, this.size = "md", this.shape = "circle";
	}
};
// packages/components/dist/components/avatar/war-avatar.js
m("avatar", "en", ee);
var Ms = class e extends js {
	static properties = {
		...js.properties,
		...As.properties
	};
	static development = !1;
	static features = se({ image: {
		props: [],
		load: () => import("./warui-to-image.mjs")
	} });
	static registerAs(t, n = customElements) {
		if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(t)) throw TypeError(`Invalid custom element name: ${t}`);
		let r = n.get(t);
		if (r) {
			if (!(r.prototype instanceof e)) throw new DOMException(`Custom element already defined: ${t}`, "NotSupportedError");
			return r;
		}
		class i extends e {}
		return n.define(t, i), i;
	}
	static resolverTtl = mt;
	static createTheme(e) {
		return Bt(e);
	}
	static exportTokens(e) {
		return Ht(e);
	}
	static applyTokens = Ut;
	static tokenDefaults = Wt();
	static keyboardAlternatives = [{
		pointer: "click",
		keys: ["Enter", "Space"],
		label: "Activate the avatar"
	}, {
		pointer: "hover",
		keys: ["Tab"],
		label: "Focus the avatar to show its details"
	}];
	get keyboardAlternatives() {
		return e.keyboardAlternatives;
	}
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
	static styles = [
		i.styles,
		Gt,
		Kt,
		qt,
		Jt
	];
	constructor() {
		super(), this.addEventListener("click", C(this).handleClick);
		try {
			C(this).internals = this.attachInternals();
		} catch {
			C(this).internals = void 0;
		}
	}
};
c("avatar", Ms);
export { Ve as $, Hr as A, kt as B, si as C, Ur as D, k as E, D as F, Pt as G, jt as H, Qn as I, Ht as J, Bt as K, er as L, $n as M, Zn as N, Gr as O, Xn as P, Ge as Q, mn as R, Zr as S, Wr as T, Ot as U, Mt as V, Ut as W, at as X, Vt as Y, it as Z, qr as _, Qa as a, ai as b, aa as c, Si as d, _i as f, ti as g, Jr as h, Ya as i, Vr as j, O as k, Bi as l, ri as m, $ as n, $a as o, Yr as p, Wt as q, eo as r, Ja as s, Ms as t, yi as u, $r as v, Kr as w, oi as x, ni as y, At as z };
