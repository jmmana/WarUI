import { Dn as e, En as t, On as n, Sn as r, hn as i, qt as a } from "./warui-window.mjs";
import { a as o, s, t as c } from "./warui-lit-html.mjs";
import { a as l, i as u, o as d, s as f, t as p } from "./warui-variants.mjs";
import { a as m, t as h } from "./warui-features.mjs";
import { r as g } from "./warui-lit.mjs";
import { t as _ } from "./warui-war-element.mjs";
import { t as v } from "./warui-registration.mjs";
import { n as y, r as b, t as ee } from "./warui-dev-warn.mjs";
import { A as x, C as te, D as S, O as ne, T as re, a as ie, b as ae } from "./warui-war-badge.mjs";
import { t as C } from "./warui-if-defined.mjs";
import { t as oe } from "./warui-keyed.mjs";
import { t as w } from "./warui-style-map.mjs";
import { n as se, r as ce, t as le } from "./warui-catalog.mjs";
import { t as ue } from "./warui-localize-controller.mjs";
import { t as T } from "./warui-live-region.mjs";
import { i as de } from "./warui-formatters.mjs";
import { t as fe } from "./warui-digits.mjs";
import { i as pe, r as me } from "./warui-i18n-kit.mjs";
// packages/components/dist/components/avatar/avatar-constants.js
var he = [
	"skeleton",
	"blur",
	"none",
	"silhouette"
], ge = 1e4, _e = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
], ve = [
	"circle",
	"rounded",
	"square"
], ye = ["solid", "gradient"], be = [
	"top-start",
	"top-end",
	"bottom-start",
	"bottom-end"
], xe = [
	"upper",
	"lower",
	"none"
], Se = ["cover", "contain"], Ce = [
	"none",
	"xs",
	"sm",
	"md",
	"lg"
], we = 5e3, Te = {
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
}, Ee = Object.keys(Te), De = {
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
}, Oe = Object.keys(De), E = {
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
}, ke = Object.keys(E), Ae = [
	"sr-only",
	"visible",
	"hidden"
], je = [
	"off",
	"brief",
	"verbose"
], Me = [
	"auto",
	"reduce",
	"full"
], Ne = { fromAttribute: (e) => e !== "false" };
function Pe(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
function Fe(e, t = 99) {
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
function Ie(e) {
	let t = Intl.Segmenter;
	return t ? [...new t(void 0, { granularity: "grapheme" }).segment(e)].map((e) => e.segment) : Array.from(e);
}
var Le = /^[\p{L}\p{N}]/u;
function Re(e) {
	for (let t of Ie(e)) if (Le.test(t)) return t;
	return "";
}
function D(e, t = 2) {
	return typeof e == "string" ? ze(e.split(/[\s\u200b]+/u), t, !1) : "";
}
function ze(e, t, n) {
	let r = l(Math.trunc(Number(t)), 1, 2, 2), i = e.map(Re).filter(Boolean);
	if (!i.length) return "";
	let a = r === 1 || i.length === 1 ? [i[0]] : [i[0], i[i.length - 1]];
	return n && a.length === 2 && r === 2 && (a = a.reverse()), a.join("").toLocaleUpperCase();
}
var Be = Object.freeze([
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
]), Ve = Object.freeze([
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
]), He = Object.freeze([
	"zh",
	"ja",
	"ko",
	"vi",
	"hu"
]);
function Ue(e, t) {
	return Array.isArray(e) ? new Set(e.filter((e) => typeof e == "string").map((e) => e.trim().replace(/\.$/u, "").toLocaleLowerCase()).filter(Boolean)) : new Set(t);
}
function We(e) {
	if (typeof e == "string" && e.trim()) try {
		let [t] = Intl.getCanonicalLocales(e.trim());
		return t?.split("-")[0]?.toLowerCase();
	} catch {
		return;
	}
}
function Ge(e) {
	let t = We(e);
	return t !== void 0 && He.includes(t);
}
function Ke(e, t = void 0, n = void 0) {
	if (typeof e != "string") return "";
	let r = typeof t == "object" && t ? t : {}, i = Ue(r.prefixes, Ve), a = Ue(r.particles, Be), o = (e) => e.replace(/\.$/u, "").toLocaleLowerCase(), s = e.split(/[\s\u200b]+/u).filter(Boolean);
	for (; s.length > 1 && i.has(o(s[0]));) s.shift();
	r.splitHyphens === !0 && (s = s.flatMap((e) => e.split(/[-\u2010\u2011]+/u)).filter(Boolean));
	let c = s.length - 1;
	return s = s.filter((e, t) => t === 0 || t === c || !a.has(o(e))), ze(s, r.max ?? 2, Ge(n));
}
function qe(e) {
	return typeof e == "string" ? Ie(e.trim()).slice(0, 2).join("") : "";
}
// packages/components/dist/components/avatar/avatar-color-palette.js
var Je = Object.freeze([
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
	"info"
]), Ye = /^[a-z][a-z0-9-]*$/;
function Xe(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n += 1) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function Ze(e, t = Je) {
	if (typeof e != "string") return;
	let n = e.trim().replace(/\s+/gu, " ").normalize("NFC").toLowerCase();
	if (!n) return;
	let r = Array.isArray(t) ? t.filter((e) => typeof e == "string" && Ye.test(e)) : [], i = r.length ? r : Je, a = i[Xe(n) % i.length];
	return {
		background: `var(--war-color-${a})`,
		foreground: `var(--war-color-on-${a})`
	};
}
// packages/components/dist/components/avatar/avatar-image-safety.js
function Qe(e) {
	if (typeof e != "string") return;
	let t = e.trim().split(/[\s,]+/u);
	if (t.length < 1 || t.length > 2 || t[0] === "") return;
	let n = [];
	for (let e of t) {
		let t = /^(-?\d+(?:\.\d+)?)%?$/.exec(e);
		if (!t) return;
		n.push(l(Number(t[1]), 0, 100));
	}
	return `${n[0]}% ${n[1] ?? 50}%`;
}
var $e = [
	"http:",
	"https:",
	"blob:"
];
function O(e) {
	if (typeof e != "string") return !1;
	let t = e.trim();
	if (!t) return !1;
	if (/^data:/i.test(t)) return /^data:image\//i.test(t);
	try {
		let e = new URL(t, "https://war.invalid/");
		return $e.includes(e.protocol);
	} catch {
		return !1;
	}
}
function et(e) {
	let t = [];
	for (let n of e.matchAll(/\s*([^\s,]+)(?:\s+[^\s,]+)?\s*(?:,|$)/gu)) t.push(n[1]);
	return t;
}
function tt(e) {
	if (typeof e != "string" || !e.trim()) return !1;
	let t = et(e);
	return t.length > 0 && t.every(O);
}
var nt = 6e4, k = /* @__PURE__ */ new Map();
function rt(e, t = Date.now()) {
	k.set(e, t + nt);
}
function it(e, t = Date.now()) {
	let n = k.get(e);
	return n === void 0 ? !1 : n <= t ? (k.delete(e), !1) : !0;
}
function at(e) {
	k.delete(e);
}
var ot = 3e5, A = /* @__PURE__ */ new WeakMap();
function st(e, t, n = {}) {
	let r = n.now ?? Date.now(), i = n.ttl ?? 3e5, a = A.get(e);
	a || (a = /* @__PURE__ */ new Map(), A.set(e, a));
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
function ct(e, t) {
	A.get(e)?.delete(t);
}
var lt = [
	"no-referrer",
	"no-referrer-when-downgrade",
	"origin",
	"origin-when-cross-origin",
	"same-origin",
	"strict-origin",
	"strict-origin-when-cross-origin",
	"unsafe-url"
], ut = ["anonymous", "use-credentials"], dt = "strict-origin-when-cross-origin";
function ft(e) {
	return d(e, lt, dt);
}
function pt(e) {
	return d(e, ut, void 0);
}
// packages/components/dist/components/avatar/avatar-sprite-team.js
var mt = 100;
function ht(e, t) {
	if (typeof e != "object" || !e) return;
	let { src: n, columns: r, rows: i } = e;
	if (typeof n != "string" || !n.trim() || !Number.isInteger(r) || !Number.isInteger(i) || r < 1 || i < 1 || r > mt || i > mt) return;
	let a = r * i, o = typeof t == "number" ? t : NaN;
	if (!(!Number.isInteger(o) || o < 0 || o >= a)) return {
		src: n.trim(),
		columns: r,
		rows: i,
		column: o % r,
		row: Math.floor(o / r)
	};
}
var gt = [
	"person",
	"bot",
	"system"
];
function j(e) {
	return d(e, gt, "person");
}
function _t(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { name: e, src: r } = n, i = typeof e == "string" ? e.trim() : "", a = O(r) ? r.trim() : void 0;
		(i || a) && t.push({
			src: a,
			text: D(i, 1),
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
var vt = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], M = [
	"compact",
	"comfortable",
	"spacious"
], yt = [
	"accessible",
	"sequential",
	"diverging",
	"warm",
	"cool"
], N = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"error",
	"empty"
], bt = [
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
], xt = {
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
function St(e, t) {
	return t?.length ? t : xt[e] ?? xt.accessible;
}
var Ct = {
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
function wt(e) {
	let t = /^\s*rgb\(\s*(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})\s*\)\s*$/i.exec(e);
	if (!t) return;
	let n = t.slice(1).map(Number);
	if (!n.some((e) => e < 0 || e > 255)) return n;
}
function Tt(e) {
	let [t, n, r] = e.map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * (t ?? 0) + .7152 * (n ?? 0) + .0722 * (r ?? 0);
}
function P(e, t) {
	let [n, r] = [Tt(e), Tt(t)].sort((e, t) => t - e);
	return Math.round(((n ?? 0) + .05) / ((r ?? 0) + .05) * 100) / 100;
}
function Et(e) {
	return [
		"rgb",
		"(",
		e.join(" "),
		")"
	].join("");
}
var F = (e, t) => {
	let n = e?.trim() ?? "";
	return n && n.length <= 120 && !/[;{}<>\\]|url\(|expression|@import|\/\*/i.test(n) ? n : t;
};
function Dt(e) {
	let t = F(e?.color, "var(--war-color-primary)"), n = wt(t), r = [
		255,
		255,
		255
	], i = [
		0,
		0,
		0
	], a = n ? P(i, n) >= P(r, n) ? Et(i) : Et(r) : "var(--war-color-on-primary)", o = n ? Math.max(P(i, n), P(r, n)) : 0, s = [{
		pair: "brand foreground on brand background",
		ratio: o,
		required: 4.5,
		passes: o >= 4.5
	}], c = {
		"--war-avatar-background": t,
		"--war-avatar-foreground": a,
		"--war-avatar-radius": F(e?.radius, "var(--war-radius-full)"),
		...e?.fontFamily ? { "--war-avatar-font-family": F(e.fontFamily, "var(--war-font-family)") } : {}
	};
	return {
		tokens: c,
		contrast: s,
		failing: s.filter((e) => !e.passes).map((e) => e.pair),
		css: I(c)
	};
}
function I(e, t = "war-avatar") {
	let n = Object.entries(e).filter(([e]) => /^--war-avatar-[a-z0-9-]+$/.test(e)).map(([e, t]) => `  ${e}: ${F(t, "initial")};`).join("\n");
	return `${F(t, "war-avatar")} {\n${n}\n}`;
}
function Ot(e) {
	let t = {
		...Ct,
		...e?.tokens ?? {}
	}, n = Object.entries(t).map(([e, t]) => `${e}: ${t}`);
	for (let t of e?.contrast ?? []) n.push(`/* ${t.pair}: ${t.ratio}:1 (minimum ${t.required}) ${t.passes ? "pass" : "check"} */`);
	return n.join("\n");
}
function kt(e, t, n = {}) {
	let r = I(t, n.selector), i = e.nodeType === 9 ? e : e.ownerDocument, a = i.defaultView?.CSSStyleSheet;
	if (!n.nonce && a && "adoptedStyleSheets" in e) try {
		let t = new a();
		return t.replaceSync(r), e.adoptedStyleSheets = [...e.adoptedStyleSheets, t], () => {
			e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== t);
		};
	} catch {}
	let o = i.createElement("style");
	return n.nonce && (o.nonce = n.nonce), o.textContent = r, (e.nodeType === 9 ? i.head : e).append(o), () => o.remove();
}
function At() {
	return Ct;
}
// packages/components/dist/components/avatar/avatar-base-styles.js
var jt = g`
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
      ${f("avatar")}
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
`, Mt = g`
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
`, Nt = g`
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
`, Pt = g`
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
function L(e) {
	return e;
}
function Ft(e) {
	return e;
}
// packages/components/dist/components/avatar/avatar-image-source.js
function It(e) {
	return e.phase;
}
function Lt(e) {
	return e.phase === "loading";
}
function Rt(e) {
	let t = R(e);
	t && at(t), typeof e.resolver == "function" && e.identity && ct(e.resolver, e.identity), e.failedTiles = /* @__PURE__ */ new Set(), e.attempt += 1;
}
function zt(e) {
	e.refresh();
}
function Bt(e) {
	let t = e.pending;
	e.pending = [];
	for (let [n, r] of t) try {
		e.emit(n, r);
	} catch (t) {
		(e.constructor.development || b()) && y("war-avatar", `a war-${n} listener threw: ${String(t)}`, !0);
	}
}
function Vt(e) {
	e.timer !== void 0 && clearTimeout(e.timer), e.timer = void 0;
}
function R(e) {
	return e.src?.trim() || e.resolvedSrc || e.srcset?.trim() || void 0;
}
function Ht(e, t, n) {
	e.phase = "error", e.pending.push(["error", {
		src: t,
		reason: n
	}]);
}
function Ut(e) {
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
		let t = ht(e.sprite, e.index);
		if (!t) {
			let t = e.sprite.src;
			e.applyFailure(typeof t == "string" ? t : "", "sprite");
			return;
		}
		e.activeSprite = t, e.resolvedSrc = t.src, e.applySource(t.src, void 0);
		return;
	}
	let i = e.identity?.trim();
	e.resolver && i ? Wt(e, t, i) : e.phase = "idle";
}
function Wt(e, t, n) {
	e.phase = "loading", st(e.resolver, n, { ttl: e.constructor.resolverTtl }).then((n) => {
		t === e.token && (n ? (e.resolvedSrc = n, e.applySource(n, void 0)) : e.phase = "idle");
	}, () => {
		t === e.token && e.applyFailure(n, "resolver");
	});
}
function Gt(e, t, n) {
	let r = t || n || "";
	t && !O(t) || n && !tt(n) ? e.applyFailure(r, "invalid-src") : it(r) ? e.applyFailure(r, "cached") : e.phase = "loading";
}
function Kt(e) {
	if (e.phase !== "loaded" || !e.activeSprite || e.src?.trim() || e.srcset?.trim()) return !1;
	let t = ht(e.sprite, e.index);
	return !t || t.src !== e.activeSprite.src ? !1 : (e.activeSprite = t, !0);
}
function qt(e, t) {
	let n = t.target;
	e.phase = "loaded", e.pending.push(["load", { src: n.currentSrc || n.getAttribute("src") || "" }]);
}
function Jt(e, t) {
	let n = t.target, r = n.currentSrc || n.getAttribute("src") || R(e) || "", i = R(e);
	i && rt(i), e.applyFailure(r, "load");
}
// packages/components/dist/components/avatar/avatar-initials.js
function Yt(e) {
	return e.display === "image" ? "the image" : e.display === "initials" ? `initials ${e.initials}` : "a placeholder";
}
var Xt = (e) => /[\p{L}\p{N}]/u.test(e);
function Zt(e) {
	let t = e.trim().split(/[\s\u200b]+/u).map((e) => Array.from(e).find(Xt)).filter((e) => e !== void 0);
	return t.length === 0 ? "" : t.length === 1 ? t[0] : `${t[0]}${t[t.length - 1]}`;
}
function Qt(e, t = "upper") {
	return typeof e == "string" ? t === "none" ? Zt(e) : Pe(D(e), t) : "";
}
function $t(e) {
	return e.value || e.cleanName;
}
function en(e) {
	return typeof e.name == "string" ? e.name.trim() : "";
}
function tn(e) {
	if (e.tiles.length && !e.anonymous) return "image";
	let t = z(e);
	return t === "initials" ? "initials" : t === "icon" ? "placeholder" : "image";
}
function nn(e) {
	if (e.anonymous) return e.anonymousLabel?.trim() || "Anonymous user";
	let t = e.accessibleLabel?.trim() || e.alt?.trim() || e.name?.trim() || "";
	!t && e.tiles.length && (t = e.tiles.map((e) => e.name || e.text).filter(Boolean).join(", ")), !t && e.showsSilhouette && (t = "Unknown user");
	let n = j(e.kind);
	return t && n !== "person" ? `${t} (${e.kindLabel?.trim() || n})` : t;
}
function z(e) {
	if (e.anonymous) return "icon";
	if (!e.tiles.length && e.phase !== "loading" && e.phase !== "loaded") return B(e) ? "initials" : "icon";
}
function B(e) {
	let t = e.initialsCase;
	return qe(e.initials) || (e.nameRules !== void 0 || e.initialsLocale ? Pe(Ke(e.name, e.nameRules, e.initialsLocale), t) : Qt(e.name, t));
}
// packages/components/dist/components/avatar/avatar-announcements.js
function V(e, t) {
	let n = [];
	return e.name !== t.name && n.push(t.name ? `Name changed to ${t.name}` : "Name removed"), e.display === t.display && e.initials === t.initials || e.display === t.display && t.display !== "initials" || n.push(`Now showing ${Yt(t)}`), e.status !== t.status && n.push(t.status === void 0 ? "Status removed" : e.status === void 0 ? `Status is now ${E[t.status].text}` : `Status changed from ${E[e.status].text} to ${E[t.status].text}`), e.selected !== t.selected && n.push(t.selected ? "Selected" : "No longer selected"), n;
}
function rn(e) {
	if (!e.length) return "No changes.";
	let t = e.slice(0, 3).join(". "), n = e.length - 3;
	return n > 0 ? `${t}. And ${n} more change${n > 1 ? "s" : ""}.` : `${t}.`;
}
function an(e) {
	return rn(e.described ? V(e.described, H(e)) : []);
}
function on(e) {
	let t = e.changeSummary;
	return e.described = H(e), e.announceLevel !== "off" && e.live.announce(t), t;
}
function sn(e, t) {
	e.announceLevel !== "off" && t && e.live.announce(t);
}
function H(e) {
	return {
		name: e.baseName,
		display: e.display,
		initials: B(e),
		status: e.status,
		selected: e.selected
	};
}
function cn(e) {
	e.announceLevel !== "off" && (e.groupTimer !== void 0 && clearTimeout(e.groupTimer), e.groupTimer = setTimeout(() => {
		e.groupTimer = void 0;
		let t = e.announced, n = H(e);
		if (e.announced = n, !t) return;
		let r = V(t, n);
		if (!r.length || e.announceLevel === "off") return;
		let i = rn(r);
		e.live.announce(e.announceLevel === "verbose" ? `${i} ${e.describe()}` : i);
	}, 150));
}
// packages/components/dist/components/avatar/avatar-layout.js
function ln(e) {
	let t = typeof e == "number" ? String(e) : e;
	if (typeof t != "string") return;
	let n = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(t);
	if (n) return l(Number(n[1]), 16, 256);
}
function un(e) {
	return !!(e.label?.trim() || e.subtitle?.trim());
}
// packages/components/dist/components/avatar/avatar-appearance.js
function dn(e) {
	e.theme === "auto" ? e.isThemeApplied &&= (e.removeAttribute("data-war-theme"), !1) : (e.setAttribute("data-war-theme", e.theme), e.isThemeApplied = !0);
	let t = e.density ?? fn(e);
	t ? (e.setAttribute("data-density", t), e.isDensityApplied = !0) : e.isDensityApplied &&= (e.removeAttribute("data-density"), !1);
}
function fn(e) {
	let t = e.parentNode;
	for (; t;) {
		let e = (t instanceof Element ? t : void 0)?.getAttribute("data-war-density");
		if (e && M.includes(e)) return e;
		t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
}
function U(e) {
	ae(e, e.internals, e.states, N);
}
function pn(e) {
	let t = !e.src?.trim() && !e.srcset?.trim() && !e.cleanName && !e.initials?.trim() && !e.members?.length, n = {
		hovered: e.isHovered,
		focused: e.isFocused,
		selected: e.selected,
		disabled: e.disabled,
		loading: e.phase === "loading",
		error: e.phase === "error",
		empty: t
	};
	return N.filter((e) => n[e]);
}
function mn(e) {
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
function hn(e) {
	let t = e.tooltipText?.trim() || (e.tooltip ? e.cleanName : ""), n = e.formatLastSeen();
	return [t, n && e.i18n.message("avatarLastSeen", { time: n })].filter(Boolean).join(" · ");
}
function W(e) {
	clearTimeout(e.tipTimer), e.tipTimer = void 0, e.isTipOpen &&= !1;
}
function gn(e, t) {
	if (!e.tipText) return;
	clearTimeout(e.tipTimer);
	let n = t ? 0 : e.tooltipDelay;
	n === 0 ? e.isTipOpen = !0 : e.tipTimer = setTimeout(() => {
		e.isTipOpen = !0;
	}, n);
}
function _n(e, t) {
	t.pointerType !== "touch" && (e.isHovered = !0, U(e), gn(e, !1));
}
function vn(e) {
	e.isFocused = !0, U(e), e.showOnFocus && gn(e, !1);
}
function yn(e) {
	e.isHovered = !1, U(e), e.isFocused || W(e);
}
function bn(e) {
	e.isFocused = !1, U(e), e.isHovered || W(e);
}
// packages/components/dist/components/avatar/avatar-lifecycle.js
function xn(e, t) {
	dn(e), e.renderCount += 1, e.testId ? e.setAttribute("data-testid", e.testId) : e.removeAttribute("data-testid"), Sn(e), Cn(t, e), wn(t, e);
	let n = z(e);
	n !== e.lastFallback && (e.lastFallback = n, n && e.pending.push(["fallback", { kind: n }])), U(e), e.phase !== e.lastStatus && (e.pending.push(["status-change", {
		state: e.phase,
		previous: e.lastStatus
	}]), e.lastStatus = e.phase), Bt(e), Tn(e), En(t, e), e.tipText || W(e);
	let r = H(e);
	e.described ??= r, e.announced ? V(e.announced, r).length && cn(e) : e.announced = r;
}
function Sn(e) {
	if (e.perf) {
		let t = Math.max(0, e.getNow() - e.renderStartedAt), n = l(Number(e.renderBudget), .1, 1e3, 16.7);
		e.emit("perf", {
			duration: t,
			budget: n,
			withinBudget: t <= n,
			renderCount: e.renderCount
		});
	}
}
function Cn(e, t) {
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
function wn(e, t) {
	if (e.has("phase") || e.has("placeholderDelay") || t.isTimerDirty) {
		if (t.isTimerDirty = !1, Vt(t), t.isPlaceholderShown = !1, t.phase === "loading") {
			let e = l(t.placeholderDelay, 0, ge, 0);
			e === 0 ? t.isPlaceholderShown = !0 : t.timer = setTimeout(() => {
				t.timer = void 0, t.isPlaceholderShown = !0;
			}, e);
		}
		t.toggleAttribute("loading", t.phase === "loading"), t.setAttribute("data-state", t.phase);
	}
}
function Tn(e) {
	e.isWarned || !e.src && !e.srcset || e.accessibleName || e.rowMode || !e.constructor.development && !b() || (e.isWarned = !0, y("war-avatar", "has an image but no alt or name; it is treated as decorative.", !0));
}
function En(e, t) {
	(e.has("interactive") || e.has("selectable") || e.has("href")) && t.interaction !== "static" && !t.accessibleName && y("war-avatar", "an interactive avatar needs a name as its accessible name.", t.constructor.development || b());
}
function Dn(e) {
	return e.testClock?.() ?? e.ownerDocument.defaultView?.performance.now() ?? 0;
}
function On(e, t) {
	e.renderStartedAt = e.getNow(), kn(t, e), An(t, e), (t.has("src") || t.has("srcset") || t.has("identity") || t.has("resolver") || t.has("attempt") || t.has("sprite") || t.has("anonymous") || t.has("members") || !e.hasUpdated || t.has("index") && !Kt(e)) && Ut(e), jn(e);
}
function kn(e, t) {
	if (e.has("theme") && (t.theme = d(t.theme, vt, "auto")), e.has("density") && t.density !== void 0 && (t.density = d(t.density, M, void 0)), e.has("colorScale") && (t.colorScale = d(t.colorScale, yt, "accessible")), e.has("fontScale") && (t.fontScale = d(t.fontScale, [
		"sm",
		"md",
		"lg"
	], "md")), (e.has("members") || !t.hasUpdated) && (t.tiles = _t(t.members), t.failedTiles = /* @__PURE__ */ new Set()), e.has("size")) {
		let e = d(t.size, _e, void 0), n = e ? void 0 : ln(t.size);
		e ? t.size = e : n === void 0 && (t.size = "md"), n === void 0 ? t.isCustomSized &&= (t.style.removeProperty("--war-avatar-size"), !1) : (t.style.setProperty("--war-avatar-size", `${n}px`), t.isCustomSized = !0);
	}
	if (e.has("ring") && t.ring !== void 0 && (t.ring = d(t.ring, ye, void 0)), e.has("status") && t.status !== void 0) {
		let e = d(t.status, Ee, void 0);
		e === void 0 && y("war-avatar", `unknown status "${String(t.status)}" ignored.`, t.constructor.development || b()), t.status = e;
	}
}
function An(e, t) {
	e.has("statusPosition") && (t.statusPosition = d(t.statusPosition, be, "bottom-end")), e.has("initialsCase") && (t.initialsCase = d(t.initialsCase, xe, "upper")), e.has("elevation") && (t.elevation = Math.round(l(Number(t.elevation), 0, 2, 0))), e.has("badgeMax") && (t.badgeMax = Math.round(l(Number(t.badgeMax), 1, 999, 99))), e.has("fit") && (t.fit = d(t.fit, Se, "cover")), e.has("padding") && t.padding !== void 0 && (t.padding = d(t.padding, Ce, void 0)), e.has("mark") && t.mark !== void 0 && (t.mark = d(t.mark, Oe, void 0)), e.has("shape") && (t.shape = d(t.shape, ve, "circle")), e.has("tooltipDelay") && (t.tooltipDelay = l(t.tooltipDelay, 0, we, 400)), e.has("selected") && (t.selected = !!t.selected), e.has("status") && t.status !== void 0 && (t.status = d(t.status, ke, void 0)), e.has("textAlternative") && (t.textAlternative = d(t.textAlternative, Ae, "sr-only")), e.has("announceLevel") && (t.announceLevel = d(t.announceLevel, je, "brief")), e.has("motion") && (t.motion = d(t.motion, Me, "auto"));
}
function jn(e) {
	let t = e.accessibleName, n = e.rowMode;
	e.toggleAttribute("data-row", n), e.removeAttribute("aria-description"), e.hostRoleExternal || (e.focusableStatic ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")) : e.decorative && e.interaction === "static" ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.setAttribute("aria-hidden", "true")) : e.interaction === "static" ? n ? (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")) : t ? (e.setAttribute("role", "img"), e.setAttribute("aria-label", t), e.removeAttribute("aria-hidden"), e.textAlternative !== "hidden" && e.setAttribute("aria-description", e.describe())) : (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.setAttribute("aria-hidden", "true")) : (e.removeAttribute("role"), e.removeAttribute("aria-label"), e.removeAttribute("aria-hidden")));
}
// packages/components/dist/components/avatar/avatar-locale.js
function Mn(e, t = "en", n = {}, r) {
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
function Nn(e, t = "en", n = {}) {
	let r = e instanceof Date ? e : new Date(e);
	if (!Number.isFinite(r.getTime())) return "";
	try {
		return new Intl.DateTimeFormat(t, n).format(r);
	} catch {
		return new Intl.DateTimeFormat("en").format(r);
	}
}
function Pn(e, t = "en") {
	let n;
	try {
		n = new Intl.Collator(t, { sensitivity: "base" });
	} catch {
		n = new Intl.Collator("en", { sensitivity: "base" });
	}
	return [...e].sort(n.compare);
}
function Fn(e, t = 24, n = "en") {
	let r = Math.max(1, Math.floor(t)), i;
	try {
		i = [...new Intl.Segmenter(n, { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	} catch {
		i = Array.from(e);
	}
	return i.length <= r ? e : `${i.slice(0, Math.max(0, r - 1)).join("")}…`;
}
function G(e) {
	return `［${e.replace(/[aeiou]/gi, (e) => `${e}${e.toLowerCase()}`)}］`;
}
function In(e) {
	for (let t of e) {
		if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u.test(t) && /\p{L}/u.test(t)) return "rtl";
		if (/\p{L}/u.test(t)) return "ltr";
	}
}
// packages/components/dist/components/avatar/avatar-render-parts.js
function Ln(e) {
	let t = e.src?.trim(), n = t || e.resolvedSrc, r = e.srcset?.trim(), i = Qe(e.focalPoint), a = !t && !r ? e.activeSprite : void 0, s = a ? `inline-size: ${a.columns * 100}%; block-size: ${a.rows * 100}%; object-fit: fill; transform: translate(${-a.column / a.columns * 100}%, ${-a.row / a.rows * 100}%)` : i ? `object-position: ${i}` : void 0;
	return oe(`${e.attempt}:${n ?? ""}:${r ?? ""}`, o`<img
      part="image"
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable="false"
      loading=${e.lazy ? "lazy" : "eager"}
      src=${C(n)}
      srcset=${C(r)}
      sizes=${C(r && e.sizes?.trim() || void 0)}
      crossorigin=${C(pt(e.crossOrigin))}
      referrerpolicy=${ft(e.referrerPolicy)}
      style=${C(s)}
      ?data-loaded=${e.phase === "loaded"}
      @load=${e.handleLoad}
      @error=${e.handleError}
    />`);
}
function Rn(e, t) {
	if (t === "initials") return o`<span
      part="initials"
      data-case=${e.initialsCase}
      aria-hidden="true"
      >${B(e)}</span
    >`;
	if (e.showsSilhouette) return o`<span part="icon" aria-hidden="true"
      ><slot name="placeholder"
        >${s`<svg class="silhouette" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4.5"></circle><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"></path></svg>`}</slot
      ></span
    >`;
	let n = e.fallbackIcon?.trim();
	return o`<span part="icon" aria-hidden="true"
    ><slot name="empty"
      ><slot name="icon"
      >${n ? o`<span>${n}</span>` : s`<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg>`}</slot></slot
    ></span
  >`;
}
function zn(e) {
	let t = e.tiles.length;
	return o`<span part="team" data-count=${t} aria-hidden="true">
    ${e.tiles.map((t, n) => {
		let r = t.src && !e.failedTiles.has(n);
		return o`<span part="tile"
        >${t.text}${r ? o`<img
                alt=""
                decoding="async"
                loading=${e.lazy ? "lazy" : "eager"}
                src=${C(t.src)}
                crossorigin=${C(pt(e.crossOrigin))}
                referrerpolicy=${ft(e.referrerPolicy)}
                @error=${() => {
			e.failedTiles = /* @__PURE__ */ new Set([...e.failedTiles, n]);
		}}
              />` : c}</span
      >`;
	})}
  </span>`;
}
function Bn(e) {
	let t = j(e.kind);
	return e.anonymous || t === "person" ? c : o`<span part="mark" data-kind=${t} aria-hidden="true"
    ><slot name="mark"
      >${t === "bot" ? s`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 3h2v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4zM9 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM15 11a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"></path></svg>` : s`<svg viewBox="0 0 24 24" focusable="false"><path fill-rule="evenodd" d="M11 2h2v3h-2zM11 19h2v3h-2zM2 11h3v2H2zM19 11h3v2h-3zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"></path></svg>`}</slot
    ></span
  >`;
}
function Vn(e) {
	let t = Bn(e) !== c, n = e.roleMark ? De[e.roleMark] : void 0;
	return t ? n ? o`<span
          part="mark"
          aria-hidden="true"
          data-tone=${n.tone}
          data-corner=${e.roleMarkCorner}
          >${n.glyph}</span
        >` : c : !n && !e.isSlottedMark ? o`<slot
      name="mark"
      hidden
      @slotchange=${e.handleSlot}
    ></slot>` : o`<span
    part="mark"
    aria-hidden="true"
    data-tone=${C(n?.tone)}
    data-corner=${e.roleMarkCorner}
    ><slot name="mark" @slotchange=${e.handleSlot}
      >${n?.glyph ?? c}</slot
    ></span
  >`;
}
function Hn(e) {
	let t = e.status ? Te[e.status] : void 0;
	return t ? o`<span
        part="status"
        aria-hidden="true"
        data-status=${e.status}
        data-tone=${t.tone}
        data-corner=${e.statusPosition}
        >${t.glyph}</span
      >` : c;
}
function Un(e) {
	let t = e.badgeText;
	return t ? o`<span part="badge" aria-hidden="true">${t}</span>` : c;
}
function Wn(e) {
	return e.disabled ? o`<slot
      name="overlay"
      hidden
      @slotchange=${e.handleSlot}
    ></slot>` : o`<span part="overlay" ?hidden=${!e.hasOverlay}
    ><slot name="overlay" @slotchange=${e.handleSlot}
      ><span aria-hidden="true">${(e.overlay ?? "").trim()}</span></slot
    ></span
  >`;
}
function Gn(e) {
	if (!e.rowMode) return c;
	let t = e.anonymous ? e.accessibleName : e.label?.trim() || "", n = e.anonymous ? "" : e.subtitle?.trim() || "";
	return o`<span part="text" style=${C(e.writingMode ? `writing-mode: ${e.writingMode}` : void 0)}
    >${t ? o`<span part="label" dir="auto" title=${t}>${e.pseudoLocale ? G(t) : t}</span>` : c}${n ? o`<span part="subtitle" dir="auto" title=${n}>${e.pseudoLocale ? G(n) : n}</span>` : c}</span
  >`;
}
// packages/components/dist/components/avatar/avatar-render.js
function Kn(e, t) {
	let n = d(e.placeholder, he, "skeleton");
	return o`${e.tiles.length && !e.anonymous ? zn(e) : c}${(e.phase === "loading" || e.phase === "loaded") && R(e) ? e.renderImage() : c}${t ? Rn(e, t) : c}${e.phase === "loading" && e.isPlaceholderShown && n !== "none" && n !== "silhouette" ? o`<span
          part="placeholder"
          data-kind=${n}
          aria-hidden="true"
        ></span>` : c}${e.selectable && e.selected ? o`<span part="check" aria-hidden="true">✓</span>` : c}`;
}
function qn(e) {
	let { tipText: t, hasTooltipSlot: n, detailTip: r, interaction: i, style: a, sprite: o, padding: s, label: c, face: l, row: u, ring: d, frameStyle: f, staticRow: p, alt: m } = Jn(e), h = Yn(t, n, r, e), { describedBy: g, decorativeStatic: _, showDescription: v, mode: y } = Xn(e, i, r), b = e.focusableStatic, ee = e.touchTargets && (i !== "static" || b), x = e.disabled ? "true" : void 0, te = e.disabled ? "-1" : void 0, S;
	return S = i === "link" ? Zn(e, S, a, o, s, c, g, x, te, l) : i === "button" ? Qn(S, a, o, e, s, c, g, x, te, l) : $n(e, b, u, _, c, S, a, o, s, g, l), er(ee, e, d, f, p, m, S, h, v, c, y, i);
}
function Jn(e) {
	let t = z(e), n = e.colorFromName && !e.anonymous ? Ze(e.name, St(e.colorScale, e.palette)) : void 0, r = e.rowMode, i = e.anonymous ? "" : e.alt?.trim(), a = t && n ? {
		"--war-avatar-fill": n.background,
		"--war-avatar-text": n.foreground
	} : {}, o = e.accessibleName || void 0, s = e.interaction, c = r && s === "static", l = !!e.activeSprite, u = e.ringKind, d = String(e.ringColor ?? "").trim(), f = u === "solid" && ie(d) ? d : void 0, p = e.padding ?? (e.fit === "contain" ? "sm" : void 0), m = { "--war-avatar-ring-custom": f }, h = Kn(e, t), g = e.tipText, _ = e.isSlottedTooltip || !!e.querySelector("[slot=\"tooltip\"]");
	return {
		tipText: g,
		hasTooltipSlot: _,
		detailTip: !!(e.tooltipText?.trim() || _),
		interaction: s,
		style: a,
		sprite: l,
		padding: p,
		label: o,
		face: h,
		row: r,
		ring: u,
		frameStyle: m,
		staticRow: c,
		alt: i
	};
}
function Yn(e, t, n, r) {
	return !e && !t ? c : n ? o`<span
          part="tooltip"
          id=${r.tipId}
          role="tooltip"
          ?hidden=${!r.isTipOpen}
          ><slot name="tooltip" @slotchange=${r.handleSlot}>${e}</slot></span
        >` : r.isTipOpen ? o`<span
            part="tooltip"
            id=${r.tipId}
            role="tooltip"
            aria-hidden="true"
            ><slot name="tooltip" @slotchange=${r.handleSlot}>${e}</slot></span
          >` : c;
}
function Xn(e, t, n) {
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
function Zn(e, t, n, r, i, a, s, c, l, u) {
	let d = e.target;
	return t = o`<a
      part="base"
      style=${w(n)}
      ?data-sprite=${r}
      data-fit=${e.fit}
      data-padding=${C(i)}
      href=${C(e.disabled ? void 0 : e.safeHref)}
      role=${C(e.disabled ? "link" : void 0)}
      target=${C(d || void 0)}
      rel=${C(d === "_blank" ? "noopener noreferrer" : void 0)}
      aria-label=${C(a)}
      aria-describedby=${C(s)}
      aria-disabled=${C(c)}
      tabindex=${C(l)}
      @click=${e.handleClick}
      >${u}</a
    >`, t;
}
function Qn(e, t, n, r, i, a, s, c, l, u) {
	return e = o`<button
      part="base"
      type="button"
      style=${w(t)}
      ?data-sprite=${n}
      data-fit=${r.fit}
      data-padding=${C(i)}
      aria-label=${C(a)}
      aria-pressed=${C(r.selectable ? r.selected ? "true" : "false" : void 0)}
      aria-describedby=${C(s)}
      aria-disabled=${C(c)}
      tabindex=${C(l)}
      @click=${r.handleClick}
    >
      ${u}
    </button>`, e;
}
function $n(e, t, n, r, i, a, s, c, l, u, d) {
	let f = (e.hostRoleExternal || t) && !n, p = r || f && !i;
	return a = o`<span
      part="base"
      style=${w(s)}
      ?data-sprite=${c}
      data-fit=${e.fit}
      data-padding=${C(l)}
      role=${C(f && i && !r ? "img" : void 0)}
      aria-label=${C(f && !r ? i : void 0)}
      aria-describedby=${C(f && i ? u : void 0)}
      aria-hidden=${C(p && f ? "true" : void 0)}
      tabindex=${C(t ? "0" : void 0)}
      >${d}</span
    >`, a;
}
function er(e, t, n, r, i, a, s, l, u, d, f, p) {
	return o`<span
      class="frame"
      part="frame avatar"
      ?data-touch-target=${e}
      data-elevation=${t.elevation}
      ?data-ring=${n !== void 0}
      style=${w(r)}
      role=${C(i && a ? "img" : void 0)}
      aria-label=${C(i && a ? a : void 0)}
      aria-hidden=${C(i && !a ? "true" : void 0)}
    >
      ${n ? o`<span
              part="ring"
              aria-hidden="true"
              data-ring=${n}
              ?data-seen=${n === "gradient" && t.seen}
            ></span>` : c}
      ${s}${t.copyValue ? o`<button part="copy" type="button" aria-label=${t.i18n.message("avatarCopyIdentity")} ?disabled=${t.disabled} @click=${t.handleCopyButtonClick}>⧉</button>` : c}${Bn(t)}${Vn(t)}${Hn(t)}${Un(t)}${Wn(t)}${l}
    </span>
    ${Gn(t)}${u && (d || t.status || t.description) ? o`<span
            id=${t.descId}
            part="description"
            class=${f === "sr-only" ? "sr-only" : ""}
            >${t.describe()}</span
          >` : c}${p !== "static" && t.announceLevel === "verbose" ? o`<span id=${t.keysId} class="sr-only"
            >${t.keymapHelp}</span
          >` : c}`;
}
// packages/components/dist/components/avatar/avatar-localization.js
function tr(e, t) {
	e.locale = n(t), e.lang = e.locale, e.requestUpdate();
}
function nr(e, t, n = e.locale || e.i18n.locale) {
	let r = e.avatarMessages.register(n, t);
	return e.messages = t, e.requestUpdate(), r;
}
function rr(e, t, n = {}) {
	let r = e.avatarMessages.format(t, e.locale || e.i18n.locale, n);
	return e.pseudoLocale ? G(r) : r;
}
function ir(e, t, n = {}) {
	return Mn(t, e.locale || e.i18n.locale, {
		...e.numberFormat,
		...n
	}, e.numberingSystem);
}
function ar(e, t, n = {}) {
	return Nn(t, e.locale || e.i18n.locale, {
		calendar: e.calendar,
		timeZone: e.timeZone,
		...n
	});
}
function or(e, t) {
	return Pn(t, e.locale || e.i18n.locale);
}
function sr(e, t, n = 24) {
	return Fn(t, n, e.locale || e.i18n.locale);
}
function cr(e) {
	return In(`${e.label ?? ""} ${e.subtitle ?? ""}`) ?? e.i18n.direction;
}
function lr(e, t = Date.now()) {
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
function ur(e) {
	let t = e.getAttribute("role");
	return t !== null && t !== "img";
}
function dr(e) {
	let t = e.baseName;
	if (e.anonymous) return t;
	let n = [t];
	e.status && n.push(e.status);
	let r = e.badgeText;
	return r && n.push(`${r} notifications`), e.roleMark && n.push(e.roleMark), e.ring === "gradient" && n.push(e.seen ? "story seen" : "new story"), n.filter(Boolean).join(", ");
}
function fr(e) {
	return e.selectable ? "button" : e.safeHref ? "link" : e.interactive ? "button" : "static";
}
function pr(e) {
	return e.motion === "reduce" ? !0 : e.motion === "full" ? !1 : e.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
}
function mr(e) {
	return e.accessibleName;
}
function hr(e) {
	return e.constructor.keymap.map(({ key: e, description: t }) => `${e}: ${t}`).join(" ");
}
function gr(e) {
	let t = H(e), n = [t.display === "image" ? "Showing the image." : t.display === "initials" ? `Showing initials ${t.initials}.` : "No image or initials."];
	t.status && n.push(`Status: ${E[t.status].text}.`), t.selected && n.push("Selected.");
	let r = e.description?.trim();
	return r && n.push(r), n.join(" ");
}
function _r(e, t) {
	let n = e.renderRoot?.querySelector("[part=base]");
	n && (n.matches("a[href], button") || n.hasAttribute("tabindex") && n.tabIndex >= 0) && n.focus(t);
}
function vr(e) {
	return e.interaction === "static" && !e.decorative && !e.rowMode && !e.hostRoleExternal && e.tipText !== "";
}
// packages/components/dist/components/chip/chip-color.js
var yr = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, br = /^var\(--[\w-]+(?:\s*,\s*[^;{}<>"'\\()]+)?\)$/, xr = /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, Sr = /^(?:repeating-)?(?:linear|radial|conic)-gradient\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i, Cr = /url\s*\(|expression\s*\(|javascript:|@import|[;{}<>"'\\]/i;
function wr(e) {
	let t = 0;
	for (let n of e) if (n === "(") t += 1;
	else if (n === ")" && (--t, t < 0)) return !1;
	return t === 0;
}
function Tr(e) {
	if (!yr.test(e)) return;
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
function Er(e) {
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
function Dr(e) {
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
function K(e) {
	let t = e.trim();
	return Tr(t) ?? Er(t) ?? Dr(t);
}
function Or([e, t, n]) {
	let r = (e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	};
	return .2126 * r(e) + .7152 * r(t) + .0722 * r(n);
}
function q(e, t) {
	let n = Or(e), r = Or(t), i = Math.max(n, r), a = Math.min(n, r);
	return Math.round((i + .05) / (a + .05) * 100) / 100;
}
function kr(e) {
	let t = [
		255,
		255,
		255
	], n = [
		0,
		0,
		0
	], r = 1e400, i = 1e400;
	for (let a of e) r = Math.min(r, q(a, t)), i = Math.min(i, q(a, n));
	return r >= i ? {
		foregroundTone: "light",
		ratio: r
	} : {
		foregroundTone: "dark",
		ratio: i
	};
}
function Ar(e) {
	let t = e.indexOf("("), n = e.slice(t + 1, -1), r = [], i = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|(?:rgba?|hsla?)\([^)]*\)/gi, a;
	for (; (a = i.exec(n)) !== null;) {
		let e = K(a[0]);
		e && r.push(e);
	}
	return r;
}
function jr(e) {
	if (typeof e != "string") return;
	let t = e.trim();
	if (!(!t || t.length > 400) && !Cr.test(t) && wr(t)) {
		if (br.test(t)) return {
			value: t,
			kind: "token",
			lowContrast: !1
		};
		if (Sr.test(t)) {
			let e = t.indexOf("(");
			if (!t.slice(e + 1, -1).trim().includes(",")) return;
			let n = Ar(t);
			if (n.length === 0) return {
				value: t,
				kind: "gradient",
				lowContrast: !1
			};
			let { foregroundTone: r, ratio: i } = kr(n);
			return {
				value: t,
				kind: "gradient",
				foregroundTone: r,
				contrastRatio: i,
				passesAA: i >= 4.5,
				lowContrast: i < 4.5
			};
		}
		if (yr.test(t) || xr.test(t)) {
			let e = K(t);
			if (!e) return {
				value: t,
				kind: "solid",
				lowContrast: !1
			};
			let { foregroundTone: n, ratio: r } = kr([e]);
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
var Mr = [
	"horizontal-tb",
	"vertical-rl",
	"vertical-lr"
], Nr = ["metric", "imperial"];
function Pr(e) {
	return me(e);
}
function Fr(e, t) {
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
var Ir = {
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
function Lr(e, t) {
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
		if (a === "imperial" && t in Ir) {
			if (t === "celsius") r = e * 9 / 5 + 32, t = "fahrenheit";
			else {
				let n = Ir[t];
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
function Rr(e, t, n = "en", r) {
	return pe(e, t, n, r);
}
function zr(e, t, n = "en") {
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
// packages/components/dist/components/chip/chip-reliability.js
var Br = {
	now: () => globalThis.performance?.now?.() ?? Date.now(),
	setTimeout: (e, t) => globalThis.setTimeout(e, t),
	clearTimeout: (e) => globalThis.clearTimeout(e)
};
function Vr(e = 0) {
	return re(e);
}
var Hr = 16, Ur = 50, Wr = [
	"cap",
	"compact",
	"round",
	"window"
], Gr = [
	"none",
	"observe",
	"adapt"
], Kr = /* @__PURE__ */ new Map();
function qr(e) {
	let t = e ?? "", n = Kr.get(t);
	if (!n) {
		try {
			n = new Intl.NumberFormat(e || void 0);
		} catch {
			n = new Intl.NumberFormat();
		}
		Kr.set(t, n);
	}
	return n;
}
function Jr(e, t = {}) {
	let n = Wr.includes(t.sampling ?? "") ? t.sampling : "cap", r = String(e), i = Math.trunc(Number(t.maxPoints));
	if (!Number.isFinite(e) || !(i > 0) || e <= i) return {
		summarised: !1,
		text: r,
		exact: r,
		hidden: 0,
		method: n
	};
	let a = Math.max(0, e - i), o = qr(t.locale);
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
function Yr(e, t = {}) {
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
function Xr(e) {
	return e == null || e === "" ? !1 : typeof e == "number" ? !Number.isFinite(e) || !Number.isInteger(e) || e < 0 : typeof e != "string" || !/^\s*\d+\s*$/.test(e);
}
var Zr = class {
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
}, Qr = S(), $r = Qr.observeSize, ei = Qr.observeVisibility, ti = Qr.stats, ni = {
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
}, J = {
	enabled: !0,
	testId(e) {
		return this.enabled ? ni[e] : void 0;
	}
}, ri = [
	"Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.",
	"performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createChipFakeClock() for repeatable timing assertions.",
	"Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping."
], Y = [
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
function ii(e, t = Y.length) {
	return x(Y, e, t);
}
// packages/components/dist/components/chip/war-chip.js
r("chip", "en", a);
var ai = [
	"default",
	"filter",
	"choice",
	"input",
	"suggestion"
], oi = [
	"sm",
	"md",
	"lg"
], si = ["rounded", "pill"], ci = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], li = [
	"compact",
	"normal",
	"comfortable"
], ui = [
	"selected",
	"disabled",
	"readonly",
	"invalid",
	"empty"
], di = [
	"http:",
	"https:",
	"mailto:",
	"tel:"
], fi = ["http:", "https:"], pi = ["Backspace", "Delete"], mi = 160, hi = {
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
}, gi = Object.keys(hi), _i = [
	"off",
	"brief",
	"verbose"
], vi = [
	"hidden",
	"visible",
	"assistive"
], yi = [
	"auto",
	"reduce",
	"full"
], bi = 150, xi = 3, Si = {
	default: "Chip",
	filter: "Filter chip",
	choice: "Choice chip",
	input: "Input chip",
	suggestion: "Suggestion chip"
}, Ci = 0, X = { fromAttribute: (e) => e !== "false" }, wi = [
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
function Ti(e) {
	return e === " " ? "Space" : e;
}
var Ei = [
	"isolate",
	"plaintext",
	"none"
], Z = new le();
function Di(e, t) {
	for (let n of [t.baseURI, "http://localhost/"]) try {
		return new URL(e, n);
	} catch {}
}
function Q(e, t = document, n = di) {
	if (typeof e != "string") return;
	let r = e.trim();
	if (!r) return;
	let i = Di(r, t);
	return i && n.includes(i.protocol) ? r : void 0;
}
var Oi = class n extends _ {
	static development = !1;
	static diagnosticsEnabled = !1;
	static get testHooks() {
		return J.enabled;
	}
	static set testHooks(e) {
		J.enabled = e;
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
				fromAttribute: (e) => e === null ? void 0 : Number(fe(e.trim())),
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
			converter: X
		},
		showOnHover: {
			attribute: "show-on-hover",
			converter: X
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
			converter: X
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
			converter: X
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
	static features = h({ menuPosition: {
		props: { menu: !1 },
		load: () => import("./warui-menu-position.mjs")
	} });
	static styles = [_.styles, g`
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
      ${f("chip")}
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
	uid = ++Ci;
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
	i18n = new ue(this, Z);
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
	log = new Zr(50);
	warnings = new Zr(50);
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
		let r = Z.register(e, t);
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
		let n = this.getAttribute("dir")?.trim().toLowerCase();
		if (n === "ltr" || n === "rtl") return n;
		if (n === "auto") {
			let e = t(this.label || this.textContent || "");
			if (e) return e;
		}
		let r = this.ownLocale;
		return r ? e(r) : this.direction;
	}
	validBcp47(e) {
		if (typeof e == "string" && e.trim()) try {
			return Intl.getCanonicalLocales(e.trim())[0];
		} catch {
			return;
		}
	}
	get formattedDate() {
		return Fr(this.date, {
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
		return this.clock ?? Br;
	}
	get diagnosticsOn() {
		return n.diagnosticsEnabled || n.development || b();
	}
	warn(e) {
		this.diagnosticsOn && this.warnings.push(e);
	}
	testId(e) {
		return J.testId(e);
	}
	emit(e, t, r = {}) {
		return n.testHooks && this.log.push({
			type: `war-${e}`,
			detail: t,
			at: this.activeClock.now()
		}), super.emit(e, t, r);
	}
	t(e, t) {
		let n = Object.hasOwn(this.catalog, e) ? this.catalog[e] : void 0, r = n === void 0 ? Z.format(e, this.effectiveLocale, t) : se(n, this.effectiveLocale, t);
		return this.pseudoLocale ? Pr(r) : r;
	}
	formatCountText(e) {
		if (this.currency || this.unit) return Lr(e, {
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
			return de(e, t, this.numberFormat ?? {});
		} catch {
			return de(e, t);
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
		super(), this.announceLevel = "off", this.textAlternative = "hidden", this.tooltipDelay = 0, this.showOnFocus = !0, this.showOnHover = !0, this.motion = "auto", this.touchTargets = !1, this.tooltipOpen = !1, this.hasSlottedTooltipContent = !1, this.changeSummary = "", this.label = "", this.variant = "default", this.size = "md", this.countMax = 99, this.clickable = !1, this.bidi = "isolate", this.pseudoLocale = !1, this.writingMode = "horizontal-tb", this.selectable = !1, this.selected = !1, this.required = !1, this.name = "", this.value = "", this.invalid = !1, this.removable = !1, this.removeKeys = [...pi], this.undoWindow = 0, this.undoLabel = "Undo", this.removedLabel = "removed", this.pendingRemoval = !1, this.disabled = !1, this.readonly = !1, this.shape = "rounded", this.groupDisabled = !1, this.groupReadonly = !1, this.groupSelectable = !1, this.avatarFailed = !1, this.disableEmpty = !1, this.pinnable = !1, this.pinned = !1, this.pinLabel = "Pin", this.unpinLabel = "Unpin", this.menu = !1, this.menuLabel = "Actions", this.groupDisableEmpty = !1, this.rovingTabStop = !0, this.menuOpen = !1, this.hasMenuContent = !1, this.renderBudget = 16, this.maxPoints = 0, this.sampling = "cap", this.windowing = !1, this.animated = !0, this.paused = !1, this.lazyParts = !1, this.lazy = !0, this.loading = !1, this.partial = !1, this.resizeMode = "none", this.minSize = 0, this.compact = !1, this.partsReady = !0, this.featureStates = {};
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
		return ui.filter((t) => e[t]);
	}
	syncScope(e, t) {
		t === void 0 ? this.managedScope.delete(e) && this.removeAttribute(e) : (this.setAttribute(e, t), this.managedScope.add(e));
	}
	syncStates() {
		ae(this, this.internals, this.states, ui);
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
		return Q(this.href, this.ownerDocument);
	}
	get isExternal() {
		if (this.target === "_blank") return !0;
		let e = this.safeHref;
		if (!e) return !1;
		let t = Di(e, this.ownerDocument);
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
		this.variant !== "default" && e.push(`${Si[this.variant]}.`);
		for (let t of this.keymap) t.action === "remove" && e.push(`${this.keyLabel(t)} ${t.description}.`);
		let t = this.textOfIds(this.ariaDescribedbyIds);
		return t && e.push(t), e.join(" ");
	}
	describe() {
		let e = this.accessibleName, t = Si[this.variant] ?? "Chip", n = e ? `${t} "${e}"` : t, r = [];
		if (this.isSelectable && r.push(this.selected ? "selected" : "not selected"), this.status && r.push(`status ${this.status}`), this.count !== void 0 && r.push(`count ${this.count}`), this.safeHref !== void 0 && r.push(`link to ${this.safeHref}${this.isExternal ? ` (${this.externalLabel})` : ""}`), this.isInvalid && r.push("invalid"), this.isDisabled ? r.push("disabled") : this.isReadonly && r.push("read-only"), this.reason && (this.isDisabled || this.isReadonly) && r.push(this.reason), this.hasTooltip) {
			let e = this.tooltipText;
			e && r.push(`details: ${e}`);
		}
		let i = r.length ? `: ${r.join(", ")}` : "", a = this.keyHelp;
		return `${n}${i}.${a ? ` ${a}` : ""}`;
	}
	get keymap() {
		let e = !this.isDisabled && !this.isReadonly;
		return wi.map((e) => e.action === "remove" ? {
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
		return e.keys.map(Ti).join(" or ");
	}
	get keyHelp() {
		return this.keymap.map((e) => `${this.keyLabel(e)} ${e.description}.`).join(" ");
	}
	get keyboardAlternatives() {
		return this.keymap.map((e) => ({
			pointerAction: e.pointerAction,
			keys: e.keys.map(Ti),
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
		if (!this.animated || ee.instantTransitions || this.motion === "reduce") return !0;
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
		t && this.announceLevel !== "off" && (this.announceQueue.push(t), this.announceTimer !== void 0 && this.activeClock.clearTimeout(this.announceTimer), this.announceTimer = this.activeClock.setTimeout(() => this.flushAnnouncements(), bi));
	}
	flushAnnouncements() {
		this.announceTimer !== void 0 && this.activeClock.clearTimeout(this.announceTimer), this.announceTimer = void 0;
		let e = [...new Set(this.announceQueue)].join(". ");
		if (this.announceQueue = [], e) {
			if (this.isConnected) this.live ??= new T(this, { debounce: 0 }), this.live.announce(e);
			else {
				let t = new T({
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
		let i = r.slice(0, xi), a = r.length - i.length, o = r.length ? `${this.accessibleName || "Chip"}: ${i.join("; ")}${a > 0 ? `; and ${a} more` : ""}.` : "No changes.";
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
		if (e.has("variant") && (this.variant = d(this.variant, ai, "default")), e.has("size") && (this.size = d(this.size, oi, "md")), e.has("shape") && (this.shape = d(this.shape, si, "rounded")), e.has("theme") && (this.theme !== void 0 && (this.theme = d(this.theme, ci, void 0)), this.syncScope("data-war-theme", this.theme === "auto" ? void 0 : this.theme)), e.has("density") && (this.density !== void 0 && (this.density = d(this.density, li, void 0)), this.syncScope("data-war-density", this.density)), e.has("tone") && this.tone !== void 0 && (this.tone = d(this.tone, u, void 0)), e.has("color")) {
			if (this.color === void 0 || this.color === "") this.resolvedColor = void 0, this.color === "" && (this.color = void 0);
			else {
				let e = String(this.color), t = jr(e);
				t ? (this.resolvedColor = t, this.color = t.value, t.lowContrast && t.contrastRatio !== void 0 && (this.emit("chip-color-contrast", {
					color: t.value,
					contrastRatio: t.contrastRatio,
					passesAA: !1
				}), y("war-chip", `custom color "${t.value}" has low contrast (${t.contrastRatio}:1).`, n.development || b()))) : (this.resolvedColor = void 0, this.color = void 0, this.emit("chip-color-invalid", { color: e }));
			}
		}
		if (e.has("tooltipDelay")) {
			let e = Number(this.tooltipDelay);
			this.tooltipDelay = Number.isFinite(e) ? Math.min(5e3, Math.max(0, Math.round(e))) : 0;
		}
		if (e.has("appearance") && this.appearance !== void 0 && (this.appearance = d(this.appearance, p, void 0)), e.has("status") && this.status !== void 0) {
			let e = d(this.status, gi, void 0);
			e === void 0 && this.warn(`invalid status "${String(this.status)}" ignored.`), this.status = e;
		}
		if (e.has("bidi") && (this.bidi = d(this.bidi, Ei, "isolate")), e.has("writingMode") && (this.writingMode = d(this.writingMode, Mr, "horizontal-tb")), e.has("unitSystem") && this.unitSystem !== void 0 && (this.unitSystem = d(this.unitSystem, Nr, void 0)), e.has("sampling")) {
			let e = d(this.sampling, Wr, "cap");
			e !== this.sampling && this.warn(`invalid sampling "${String(this.sampling)}" fell back to "cap".`), this.sampling = e;
		}
		if (e.has("resizeMode")) {
			let e = d(this.resizeMode, Gr, "none");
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
			if (typeof t == "object" && t) for (let [n, r] of Object.entries(t)) ce(r).length === 0 && (e[n] = r);
			this.catalog = e;
		}
		if (e.has("count")) {
			if (this.count === void 0 || this.count === null || this.count === "") this.invalidCount = !1, this.count = void 0;
			else {
				let e = this.count, t = typeof e == "string" ? fe(e.trim()) : e, n = typeof t == "number" ? t : typeof t == "string" && t !== "" ? Number(t) : NaN;
				Xr(t) || !Number.isFinite(n) || !Number.isInteger(n) || n < 0 ? (this.invalidCount = !0, this.count = void 0, this.warn(`invalid count "${String(e)}" ignored.`)) : (this.invalidCount = !1, this.count = n);
			}
		}
		if (e.has("countMax")) {
			let e = Number(this.countMax);
			this.countMax = Number.isFinite(e) && e >= 0 ? Math.floor(e) : 99;
		}
		if (e.has("avatar") && (this.avatarFailed = !1), e.has("removeKeys") && (this.removeKeys = Array.isArray(this.removeKeys) ? this.removeKeys.filter((e) => typeof e == "string" && e) : [...pi]), e.has("undoWindow")) {
			let e = Number(this.undoWindow);
			this.undoWindow = Number.isFinite(e) && e > 0 ? Math.floor(e) : 0;
		}
		if (e.has("announceLevel") && (this.announceLevel = d(this.announceLevel, _i, "off")), e.has("textAlternative") && (this.textAlternative = d(this.textAlternative, vi, "hidden")), e.has("motion") && (this.motion = d(this.motion, yi, "auto")), (e.has("tooltip") || e.has("showOnFocus") || e.has("showOnHover")) && this.syncTooltip(), this.hasUpdated || (this.hasMenuContent = this.hasSlottedMenu()), e.has("value")) {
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
		this.wasInvalid !== void 0 && t && !this.wasInvalid && this.announce(this.verbose(`${this.accessibleName} is invalid`)), this.wasInvalid = t, e.has("menuOpen") && (this.ownerDocument.removeEventListener("click", this.handleOutsideClick), this.menuOpen && this.ownerDocument.addEventListener("click", this.handleOutsideClick)), e.has("tooltipOpen") && (this.ownerDocument.removeEventListener("pointerdown", this.handleOutsideTooltip), this.tooltipOpen && this.touchTooltipOpen && this.ownerDocument.addEventListener("pointerdown", this.handleOutsideTooltip)), e.has("menu") && this.menu && !this.hasMenuContent && !this.hasSlottedMenu() && y("war-chip", "the menu attribute needs content in the menu slot; no actions button is shown.", n.development || b()), this.syncStates(), this.syncLocale(), this.setAttribute("data-health", this.health), this.toggleAttribute("data-compact", this.compact), this.toggleAttribute("data-no-animate", !this.animated), (e.has("lazyParts") || e.has("resizeMode") || e.has("minSize") || e.has("partsReady")) && this.bindObservers(), (e.has("label") || e.has("clickable") || e.has("variant") || e.has("ariaLabelText") || e.has("ariaLabelledbyIds")) && (this.interactive || this.variant === "input") && !this.accessibleName && y("war-chip", "an interactive chip requires a label or text content as its accessible name.", n.development || b());
	}
	syncLocale() {
		let e = this.effectiveLocale, t = this.resolvedDirection;
		e !== this.loadedFor && (this.loadedFor = e, Z.load(e).then(() => {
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
		}, this.isMotionReduced ? 0 : mi);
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
		ne(this.activeClock, this.stats, this.budget, () => super.update(e), (e) => this.recordFault("update", e));
	}
	pause() {
		this.paused = !0, this.setAttribute("paused", "");
	}
	resume() {
		this.paused = !1, this.removeAttribute("paused"), this.requestUpdate();
	}
	updateData(e) {
		return te(this, n.properties, e, (e) => this.warn(e)), this.updateComplete;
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
		return ti();
	}
	static get referenceStates() {
		return Y;
	}
	bindObservers() {
		this.unbindObservers(), this.isConnected && (this.lazyParts && !this.partsReady && (this.stopVisible = ei(this, (e) => {
			e && (this.partsObserved = !0, this.partsReady = !0, this.stopVisible?.(), this.stopVisible = void 0);
		}), this.partsReady && (this.stopVisible?.(), this.stopVisible = void 0)), (this.resizeMode === "observe" || this.resizeMode === "adapt") && (this.stopSize = $r(this, (e) => {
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
		let e = this.status ? hi[this.status] : void 0, t = [...this.label.trim()][0]?.toUpperCase() ?? "", n = this.partsReady || !this.lazyParts ? Q(this.avatar, this.ownerDocument, fi) : void 0;
		return o`
      ${this.variant === "filter" ? o`<span
              part="check"
              aria-hidden="true"
              ?data-hidden=${!this.selected}
              >✓</span
            >` : c}
      ${e ? o`<span part="status" aria-hidden="true"
              >${e.glyph}</span
            >` : c}
      ${this.loading ? o`<span
              part="loading"
              data-testid=${C(this.testId("loading"))}
              role="status"
              aria-live="polite"
              aria-label="Loading"
              >…</span
            >` : c}
      <span part="icon"><slot name="icon"></slot></span>
      <span part="avatar"
        ><slot name="avatar"
          >${n && !this.avatarFailed ? o`<img
                  src=${n}
                  alt=""
                  @error=${() => {
			this.avatarFailed = !0;
		}}
                />` : this.avatar === void 0 ? c : o`<span aria-hidden="true">${t}</span>`}</slot
        ></span
      >
    `;
	}
	renderContents() {
		let e = this.status, t = e ? this.t(`status${e[0]?.toUpperCase()}${e.slice(1)}`) : void 0, n = this.label;
		if (this.labelFormatter && this.label) try {
			n = String(this.labelFormatter(this.label)), this.lastGoodLabel = n;
		} catch (e) {
			this.recordFault("labelFormatter", e), n = this.lastGoodLabel ?? this.label;
		}
		else this.label && (this.lastGoodLabel = this.label);
		let r = this.health, i = r === "invalid" && this.invalidContent ? this.invalidContent : r === "empty" && this.emptyContent ? this.emptyContent : r === "loading" ? "Loading…" : "", a = n || t || i, s = e !== void 0 && ![e, t?.toLowerCase()].includes(this.label.toLowerCase()), l = this.count, u = this.abbreviate && this.abbreviate > 0 ? zr(a, this.abbreviate, this.effectiveLocale) : a, d = this.pseudoLocale ? Pr(u) : u, f = this.formattedDate, p, m = !1, h;
		if (l !== void 0) {
			if (this.formatter) try {
				p = String(this.formatter(l)), this.lastGoodCountText = p;
			} catch (e) {
				this.recordFault("formatter", e), p = this.lastGoodCountText ?? this.formatCountText(l);
			}
			else if (this.maxPoints > 0 && l > this.maxPoints) {
				let e = Jr(l, {
					maxPoints: this.maxPoints,
					sampling: this.windowing ? "window" : this.sampling,
					locale: this.effectiveLocale
				});
				p = e.text, m = e.summarised, h = e.exact;
			} else p = l > this.countMax ? `${this.formatCountText(this.countMax)}+` : this.formatCountText(l);
		}
		let g = r === "invalid" && this.invalidContent && (n || t) ? this.invalidContent : r === "partial" ? this.partialContent ?? "Partial data" : void 0;
		return o`
      ${this.renderLeading()}
      <span part="content">
        <span
          part="label"
          data-testid=${C(this.testId("label"))}
          title=${C(this.tooltip ? void 0 : a || void 0)}
          dir=${C(this.bidi === "none" ? void 0 : "auto")}
          data-bidi=${this.bidi}
          >${s && this.label ? o`<span class="sr-only">${t}: </span>` : c}<slot name="label">${d}</slot><slot></slot
        ></span>
        ${this.compact ? c : o`<span part="secondary"
                ><slot name="secondary">${f ?? ""}</slot></span
              >`}
      </span>
      ${this.compact ? c : o`<span part="trailing"><slot name="trailing"></slot></span>`}
      ${g ? o`<span
              part="state-message"
              data-testid=${C(this.testId("stateMessage"))}
              role="status"
              aria-live="polite"
              >${g}</span
            >` : c}
      ${this.hasLoadingFeature ? o`<span
              part="feature-placeholder"
              data-testid=${C(this.testId("featurePlaceholder"))}
              role="status"
              aria-live="polite"
              >Loading…</span
            >` : c}
      ${this.reason && (this.isDisabled || this.isReadonly) ? o`<span class="sr-only"> (${this.reason})</span>` : c}
      ${this.error ? o`<span class="sr-only"> (${this.error})</span>` : c}
      ${p !== void 0 && l !== void 0 ? o`<span
                part="count"
                data-testid=${C(this.testId("count"))}
                ?data-summarised=${m}
                title=${this.t("items", { count: l })}
                >${p}</span
              >${m && h ? o`<span class="sr-only">
                      (${h} total)</span
                    >` : c}` : c}
    `;
	}
	renderPending() {
		let e = this.label || this.resolvedValue;
		return o`<span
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
		let e = this.safeHref, t = this.renderContents(), n = this.isInvalid, r = this.textOfIds(this.ariaLabelledbyIds) || this.ariaLabelText?.trim() || void 0, i = `war-chip-${this.uid}-description`, a = `war-chip-${this.uid}-tooltip`, s = `war-chip-${this.uid}-text`, l = this.accessibleDescription, u = this.textAlternative !== "hidden", d = this.hasTooltip, f = [
			u ? s : "",
			l ? i : "",
			d ? a : ""
		].filter(Boolean).join(" ") || void 0, p;
		if (e !== void 0) {
			let n = this.isExternal;
			p = o`<a
        part="control"
        data-testid=${C(this.testId("control"))}
        aria-label=${C(r)}
        aria-describedby=${C(f)}
        aria-busy=${C(this.loading ? "true" : void 0)}
        href=${C(this.isDisabled ? void 0 : e)}
        target=${C(this.target)}
        rel=${C(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        role=${C(this.isDisabled ? "link" : void 0)}
        tabindex=${C(this.isDisabled || !this.rovingTabStop ? -1 : void 0)}
        aria-disabled=${C(this.isDisabled ? "true" : void 0)}
        data-external=${C(n ? "" : void 0)}
        >${t}${n ? o`<span class="sr-only">
                (${this.externalLabel ?? this.t("externalLink")})</span
              >` : c}</a
      >`;
		} else if (this.interactive) {
			let e = this.variant === "choice";
			p = o`<button
        part="control"
        data-testid=${C(this.testId("control"))}
        type="button"
        role=${C(e ? "radio" : void 0)}
        aria-label=${C(r)}
        aria-describedby=${C(f)}
        aria-busy=${C(this.loading ? "true" : void 0)}
        tabindex=${C(this.rovingTabStop ? void 0 : -1)}
        ?disabled=${this.isDisabled}
        aria-pressed=${C(this.isSelectable && !e ? String(this.selected) : void 0)}
        aria-checked=${C(e ? String(this.selected) : void 0)}
        aria-invalid=${C(n ? "true" : void 0)}
      >
        ${t}
      </button>`;
		} else {
			let e = !!(r || f);
			p = o`<span
        part="control"
        data-testid=${C(this.testId("control"))}
        role=${C(e ? "group" : void 0)}
        tabindex=${C(d && !this.isDisabled ? 0 : void 0)}
        aria-label=${C(r)}
        aria-describedby=${C(f)}
        aria-busy=${C(this.loading ? "true" : void 0)}
        aria-invalid=${C(n ? "true" : void 0)}
        >${t}</span
      >`;
		}
		let m = this.resolvedColor, h = m ? `--war-chip-custom-fill: ${m.value}` : void 0, g = !this.lazyParts || this.partsReady;
		return o`<span
        part="base"
        data-testid=${C(this.testId("base"))}
        style=${C(h)}
        ?data-custom-color=${!!m}
        data-custom-tone=${C(m?.foregroundTone)}
        ?data-low-contrast=${!!m?.lowContrast}
        @mouseenter=${this.handlePointerEnter}
        @mouseleave=${this.handlePointerLeave}
        @pointerdown=${this.handlePointerDown}
        @focusin=${this.handleFocusIn}
        @focusout=${this.handleFocusOut}
        dir=${this.resolvedDirection}
        lang=${C(this.ownLocale)}
        title=${C(this.reason && (this.isDisabled || this.isReadonly) ? this.reason : this.error || void 0)}
        ?data-disabled=${this.isDisabled}
        ?data-readonly=${this.isReadonly}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
      >
        ${p}
        ${this.errorInfo ? o`<span class="sr-only" role="alert"
                  >${this.errorInfo.message}</span
                ><button
                  part="retry"
                  data-testid=${C(this.testId("retry"))}
                  type="button"
                  aria-label="Retry"
                  @click=${(e) => {
			e.stopPropagation(), this.retry();
		}}
                >
                  Retry
                </button>` : c}
        ${this.canRemove && !this.isReadonly ? o`<button
                part="remove"
                data-testid=${C(this.testId("remove"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${C(this.rovingTabStop ? void 0 : -1)}
                aria-label=${`${this.removeLabel ?? this.t("remove")} ${this.label}`.trim()}
                @click=${this.handleRemove}
              >
                <span aria-hidden="true">✕</span>
              </button>` : c}
        ${this.pinnable && !this.isReadonly ? o`<button
                part="pin"
                data-testid=${C(this.testId("pin"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${C(this.rovingTabStop ? void 0 : -1)}
                aria-pressed=${String(this.pinned)}
                aria-label=${`${this.pinned ? this.unpinLabel : this.pinLabel} ${this.label}`.trim()}
                @click=${this.handlePin}
              >
                <span aria-hidden="true">${this.pinned ? "★" : "☆"}</span>
              </button>` : c}
        ${this.menu && this.hasMenuContent && !this.isReadonly ? o`<button
                part="menu-button"
                data-testid=${C(this.testId("menuButton"))}
                type="button"
                ?disabled=${this.isDisabled}
                tabindex=${C(this.rovingTabStop ? void 0 : -1)}
                aria-haspopup="menu"
                aria-expanded=${this.menuOpen ? "true" : "false"}
                aria-label=${`${this.menuLabel} ${this.label}`.trim()}
                @click=${this.handleMenuButtonClick}
                @keydown=${this.handleMenuButtonKeydown}
              >
                <span aria-hidden="true">⋯</span>
              </button>` : c}
        ${g ? o`<div
                part="menu"
                data-testid=${C(this.testId("menu"))}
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
              </div>` : c}
        ${g ? d ? o`<span
                  part="tooltip"
                  data-testid=${C(this.testId("tooltip"))}
                  id=${a}
                  role="tooltip"
                  ?hidden=${!this.tooltipOpen}
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
			this.hasSlottedTooltipContent = this.hasSlottedTooltip(), this.syncTooltip();
		}}
                    >${this.tooltip ?? ""}</slot
                  ></span
                >` : o`<span hidden
                  ><slot
                    name="tooltip"
                    @slotchange=${() => {
			this.hasSlottedTooltipContent = this.hasSlottedTooltip();
		}}
                  ></slot
                ></span>` : c}
      </span>
      ${l ? o`<span class="sr-only" id=${i}>${l}</span>` : c}
      ${u ? o`<span
              part="text-alternative"
              id=${s}
              class=${this.textAlternative === "assistive" ? "sr-only" : ""}
              >${this.describe()}</span
            >` : c}`;
	}
};
v("chip", Oi);
// packages/components/dist/components/avatar/avatar-interaction.js
function ki(e) {
	return Q(e.href, e.ownerDocument);
}
async function Ai(e) {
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
function ji(e, t) {
	t.stopPropagation(), e.copyIdentity();
}
function Mi(e, t) {
	let n = t.target, r = n.assignedNodes({ flatten: !0 }).length > 0;
	n.name === "mark" ? e.isSlottedMark = r : n.name === "overlay" ? e.isSlottedOverlay = r : n.name === "tooltip" ? e.isSlottedTooltip = r : n.name === "empty" && (e.isSlottedEmpty = r);
}
function Ni(e, t) {
	if (!t.isComposing) {
		if (t.key === "Escape") {
			if (!e.isTipOpen) return;
			W(e), e.emit("key", {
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
function Pi(e, t) {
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
		kind: j(e.kind),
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
function Fi(e) {
	let t = typeof e.badge == "string" ? Number(e.badge.trim()) : e.badge;
	if (typeof t == "number" && Number.isFinite(t) && t > 0) {
		let n = Math.floor(t);
		return n > e.badgeMax ? `${e.formatNumber(e.badgeMax)}+` : e.formatNumber(n);
	}
	return Fe(e.badge, e.badgeMax);
}
function Ii(e) {
	return e.ring ? e.ring : e.bordered ? "solid" : void 0;
}
function Li(e) {
	return e.mark && e.mark in De ? e.mark : void 0;
}
function Ri(e) {
	return e.status && e.statusPosition === "bottom-start" ? "top-start" : "bottom-start";
}
function zi(e) {
	return !e.disabled && (typeof e.overlay == "string" && e.overlay.trim() !== "" || e.isSlottedOverlay);
}
function Bi(e) {
	return e.placeholder === "silhouette" && !e.anonymous && z(e) === "icon";
}
// packages/components/dist/components/avatar/avatar-base-source.js
var Vi = class extends _ {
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
		return It(L(this));
	}
	get loading() {
		return Lt(L(this));
	}
	get resolvedValue() {
		return $t(L(this));
	}
	get cleanName() {
		return en(L(this));
	}
	get safeHref() {
		return ki(L(this));
	}
	get display() {
		return tn(L(this));
	}
	refresh() {
		Rt(L(this));
	}
	retry() {
		zt(L(this));
	}
	applyFailure(e, t) {
		Ht(L(this), e, t);
	}
	applySource(e, t) {
		Gt(L(this), e, t);
	}
	get rowMode() {
		return un(L(this));
	}
	get badgeText() {
		return Fi(L(this));
	}
	get ringKind() {
		return Ii(L(this));
	}
	get roleMark() {
		return Li(L(this));
	}
	get roleMarkCorner() {
		return Ri(L(this));
	}
	get hasOverlay() {
		return zi(L(this));
	}
	get showsSilhouette() {
		return Bi(L(this));
	}
	get baseName() {
		return nn(L(this));
	}
	handleLoad = (e) => qt(L(this), e);
	handleError = (e) => Jt(L(this), e);
}, $ = 0, Hi = class extends Vi {
	handledClicks = /* @__PURE__ */ new WeakSet();
	internals;
	tipId = `war-avatar-tip-${++$}`;
	descId = `war-avatar-desc-${$}`;
	keysId = `war-avatar-keys-${$}`;
	tipTimer;
	live = new T(this, { debounce: 0 });
	lastLocale = "";
	announced;
	described;
	groupTimer;
	isHovered = !1;
	isFocused = !1;
	get interaction() {
		return fr(L(this));
	}
	get reducedMotion() {
		return pr(L(this));
	}
	get computedName() {
		return mr(L(this));
	}
	get keymapHelp() {
		return hr(L(this));
	}
	describe() {
		return gr(L(this));
	}
	get changeSummary() {
		return an(L(this));
	}
	describeChanges() {
		return on(L(this));
	}
	announce(e) {
		sn(L(this), e);
	}
	focus(e) {
		_r(L(this), e);
	}
	async copyIdentity() {
		return Ai(L(this));
	}
	handleCopyButtonClick = (e) => ji(L(this), e);
	get tipText() {
		return hn(L(this));
	}
	get focusableStatic() {
		return vr(L(this));
	}
	get hostRoleExternal() {
		return ur(L(this));
	}
	get accessibleName() {
		return dr(L(this));
	}
	handleSlot = (e) => Mi(L(this), e);
	handlePointerEnter = (e) => _n(L(this), e);
	handleFocusIn = () => vn(L(this));
	handlePointerLeave = () => yn(L(this));
	handleFocusOut = () => bn(L(this));
	handleKeydown = (e) => Ni(L(this), e);
	handleClick = (e) => Pi(L(this), e);
}, Ui = class extends Hi {
	isThemeApplied = !1;
	isDensityApplied = !1;
	avatarMessages = new le();
	i18n = new ue(this, this.avatarMessages);
	setLocale(e) {
		tr(L(this), e);
	}
	setMessages(e, t = L(this).locale || this.i18n.locale) {
		return nr(L(this), e, t);
	}
	formatMessage(e, t = {}) {
		return rr(L(this), e, t);
	}
	formatNumber(e, t = {}) {
		return ir(L(this), e, t);
	}
	formatDate(e, t = {}) {
		return ar(L(this), e, t);
	}
	sortLabels(e) {
		return or(L(this), e);
	}
	abbreviateLabel(e, t = 24) {
		return sr(L(this), e, t);
	}
	get resolvedTextDirection() {
		return cr(L(this));
	}
	get states() {
		return pn(L(this));
	}
	get resolvedTheme() {
		return mn(L(this));
	}
	formatLastSeen(e = Date.now()) {
		return lr(L(this), e);
	}
}, Wi = class extends Ui {
	renderCount = 0;
	renderStartedAt = 0;
	async toImage(e = 96) {
		let t = l(Number(e), 16, 1024, 96), n = await m(this, "image");
		if (!n) throw Error("war-avatar: the image feature failed to load");
		return n.renderImage(Ft(this), t);
	}
	connectedCallback() {
		let e = L(this);
		super.connectedCallback(), this.addEventListener("pointerenter", e.handlePointerEnter), this.addEventListener("pointerleave", e.handlePointerLeave), this.addEventListener("focusin", e.handleFocusIn), this.addEventListener("focusout", e.handleFocusOut), this.addEventListener("keydown", e.handleKeydown), this.disposables.add(() => {
			Vt(L(this)), this.removeEventListener("pointerenter", e.handlePointerEnter), this.removeEventListener("pointerleave", e.handlePointerLeave), this.removeEventListener("focusin", e.handleFocusIn), this.removeEventListener("focusout", e.handleFocusOut), this.removeEventListener("keydown", e.handleKeydown), clearTimeout(e.tipTimer), e.groupTimer !== void 0 && clearTimeout(e.groupTimer), e.groupTimer = void 0;
		});
	}
	willUpdate(e) {
		On(L(this), e);
	}
	updated(e) {
		xn(L(this), e);
	}
	getNow() {
		return Dn(L(this));
	}
	renderImage() {
		return Ln(L(this));
	}
	render() {
		return qn(L(this));
	}
}, Gi = class extends Wi {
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
			converter: Ne
		},
		announceLevel: {
			attribute: "announce-level",
			reflect: !0
		},
		motion: { reflect: !0 },
		touchTargets: {
			attribute: "touch-targets",
			converter: Ne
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
}, Ki = class extends Gi {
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
r("avatar", "en", i);
var qi = class e extends Ki {
	static properties = {
		...Ki.properties,
		...Gi.properties
	};
	static development = !1;
	static features = h({ image: {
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
	static resolverTtl = ot;
	static createTheme(e) {
		return Dt(e);
	}
	static exportTokens(e) {
		return Ot(e);
	}
	static applyTokens = kt;
	static tokenDefaults = At();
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
		_.styles,
		jt,
		Mt,
		Nt,
		Pt
	];
	constructor() {
		super(), this.addEventListener("click", L(this).handleClick);
		try {
			L(this).internals = this.attachInternals();
		} catch {
			L(this).internals = void 0;
		}
	}
};
v("avatar", qi);
export { Fe as $, jr as A, M as B, Yr as C, Rr as D, Lr as E, G as F, St as G, N as H, Pn as I, Ot as J, Dt as K, In as L, Fn as M, Nn as N, Pr as O, Mn as P, D as Q, Qt as R, J as S, Fr as T, vt as U, bt as V, kt as W, Qe as X, I as Y, Ze as Z, ii as _, ri as a, Jr as b, Wr as c, Y as d, ni as f, ei as g, $r as h, Q as i, K as j, q as k, Zr as l, Xr as m, wi as n, Ur as o, Vr as p, At as q, Oi as r, Gr as s, qi as t, Hr as u, qr as v, zr as w, Br as x, ti as y, yt as z };
