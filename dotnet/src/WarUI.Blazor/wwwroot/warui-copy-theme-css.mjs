import { t as e } from "./warui-palette.mjs";
import { t } from "./warui-brand.mjs";
import { r as n, t as r } from "./warui-palettes.mjs";
// packages/components/dist/components/copy-button/copy-theme-tokens.js
var i = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], a = [
	"compact",
	"comfortable",
	"spacious"
], o = [
	"idle",
	"success",
	"error",
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
], s = [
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
], c = [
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
], l = c;
function u(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function d(e, t) {
	for (let n = u(e); n; n = u(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function f(e) {
	return e === "light" || e === "dark" || e === "high-contrast" ? e : void 0;
}
function p(e, t, n) {
	return t === "auto" ? (f(e.getAttribute("data-war-theme")) ?? f(e.getAttribute("data-theme"))) || (d(e, (e) => f(e.getAttribute("data-war-theme")) ?? f(e.getAttribute("data-theme"))) ?? (n ? "dark" : "light")) : t;
}
var m = {
	compact: "compact",
	normal: "comfortable",
	comfortable: "comfortable",
	spacious: "spacious"
};
function h(e) {
	return d(e, (e) => {
		let t = e.getAttribute("data-war-density") ?? e.getAttribute("data-density");
		return t === null ? void 0 : m[t];
	});
}
function g(e, t) {
	return Object.entries(e).map(([e, n]) => `${t}${e}: ${n};`).join(" ");
}
function _() {
	let t = e.light, n = e.dark, r = e["high-contrast"];
	return [
		`:host { ${g(t, "--_war-cb-")} }`,
		`:host([data-war-theme='light']), :host([data-theme='light']) { ${g(t, "--_war-cb-")} ${g(t, "--war-color-")} }`,
		`:host(:state(theme-light)) { ${g(t, "--_war-cb-")} }`,
		`:host([data-war-theme='dark']), :host([data-theme='dark']) { ${g(n, "--_war-cb-")} ${g(n, "--war-color-")} }`,
		`:host(:state(theme-dark)) { ${g(n, "--_war-cb-")} }`,
		`:host([data-war-theme='high-contrast']), :host([data-theme='high-contrast']) { ${g(r, "--_war-cb-")} ${g(r, "--war-color-")} }`,
		`:host(:state(theme-high-contrast)) { ${g(r, "--_war-cb-")} }`,
		`@media (prefers-color-scheme: dark) { :host(:not([data-war-theme]):not([data-theme]):not(:state(theme-light)):not(:state(theme-high-contrast))) { ${g(n, "--_war-cb-")} } }`
	].join("\n");
}
function v(e) {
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
function y(e) {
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
function b(e, t = 5) {
	let i = n(e, t), a = r(e, Math.max(t, 3));
	return a[0] && (i["--war-copy-button-status-accent"] = a[a.length - 1] ?? a[0]), (a[1] ?? a[0]) && (i["--war-copy-button-preview-color"] = a[Math.min(2, a.length - 1)] ?? a[0] ?? ""), i;
}
var x = /^--[a-z][a-z0-9-]*$/i, S = /[;{}<>]/;
function C(e, t) {
	let n = Object.entries(t).filter(([e, t]) => x.test(e) && typeof t == "string" && t.trim() !== "" && !S.test(t));
	return n.length ? `${e} {\n${n.map(([e, t]) => `  ${e}: ${t.trim()};`).join("\n")}\n}` : "";
}
export { C as a, b as c, p as d, a as f, c as g, i as h, _ as i, y as l, o as m, x as n, h as o, s as p, v as r, d as s, l as t, f as u };
