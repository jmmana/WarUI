import { r as e, t } from "./warui-palettes.mjs";
import { n } from "./warui-tokens.mjs";
import { t as r } from "./warui-brand.mjs";
import { t as i } from "./warui-palette.mjs";
// packages/components/dist/components/copy-button/copy-theming.js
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
	let e = i.light, t = i.dark, n = i["high-contrast"];
	return [
		`:host { ${_(e, "--_war-cb-")} }`,
		`:host([data-war-theme='light']), :host([data-theme='light']) { ${_(e, "--_war-cb-")} ${_(e, "--war-color-")} }`,
		`:host(:state(theme-light)) { ${_(e, "--_war-cb-")} }`,
		`:host([data-war-theme='dark']), :host([data-theme='dark']) { ${_(t, "--_war-cb-")} ${_(t, "--war-color-")} }`,
		`:host(:state(theme-dark)) { ${_(t, "--_war-cb-")} }`,
		`:host([data-war-theme='high-contrast']), :host([data-theme='high-contrast']) { ${_(n, "--_war-cb-")} ${_(n, "--war-color-")} }`,
		`:host(:state(theme-high-contrast)) { ${_(n, "--_war-cb-")} }`,
		`@media (prefers-color-scheme: dark) { :host(:not([data-war-theme]):not([data-theme]):not(:state(theme-light)):not(:state(theme-high-contrast))) { ${_(t, "--_war-cb-")} } }`
	].join("\n");
}
function y(e) {
	let t = r(e), n = { ...t.tokens };
	return e.radius !== void 0 && n["--war-radius-md"] && (n["--war-copy-button-radius"] = n["--war-radius-md"]), e.font !== void 0 && n["--war-font-family"] && (n["--war-copy-button-font-family"] = n["--war-font-family"]), n["--war-color-primary"] && (n["--war-copy-button-background"] = n["--war-color-primary"]), n["--war-color-on-primary"] && (n["--war-copy-button-foreground"] = n["--war-color-on-primary"]), n["--war-color-primary"] && (n["--war-copy-button-border"] = n["--war-color-primary"]), {
		tokens: n,
		contrast: t.contrast,
		ok: t.ok,
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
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
function x(n, r = 5) {
	let i = e(n, r), a = t(n, Math.max(r, 3));
	return a[0] && (i["--war-copy-button-status-accent"] = a[a.length - 1] ?? a[0]), (a[1] ?? a[0]) && (i["--war-copy-button-preview-color"] = a[Math.min(2, a.length - 1)] ?? a[0] ?? ""), i;
}
var S = /^--[a-z][a-z0-9-]*$/i, C = /[;{}<>]/;
function w(e, t) {
	let n = Object.entries(t).filter(([e, t]) => S.test(e) && typeof t == "string" && t.trim() !== "" && !C.test(t));
	return n.length ? `${e} {\n${n.map(([e, t]) => `  ${e}: ${t.trim()};`).join("\n")}\n}` : "";
}
function T(e) {
	if (e && e.trim()) return e.trim();
	let t = globalThis.litNonce;
	return typeof t == "string" && t.trim() ? t.trim() : void 0;
}
var E = /* @__PURE__ */ new WeakMap();
function D(e, t, n, r, i = {}) {
	let a = e instanceof Document ? e : e.ownerDocument, o = T(r);
	if (!i.forceStyleElement && "adoptedStyleSheets" in e && typeof CSSStyleSheet < "u" && typeof CSSStyleSheet.prototype.replaceSync == "function") {
		let r = E.get(e);
		r || (r = /* @__PURE__ */ new Map(), E.set(e, r));
		let i = r.get(t);
		return n.trim() ? (i || (i = new CSSStyleSheet(), r.set(t, i), e.adoptedStyleSheets = [...e.adoptedStyleSheets, i]), i.replaceSync(n), () => {
			i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r?.delete(t));
		}) : (i && (e.adoptedStyleSheets = e.adoptedStyleSheets.filter((e) => e !== i), r.delete(t)), () => {});
	}
	let s = e instanceof Document ? e.head ?? e.documentElement : e, c = `style[data-war-sheet="${t}"]`, l = s.querySelector(c);
	if (!n.trim()) return l?.remove(), () => {};
	let u = l ?? a.createElement("style");
	return u.setAttribute("data-war-sheet", t), o ? u.setAttribute("nonce", o) : u.removeAttribute("nonce"), u.textContent = n, l || s.append(u), () => {
		u.remove();
	};
}
var O = [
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
], k = class {
	target;
	written = {};
	options = {};
	ownedThemeAttr = !1;
	ownedDensityAttr = !1;
	constructor(e, t = {}) {
		this.target = e, this.apply(t);
	}
	get writtenTokens() {
		return { ...this.written };
	}
	apply(e) {
		this.options = { ...e }, e.theme ? (this.target.setAttribute("data-theme", e.theme), this.target.setAttribute("data-war-theme", e.theme), this.ownedThemeAttr = !0) : this.ownedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), e.density ? (this.target.setAttribute("data-war-density", e.density), this.ownedDensityAttr = !0) : this.ownedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1);
		let t = {};
		if (e.theme) {
			let n = i[e.theme], r = f(this.target, (e) => p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))), a = r ? i[r] : i.light;
			for (let [i, o] of Object.entries(n)) (e.theme !== r && o !== a[i] || !r && e.theme !== "light" && o !== a[i]) && (t[`--war-color-${i}`] = o);
		}
		if (e.brand) {
			let n = y(e.brand);
			Object.assign(t, n.tokens);
		}
		if (e.palette && Object.assign(t, x(e.palette)), e.tokens) for (let [n, r] of Object.entries(e.tokens)) S.test(n) && r.trim() !== "" && (t[n] = r.trim());
		let n = this.target.ownerDocument.defaultView, r = this.target.parentElement && n ? n.getComputedStyle(this.target.parentElement) : void 0;
		for (let e of Object.keys(this.written)) e in t || (this.target.style.removeProperty(e), delete this.written[e]);
		let a = {};
		for (let [e, n] of Object.entries(t)) {
			let t = r?.getPropertyValue(e).trim();
			t && t === n ? e in this.written && (this.target.style.removeProperty(e), delete this.written[e]) : this.written[e] !== n && (this.target.style.setProperty(e, n), this.written[e] = n, a[e] = n);
		}
		return a;
	}
	inheritTo(e) {
		return j(this.target, e, this.options.nonce);
	}
	dispose() {
		for (let e of Object.keys(this.written)) this.target.style.removeProperty(e);
		this.written = {}, this.ownedThemeAttr &&= (this.target.removeAttribute("data-theme"), this.target.removeAttribute("data-war-theme"), !1), this.ownedDensityAttr &&= (this.target.removeAttribute("data-war-density"), !1), this.options = {};
	}
}, A = 0;
function j(e, t, n) {
	let r = p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme")) ?? f(e, (e) => p(e.getAttribute("data-war-theme")) ?? p(e.getAttribute("data-theme"))), a = e.getAttribute("data-war-density") ?? e.getAttribute("data-density") ?? f(e, (e) => e.getAttribute("data-war-density") ?? e.getAttribute("data-density")), o = t.getAttribute("data-war-theme"), s = t.getAttribute("data-theme"), c = t.getAttribute("data-war-density");
	r && (t.setAttribute("data-war-theme", r), t.setAttribute("data-theme", r)), a && t.setAttribute("data-war-density", a);
	let l = {}, u = e.ownerDocument.defaultView, d = u ? u.getComputedStyle(e) : void 0, m = r ? i[r] : void 0;
	if (m) for (let [e, t] of Object.entries(m)) {
		let n = `--war-color-${e}`;
		l[n] = d?.getPropertyValue(n).trim() || t;
	}
	for (let e of O) {
		let t = d?.getPropertyValue(e).trim();
		t && (l[e] = t);
	}
	A += 1;
	let h = `p${A}`, g;
	if (Object.keys(l).length > 0) {
		t.setAttribute("data-war-portal", h);
		let e = w(`[data-war-portal="${h}"]`, l);
		g = D(t.ownerDocument, `war-portal-${h}`, e, n);
	}
	return () => {
		g?.(), t.removeAttribute("data-war-portal"), o === null ? t.removeAttribute("data-war-theme") : t.setAttribute("data-war-theme", o), s === null ? t.removeAttribute("data-theme") : t.setAttribute("data-theme", s), c === null ? t.removeAttribute("data-war-density") : t.setAttribute("data-war-density", c);
	};
}
function M(e = "light", t = ":root", r = {}) {
	let i = r.components ?? !0, a = r.contrast ?? !0, o = n(e, t, {
		components: !1,
		contrast: a
	});
	if (!i) return o;
	let s = l.filter((e) => e.default !== "").map((e) => `  ${e.name}: ${e.default};`), c = o.lastIndexOf("\n}");
	return c === -1 ? o : `${o.slice(0, c)}\n${s.join("\n")}${o.slice(c)}`;
}
export { m as _, a, v as c, M as d, j as f, b as g, x as h, s as i, l, f as m, o as n, k as o, g as p, c as r, D as s, u as t, y as u, w as v };
