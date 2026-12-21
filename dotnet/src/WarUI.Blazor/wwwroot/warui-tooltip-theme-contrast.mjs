import { n as e } from "./warui-tokens.mjs";
import { t } from "./warui-color.mjs";
import { t as n } from "./warui-palette.mjs";
import { t as r } from "./warui-brand.mjs";
import { i, n as a, r as o } from "./warui-palettes.mjs";
import { o as s } from "./warui-variants.mjs";
import { n as c } from "./warui-theme-input.mjs";
import { s as l } from "./warui-copy-theme-css.mjs";
// packages/components/dist/components/tooltip/tooltip-tokens.js
var u = (e, t, n, r, i, a) => ({
	name: `--war-tooltip-${e}`,
	category: t,
	affects: n,
	property: r,
	default: i,
	description: a
}), d = [
	u("background", "color", "paint", "background-color", "var(--war-color-on-surface)", "Bubble fill; follows the variant and theme."),
	u("color", "color", "paint", "color", "var(--war-color-surface)", "Bubble text colour."),
	u("accent", "color", "paint", "border-color", "transparent", "Accent from a palette; colours the border of default tooltips."),
	u("trigger-accent", "color", "paint", "text-decoration-color", "currentColor", "Underline colour of the trigger while a palette is set."),
	u("title-color", "color", "paint", "color", "inherit", "Colour of the title line."),
	u("border-color", "border", "paint", "border-color", "transparent", "Border colour and arrow outline; severity types set it."),
	u("arrow-border-color", "border", "paint", "background-color", "var(--war-tooltip-border-color)", "Arrow outline colour."),
	u("border-width", "border", "layout", "border-width", "var(--war-border-width, 1px)", "Border width."),
	u("radius", "radius", "paint", "border-radius", "var(--war-radius-sm)", "Corner radius; labels default to a pill."),
	u("padding-block", "spacing", "layout", "padding-block", "var(--war-space-xs)", "Block padding; size and density change it."),
	u("padding-inline", "spacing", "layout", "padding-inline", "var(--war-space-sm)", "Inline padding; size and density change it."),
	u("gap", "spacing", "layout", "inset", "8px", "Distance between trigger and bubble."),
	u("offset", "spacing", "layout", "inset", "0px", "Cross-axis offset from the trigger."),
	u("max-width", "layout", "layout", "max-inline-size", "22rem", "Inline size limit."),
	u("label-height", "layout", "layout", "min-block-size", "1.5rem", "Minimum height of a compact label."),
	u("min-target-size", "layout", "layout", "min-block-size", "1.5rem", "Smallest size of a button inside the bubble, also in compact density."),
	u("skeleton-inline-size", "layout", "layout", "min-inline-size", "9rem", "Reserved placeholder width."),
	u("skeleton-block-size", "layout", "layout", "min-block-size", "2.25rem", "Reserved placeholder height."),
	u("font-family", "typography", "layout", "font-family", "var(--war-font-family, inherit)", "Font family of the bubble."),
	u("font-size", "typography", "layout", "font-size", "var(--war-font-size-sm)", "Font size; size changes it."),
	u("font-weight", "typography", "layout", "font-weight", "inherit", "Font weight of the text."),
	u("line-height", "typography", "layout", "line-height", "var(--war-line-height-normal, 1.5)", "Line height."),
	u("title-weight", "typography", "layout", "font-weight", "var(--war-font-weight-semibold, 600)", "Font weight of the title line."),
	u("numeric", "typography", "layout", "font-variant-numeric", "tabular-nums", "Numeric style of the text (tabular figures by default)."),
	u("shadow", "elevation", "paint", "box-shadow", "none", "Elevation."),
	u("opacity", "color", "paint", "opacity", "1", "Surface opacity between 0.92 and 1."),
	u("blur", "elevation", "paint", "backdrop-filter", "0px", "Background blur radius."),
	u("z-index", "layout", "paint", "z-index", "var(--war-z-tooltip, 1600)", "Layer for local and portaled tooltips."),
	u("focus-ring-color", "focus", "paint", "outline-color", "var(--war-color-focus-ring, Highlight)", "Focus ring colour of controls inside the bubble."),
	u("focus-ring-width", "focus", "paint", "outline-width", "2px", "Focus ring width of controls inside the bubble."),
	u("hc-border-width", "high-contrast", "layout", "border-width", "2px", "Border width under theme=\"high-contrast\"."),
	u("hc-border-color", "high-contrast", "paint", "border-color", "var(--war-color-on-surface, CanvasText)", "Border colour under theme=\"high-contrast\".")
], f = d.map((e) => e.name);
// packages/components/dist/components/tooltip/tooltip-custom-theme.js
function p(e) {
	let i = r(e), a = { ...i.tokens }, o = a["--war-color-primary"], s = a["--war-color-on-primary"];
	o && (a["--war-tooltip-background"] = o), s && (a["--war-tooltip-color"] = s), a["--war-radius-md"] && (a["--war-tooltip-radius"] = a["--war-radius-md"]), a["--war-font-family"] && (a["--war-tooltip-font-family"] = a["--war-font-family"]), o && (a["--war-tooltip-focus-ring-color"] = o);
	let c = n[e.scheme ?? "light"].surface, l = [...i.contrast];
	if (o && s) {
		let e = Math.round((t(s, o) ?? 0) * 100) / 100;
		l.push({
			name: "tooltip text on tooltip surface",
			foreground: s,
			background: o,
			ratio: e,
			required: 4.5,
			pass: e >= 4.5
		});
		let n = Math.round((t(o, c) ?? 0) * 100) / 100;
		l.push({
			name: "tooltip surface on page",
			foreground: o,
			background: c,
			ratio: n,
			required: 3,
			pass: n >= 3
		});
	}
	return {
		tokens: a,
		contrast: l,
		ok: l.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(a).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function m(e) {
	return c(e);
}
function h(e) {
	if (e) {
		if (typeof e == "string") return i[e];
		if (Array.isArray(e)) try {
			return a("categorical", e);
		} catch {
			return;
		}
		return e;
	}
}
function g(e, n) {
	let r = {
		color: e[0] ?? "",
		ratio: 0
	};
	for (let i of e) {
		let e = Math.round((t(i, n) ?? 0) * 100) / 100;
		e > r.ratio && (r = {
			color: i,
			ratio: e
		});
	}
	return r;
}
function _(e, t = "light") {
	let r = h(e);
	if (!r) return;
	let i = n[t], a = g(r.colors, i["on-surface"]), o = g(r.colors, i.surface);
	return {
		kind: r.kind,
		colorBlindSafe: r.colorBlindSafe,
		accent: a.color,
		accentRatio: a.ratio,
		triggerAccent: o.color,
		triggerRatio: o.ratio,
		pass: a.ratio >= 3 && o.ratio >= 3
	};
}
function v(e, t = "light", n = 5) {
	let r = h(e);
	if (!r) throw RangeError("Unknown palette");
	let i = _(r, t);
	return {
		...o(r, Math.max(1, Math.min(32, Math.floor(n)))),
		"--war-tooltip-accent": i.accent,
		"--war-tooltip-trigger-accent": i.triggerAccent
	};
}
// packages/components/dist/components/tooltip/tooltip-theme-model.js
var y = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], b = [
	"normal",
	"compact",
	"comfortable",
	"spacious"
], x = [
	"open",
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
], S = [
	"trigger",
	"tooltip",
	"bubble",
	"header",
	"icon",
	"title",
	"shortcut",
	"image",
	"content",
	"status",
	"error",
	"more",
	"actions",
	"skeleton",
	"empty",
	"arrow",
	"print-hints",
	"field-help",
	"debug",
	"text-alternative",
	"announcer",
	"diagnostics"
], C = [
	"light",
	"dark",
	"high-contrast"
], w = (e) => C.find((t) => t === e?.trim().toLowerCase());
function T(e) {
	return l(e, (e) => {
		let t = w(e.getAttribute("data-war-theme"));
		if (t) return {
			scheme: t,
			source: "war"
		};
		let n = w(e.getAttribute("data-theme")) ?? (e.classList.contains("dark") ? "dark" : e.classList.contains("light") ? "light" : void 0);
		return n ? {
			scheme: n,
			source: "bridge"
		} : void 0;
	});
}
function E(e, t, n, r = !1) {
	let i = s(t, y, "auto");
	if (i !== "auto") return {
		scheme: i,
		source: "explicit"
	};
	let a = r ? void 0 : w(e.getAttribute("data-war-theme"));
	return a ? {
		scheme: a,
		source: "self"
	} : T(e) ?? {
		scheme: n ? "dark" : "light",
		source: "system"
	};
}
var D = {
	compact: "compact",
	normal: "comfortable",
	comfortable: "spacious",
	spacious: "spacious"
};
function O(e) {
	return l(e, (e) => {
		let t = e.getAttribute("data-war-density");
		return t === null ? void 0 : D[t];
	});
}
var k = /^--war-[a-z0-9-]+$/, A = /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;
function j(e) {
	if (typeof e != "string" && typeof e != "number") return;
	let t = String(e).trim();
	return t === "" || t.length > 300 || A.test(t) ? void 0 : t;
}
function M(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = j(r);
		k.test(n) && e !== void 0 && (t[n] = e);
	}
	return t;
}
// packages/components/dist/components/tooltip/tooltip-theme-contrast.js
function N(e = "light") {
	let r = n[e], i = e === "high-contrast", a = i ? 7 : 4.5, o = i ? 4.5 : 3, s = [
		[
			"bubble text on bubble",
			r.surface,
			r["on-surface"],
			a
		],
		[
			"bubble on page",
			r["on-surface"],
			r.surface,
			o
		],
		[
			"brand bubble text on brand",
			r["on-primary"],
			r.primary,
			a
		],
		[
			"focus ring on page",
			r["focus-ring"],
			r.surface,
			o
		]
	];
	return i && s.push([
		"border on page",
		r["on-surface"],
		r.surface,
		7
	]), s.map(([e, n, r, i]) => {
		let a = Math.round((t(n, r) ?? 0) * 100) / 100;
		return {
			name: e,
			foreground: n,
			background: r,
			ratio: a,
			required: i,
			pass: a >= i
		};
	});
}
function P(t = "light", n = ":root", r = {}) {
	let i = e(t, n).replace(/\n$/, ""), a = new Map(d.map((e) => [e.name, e.default]));
	for (let [e, t] of Object.entries(M(r.overrides))) a.set(e, t);
	let o = `${n} {\n${[...a].map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
	return `${r.contrast ? `/* Tooltip contrast, ${t} theme\n${N(t).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`).join("\n")}\n */\n` : ""}${i}\n${o}`;
}
export { x as a, M as c, p as d, m as f, f as g, d as h, S as i, O as l, v as m, P as n, y as o, _ as p, b as r, w as s, N as t, E as u };
