import { t as e } from "./warui-color.mjs";
import { t } from "./warui-palette.mjs";
// ../gemini-lote3/packages/themes/dist/tokens/badge.js
var n = [
	{
		name: "--war-badge-background",
		default: "",
		description: "Background; follows the variant and appearance."
	},
	{
		name: "--war-badge-foreground",
		default: "",
		description: "Text colour; follows the variant and appearance."
	},
	{
		name: "--war-badge-border",
		default: "",
		description: "Border colour."
	},
	{
		name: "--war-badge-border-width",
		default: "var(--war-border-width)",
		description: "Border width."
	},
	{
		name: "--war-badge-radius",
		default: "var(--war-radius-md)",
		description: "Corner radius (pill and circle default to the full radius)."
	},
	{
		name: "--war-badge-padding-inline",
		default: "var(--war-space-sm)",
		description: "Inline padding; density changes it."
	},
	{
		name: "--war-badge-gap",
		default: "var(--war-space-xs)",
		description: "Space between icon, status and text."
	},
	{
		name: "--war-badge-font-family",
		default: "var(--war-font-family)",
		description: "Font family of the text."
	},
	{
		name: "--war-badge-font-size",
		default: "var(--war-font-size-sm)",
		description: "Font size; size changes it."
	},
	{
		name: "--war-badge-font-weight",
		default: "var(--war-font-weight-semibold)",
		description: "Font weight."
	},
	{
		name: "--war-badge-numeric",
		default: "tabular-nums",
		description: "Numeric style of the text (font-variant-numeric)."
	},
	{
		name: "--war-badge-shadow",
		default: "none",
		description: "Elevation; overrides the elevation attribute."
	}
];
function r(e) {
	if (!Number.isFinite(e)) throw RangeError("fontScale needs a finite number.");
	let t = Math.min(3, Math.max(.5, e));
	return Object.fromEntries(Object.entries({
		xs: .75,
		sm: .875,
		md: 1,
		lg: 1.25
	}).map(([e, n]) => [`--war-font-size-${e}`, `${Math.round(n * t * 1e3) / 1e3}rem`]));
}
// ../gemini-lote3/packages/themes/dist/tokens/index.js
var i = {
	"font-family": "system-ui, sans-serif",
	"font-size-xs": "0.75rem",
	"font-size-sm": "0.875rem",
	"font-size-md": "1rem",
	"font-size-lg": "1.25rem",
	"font-weight-normal": "400",
	"font-weight-semibold": "600",
	"line-height-normal": "1.5",
	"space-2xs": "0.125rem",
	"space-xs": "0.25rem",
	"space-sm": "0.5rem",
	"space-md": "0.75rem",
	"space-lg": "1rem",
	"space-xl": "1.5rem",
	"radius-sm": "0.25rem",
	"radius-md": "0.5rem",
	"radius-lg": "0.75rem",
	"radius-full": "9999px",
	"indicator-size-xs": "0.5rem",
	"indicator-size-sm": "0.75rem",
	"indicator-size-md": "1rem",
	"indicator-size-lg": "1.5rem",
	"indicator-size-xl": "2rem",
	"border-width": "1px",
	"focus-width": "2px",
	"elevation-none": "none",
	"elevation-sm": "0 1px 3px var(--war-color-border)",
	"elevation-md": "0 2px 8px var(--war-color-border)",
	"duration-fast": "120ms",
	"duration-normal": "200ms",
	"duration-slow": "320ms",
	"easing-standard": "ease-in-out",
	"easing-enter": "ease-out",
	"z-base": "0",
	"z-dropdown": "100",
	"z-overlay": "200",
	"z-dialog": "300",
	"z-toast": "400"
}, a = {
	compact: {
		"control-block-size": "1.75rem",
		"control-padding-inline": "0.5rem"
	},
	normal: {
		"control-block-size": "2.25rem",
		"control-padding-inline": "0.75rem"
	},
	comfortable: {
		"control-block-size": "2.75rem",
		"control-padding-inline": "1rem"
	}
};
function o(e = "light", r = ":root", o = {}) {
	let s = t[e];
	if (!s) throw RangeError(`Unknown theme: ${String(e)}`);
	if (!/^[\w\s.#:\[\]="'>*-]+$/.test(r)) throw TypeError(`Invalid scope selector: ${r}`);
	let l = [...Object.entries(i), ...Object.entries(a.normal)].map(([e, t]) => `  --war-${e}: ${t};`);
	l.push(...Object.entries(s).map(([e, t]) => `  --war-color-${e}: ${t};`)), o.components && l.push(...n.filter((e) => e.default !== "").map((e) => `  ${e.name}: ${e.default};`));
	let u = `${r} {\n${l.join("\n")}\n}\n`;
	return o.contrast ? `/* Contrast of the ${e} theme\n${c(e).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`).join("\n")}\n */\n${u}` : u;
}
var s = [
	"primary",
	"secondary",
	"neutral",
	"danger",
	"warning",
	"success",
	"info"
];
function c(n = "light") {
	let r = t[n];
	if (!r) throw RangeError(`Unknown theme: ${String(n)}`);
	let i = n === "high-contrast" ? 7 : 4.5;
	return [
		[
			"on-surface on surface",
			"on-surface",
			"surface"
		],
		...s.flatMap((e) => [[
			`on-${e} on ${e}`,
			`on-${e}`,
			e
		]]),
		...s.filter((e) => `${e}-container` in r).map((e) => [
			`on-${e}-container on ${e}-container`,
			`on-${e}-container`,
			`${e}-container`
		])
	].map(([t, n, a]) => {
		let o = e(r[n] ?? "", r[a] ?? "") ?? 0;
		return {
			name: t,
			ratio: o,
			required: i,
			pass: o >= i
		};
	});
}
export { r as i, o as n, i as r, c as t };
