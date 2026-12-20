import { t as e } from "./warui-palette.mjs";
import { t } from "./warui-brand.mjs";
import { r as n, t as r } from "./warui-palettes.mjs";
import { n as i } from "./warui-tokens.mjs";
// packages/components/dist/components/copy-button/copy-theme-tokens.js
var a = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], o = [
	"compact",
	"comfortable",
	"spacious"
], s = [
	"idle",
	"success",
	"error",
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
], c = [
	"base",
	"header",
	"start",
	"copy-icon",
	"icon",
	"error-icon",
	"spinner",
	"label",
	"hint",
	"count",
	"end",
	"tooltip",
	"preview",
	"manual",
	"reason",
	"empty",
	"status"
], l = [
	{
		name: "--war-copy-button-background",
		default: "",
		description: "Custom background; overrides the tone and appearance fill."
	},
	{
		name: "--war-copy-button-foreground",
		default: "",
		description: "Custom foreground; overrides the tone and appearance text."
	},
	{
		name: "--war-copy-button-border",
		default: "",
		description: "Custom border colour; overrides the tone and appearance stroke."
	},
	{
		name: "--war-copy-button-border-width",
		default: "var(--war-border-width)",
		description: "Border width; doubled in high-contrast theme."
	},
	{
		name: "--war-copy-button-radius",
		default: "var(--war-radius-md)",
		description: "Corner radius; overrides the shape attribute."
	},
	{
		name: "--war-copy-button-padding-inline",
		default: "var(--war-control-padding-inline, var(--war-space-md))",
		description: "Inline padding; density adjusts it."
	},
	{
		name: "--war-copy-button-padding-block",
		default: "var(--war-space-xs)",
		description: "Block padding; density adjusts it."
	},
	{
		name: "--war-copy-button-gap",
		default: "var(--war-space-xs)",
		description: "Space between icon, label, hint and counter; density adjusts it."
	},
	{
		name: "--war-copy-button-min-block-size",
		default: "var(--war-control-block-size)",
		description: "Minimum button block size; size and coarse pointers adjust it."
	},
	{
		name: "--war-copy-button-font-family",
		default: "var(--war-font-family)",
		description: "Font family of the button label and controls."
	},
	{
		name: "--war-copy-button-font-size",
		default: "var(--war-font-size-md)",
		description: "Font size; size and fontScale adjust it."
	},
	{
		name: "--war-copy-button-font-weight",
		default: "var(--war-font-weight-semibold)",
		description: "Font weight of the button label."
	},
	{
		name: "--war-copy-button-numeric",
		default: "tabular-nums",
		description: "Numeric figure style (`font-variant-numeric`) for counters and numbers."
	},
	{
		name: "--war-copy-button-shadow",
		default: "var(--war-elevation-none, none)",
		description: "Button elevation shadow."
	},
	{
		name: "--war-copy-button-tooltip-background",
		default: "var(--war-color-on-surface)",
		description: "Tooltip background colour."
	},
	{
		name: "--war-copy-button-tooltip-foreground",
		default: "var(--war-color-surface)",
		description: "Tooltip text colour."
	},
	{
		name: "--war-copy-button-tooltip-radius",
		default: "var(--war-radius-md)",
		description: "Tooltip corner radius."
	},
	{
		name: "--war-copy-button-tooltip-shadow",
		default: "var(--war-elevation-sm, none)",
		description: "Tooltip elevation shadow."
	},
	{
		name: "--war-copy-button-overlay-offset",
		default: "var(--war-space-xs)",
		description: "Distance of `overlay` from the corner of the parent."
	},
	{
		name: "--war-copy-button-adornment-offset",
		default: "var(--war-space-xs)",
		description: "Distance of `adornment` from the end of the field."
	},
	{
		name: "--war-copy-button-hint-max-size",
		default: "8ch",
		description: "Maximum width of `hint` before ellipsis truncation."
	},
	{
		name: "--war-copy-button-animation-duration",
		default: "var(--war-duration-slow)",
		description: "Length of the pulse/draw animation."
	},
	{
		name: "--war-copy-button-preview-font-family",
		default: "var(--war-font-mono, monospace)",
		description: "Font family of the copied text preview."
	},
	{
		name: "--war-copy-button-preview-color",
		default: "currentColor",
		description: "Text colour of the copied preview; can bind to palette tokens."
	},
	{
		name: "--war-copy-button-status-accent",
		default: "var(--war-color-primary)",
		description: "Accent colour for status indicators; can bind to palette tokens."
	},
	{
		name: "--war-copy-toast-background",
		default: "var(--war-color-on-surface)",
		description: "Toast background (toasts live in the page, not the shadow root)."
	},
	{
		name: "--war-copy-toast-foreground",
		default: "var(--war-color-surface)",
		description: "Toast text colour."
	},
	{
		name: "--war-copy-toast-radius",
		default: "var(--war-radius-md)",
		description: "Toast corner radius."
	}
], u = l;
function d(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function f(e, t) {
	for (let n = d(e); n; n = d(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function p(e) {
	return e === "light" || e === "dark" || e === "high-contrast" ? e : void 0;
}
function m(e, t, n) {
	return t === "auto" ? (p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))) || (f(e, (e) => p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))) ?? (n ? "dark" : "light")) : t;
}
var h = {
	compact: "compact",
	normal: "comfortable",
	comfortable: "comfortable",
	spacious: "spacious"
};
function g(e) {
	return f(e, (e) => {
		let t = e.getAttribute("data-war-density") ?? e.getAttribute("data-density");
		return t === null ? void 0 : h[t];
	});
}
function _(e, t) {
	return Object.entries(e).map(([e, n]) => `${t}${e}: ${n};`).join(" ");
}
function v() {
	let t = e.light, n = e.dark, r = e["high-contrast"];
	return [
		`:host { ${_(t, "--_war-cb-")} }`,
		`:host([data-war-theme='light']), :host([data-theme='light']) { ${_(t, "--_war-cb-")} ${_(t, "--war-color-")} }`,
		`:host(:state(theme-light)) { ${_(t, "--_war-cb-")} }`,
		`:host([data-war-theme='dark']), :host([data-theme='dark']) { ${_(n, "--_war-cb-")} ${_(n, "--war-color-")} }`,
		`:host(:state(theme-dark)) { ${_(n, "--_war-cb-")} }`,
		`:host([data-war-theme='high-contrast']), :host([data-theme='high-contrast']) { ${_(r, "--_war-cb-")} ${_(r, "--war-color-")} }`,
		`:host(:state(theme-high-contrast)) { ${_(r, "--_war-cb-")} }`,
		`@media (prefers-color-scheme: dark) { :host(:not([data-war-theme]):not([data-theme]):not(:state(theme-light)):not(:state(theme-high-contrast))) { ${_(n, "--_war-cb-")} } }`
	].join("\n");
}
function y(e) {
	let n = t(e), r = { ...n.tokens };
	return e.radius !== void 0 && r["--war-radius-md"] && (r["--war-copy-button-radius"] = r["--war-radius-md"]), e.font !== void 0 && r["--war-font-family"] && (r["--war-copy-button-font-family"] = r["--war-font-family"]), r["--war-color-primary"] && (r["--war-copy-button-background"] = r["--war-color-primary"]), r["--war-color-on-primary"] && (r["--war-copy-button-foreground"] = r["--war-color-on-primary"]), r["--war-color-primary"] && (r["--war-copy-button-border"] = r["--war-color-primary"]), {
		tokens: r,
		contrast: n.contrast,
		ok: n.ok,
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(r).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function b(e) {
	if (!e) return;
	if (typeof e == "object") return e;
	let t = e.trim();
	if (t) {
		if (t.startsWith("{")) try {
			let e = JSON.parse(t);
			if (typeof e.color == "string") return e;
		} catch {
			return;
		}
		else return { color: t };
	}
}
function x(e, t = 5) {
	let i = n(e, t), a = r(e, Math.max(t, 3));
	return a[0] && (i["--war-copy-button-status-accent"] = a[a.length - 1] ?? a[0]), (a[1] ?? a[0]) && (i["--war-copy-button-preview-color"] = a[Math.min(2, a.length - 1)] ?? a[0] ?? ""), i;
}
var S = /^--[a-z][a-z0-9-]*$/i, C = /[;{}<>]/;
function w(e, t) {
	let n = Object.entries(t).filter(([e, t]) => S.test(e) && typeof t == "string" && t.trim() !== "" && !C.test(t));
	return n.length ? `${e} {\n${n.map(([e, t]) => `  ${e}: ${t.trim()};`).join("\n")}\n}` : "";
}
// packages/components/dist/components/copy-button/copy-theme-portal.js
var T = 0;
function E(e, t, n) {
	let { portalTokens: r, prevTheme: i, prevDataTheme: a, prevDensity: o } = D(e, t);
	T += 1;
	let s = `p${T}`, c;
	if (Object.keys(r).length > 0) {
		t.setAttribute("data-war-portal", s);
		let e = w(`[data-war-portal="${s}"]`, r);
		c = j(t.ownerDocument, `war-portal-${s}`, e, n);
	}
	return () => {
		c?.(), t.removeAttribute("data-war-portal"), i === null ? t.removeAttribute("data-war-theme") : t.setAttribute("data-war-theme", i), a === null ? t.removeAttribute("data-theme") : t.setAttribute("data-theme", a), o === null ? t.removeAttribute("data-war-density") : t.setAttribute("data-war-density", o);
	};
}
function D(t, n) {
	let r = p(t.getAttribute("data-war-theme")) ?? p(t.getAttribute("data-theme")) ?? f(t, (e) => p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))), i = t.getAttribute("data-war-density") ?? t.getAttribute("data-density") ?? f(t, (e) => e.getAttribute("data-war-density") ?? e.getAttribute("data-density")), a = n.getAttribute("data-war-theme"), o = n.getAttribute("data-theme"), s = n.getAttribute("data-war-density");
	r && (n.setAttribute("data-war-theme", r), n.setAttribute("data-theme", r)), i && n.setAttribute("data-war-density", i);
	let c = {}, l = t.ownerDocument.defaultView, u = l ? l.getComputedStyle(t) : void 0, d = r ? e[r] : void 0;
	if (d) for (let [e, t] of Object.entries(d)) {
		let n = `--war-color-${e}`;
		c[n] = u?.getPropertyValue(n).trim() || t;
	}
	for (let e of P) {
		let t = u?.getPropertyValue(e).trim();
		t && (c[e] = t);
	}
	return {
		portalTokens: c,
		prevTheme: a,
		prevDataTheme: o,
		prevDensity: s
	};
}
function O(e = "light", t = ":root", n = {}) {
	let r = n.components ?? !0, a = n.contrast ?? !0, o = i(e, t, {
		components: !1,
		contrast: a
	});
	if (!r) return o;
	let s = l.filter((e) => e.default !== "").map((e) => `  ${e.name}: ${e.default};`), c = o.lastIndexOf("\n}");
	return c === -1 ? o : `${o.slice(0, c)}\n${s.join("\n")}${o.slice(c)}`;
}
// packages/components/dist/components/copy-button/copy-theme-nonce.js
function k(e) {
	if (e && e.trim()) return e.trim();
	let t = globalThis.litNonce;
	return typeof t == "string" && t.trim() ? t.trim() : void 0;
}
var A = /* @__PURE__ */ new WeakMap();
function j(e, t, n, r, i = {}) {
	let a = e instanceof Document ? e : e.ownerDocument, o = k(r);
	return !i.forceStyleElement && "adoptedStyleSheets" in e && typeof CSSStyleSheet < "u" && typeof CSSStyleSheet.prototype.replaceSync == "function" ? M(e, t, n) : N(e, a, t, n, o);
}
function M(e, t, n) {
	let r = A.get(e);
	r || (r = /* @__PURE__ */ new Map(), A.set(e, r));
	let i = r.get(t);
	return n.trim() ? (i || (i = new CSSStyleSheet(), r.set(t, i), e.adoptedStyleSheets = [...e.adoptedStyleSheets, i]), i.replaceSync(n), () => {
		i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r?.delete(t));
	}) : (i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r.delete(t)), () => {});
}
function N(e, t, n, r, i) {
	let a = e instanceof Document ? e.head ?? e.documentElement : e, o = `style[data-war-sheet="${n}"]`, s = a.querySelector(o);
	if (!r.trim()) return s?.remove(), () => {};
	let c = s ?? t.createElement("style");
	return c.setAttribute("data-war-sheet", n), i ? c.setAttribute("nonce", i) : c.removeAttribute("nonce"), c.textContent = r, s || a.append(c), () => {
		c.remove();
	};
}
var P = [
	"--war-color-surface",
	"--war-color-on-surface",
	"--war-color-primary",
	"--war-color-on-primary",
	"--war-color-border",
	"--war-copy-toast-background",
	"--war-copy-toast-foreground",
	"--war-copy-toast-radius",
	"--war-radius-md",
	"--war-font-family"
], F = class {
	target;
	written = {};
	options = {};
	isOwnedThemeAttr = !1;
	isOwnedDensityAttr = !1;
	constructor(e, t = {}) {
		this.target = e, this.apply(t);
	}
	get writtenTokens() {
		return { ...this.written };
	}
	apply(e) {
		let t = this.computeDesired(e);
		if (e.brand) {
			let n = y(e.brand);
			Object.assign(t, n.tokens);
		}
		if (e.palette && Object.assign(t, x(e.palette)), e.tokens) for (let [n, r] of Object.entries(e.tokens)) S.test(n) && r.trim() !== "" && (t[n] = r.trim());
		let n = this.target.ownerDocument.defaultView, r = this.target.parentElement && n ? n.getComputedStyle(this.target.parentElement) : void 0;
		for (let e of Object.keys(this.written)) e in t || (this.target.style.removeProperty(e), delete this.written[e]);
		let i = {};
		for (let [e, n] of Object.entries(t)) {
			let t = r?.getPropertyValue(e).trim();
			t && t === n ? e in this.written && (this.target.style.removeProperty(e), delete this.written[e]) : this.written[e] !== n && (this.target.style.setProperty(e, n), this.written[e] = n, i[e] = n);
		}
		return i;
	}
	computeDesired(t) {
		this.options = { ...t }, t.theme ? (this.target.setAttribute("data-theme", t.theme), this.target.setAttribute("data-war-theme", t.theme), this.isOwnedThemeAttr = !0) : this.isOwnedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), t.density ? (this.target.setAttribute("data-war-density", t.density), this.isOwnedDensityAttr = !0) : this.isOwnedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1);
		let n = {};
		if (t.theme) {
			let r = e[t.theme], i = f(this.target, (e) => p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))), a = i ? e[i] : e.light;
			for (let [e, o] of Object.entries(r)) (t.theme !== i && o !== a[e] || !i && t.theme !== "light" && o !== a[e]) && (n[`--war-color-${e}`] = o);
		}
		return n;
	}
	inheritTo(e) {
		return E(this.target, e, this.options.nonce);
	}
	dispose() {
		for (let e of Object.keys(this.written)) this.target.style.removeProperty(e);
		this.written = {}, this.isOwnedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), this.isOwnedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1), this.options = {};
	}
};
export { a as _, u as a, w as c, x as d, b as f, s as g, c as h, O as i, g as l, o as m, j as n, y as o, m as p, E as r, v as s, F as t, f as u, l as v };
