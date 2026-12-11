import { t as e } from "./warui-rolldown-runtime.mjs";
import { a as t, i as n, n as r, r as i, t as a } from "./warui-palettes.mjs";
import { i as o, n as s, t as c } from "./warui-tokens.mjs";
import { n as l, t as u } from "./warui-brand.mjs";
import { d } from "./warui-lit.mjs";
// packages/components/dist/components/slider/slider-theme.js
var f = /* @__PURE__ */ e({
	SLIDER_DENSITIES: () => m,
	SLIDER_PARTS: () => g,
	SLIDER_STATES: () => h,
	SLIDER_THEMES: () => p,
	SLIDER_TOKENS: () => _,
	WarSliderThemeProvider: () => P,
	buildSliderThemeStyles: () => L,
	createSliderTheme: () => D,
	createSliderThemeProvider: () => F,
	defineSliderPalette: () => x,
	exportSliderTokens: () => O,
	inheritedSliderDensity: () => N,
	isValidSliderTokenName: () => w,
	isValidSliderTokenValue: () => T,
	pickReadableOnColor: () => E,
	resolveSliderTheme: () => M,
	sliderColorScale: () => b,
	sliderFontScale: () => C,
	sliderPaletteTokens: () => S,
	sliderPalettes: () => y,
	sliderTokens: () => v
}), p = [
	"light",
	"dark",
	"auto",
	"high-contrast"
], m = [
	"default",
	"compact",
	"comfortable",
	"spacious"
], h = [
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty",
	"pressed",
	"dragging",
	"readonly",
	"invalid"
], g = /* @__PURE__ */ "base.header.label.timezone.step-hint.value.control-row.mute-button.start-icon.end-icon.decrement-button.increment-button.track.rail.buffered.buffered-range.zones.zone.fill.chapters.chapter.marks.mark.markers.marker.marker-label.pending-marker.thumb.bubble.tooltip.empty.readout.ticks.tick.tick-label.zone-labels.zone-label.end-labels.min-label.max-label.histogram.histogram-bar.preview.preview-item.effect-preview.stops.stop.rating-stops.rating-stop.rating-clear.zoom-controls.zoom-fit.zoom-reset.speed-presets.speed-preset.speed-pause.speed-reset.speed-preview.reset-button.presets.preset.validation-error.warning.warning-confirm.loader.loading-status.error.retry-button.submit-status.pending-status.schedule-status.schedule-cancel.link-status.keyboard-alternatives.alt-min.alt-decrement.alt-increment.alt-max.alt-hold-confirm.alt-tooltip.keymap.text-alternative.print-summary.debug.reason.popover-trigger.popover-panel.popover-close.popover-apply.compare.compare-before.compare-after.compare-before-label.compare-after-label.compare-divider.arc.arc-rail.arc-fill.arc-readout".split("."), _ = [
	{
		name: "--war-slider-track-color",
		category: "colour",
		default: "var(--war-color-border)",
		description: "Background colour of the track rail."
	},
	{
		name: "--war-slider-track-hover-color",
		category: "colour",
		default: "var(--war-color-border)",
		description: "Background colour of the track rail on hover."
	},
	{
		name: "--war-slider-fill-color",
		category: "colour",
		default: "var(--war-color-primary)",
		description: "Background colour of the active fill bar."
	},
	{
		name: "--war-slider-fill-gradient",
		category: "colour",
		default: "",
		description: "Optional gradient override for the active fill bar."
	},
	{
		name: "--war-slider-fill-hover-color",
		category: "colour",
		default: "var(--war-color-primary)",
		description: "Active fill colour while hovered."
	},
	{
		name: "--war-slider-fill-active-color",
		category: "colour",
		default: "var(--war-color-primary)",
		description: "Active fill colour while pressed or dragging."
	},
	{
		name: "--war-slider-thumb-color",
		category: "colour",
		default: "var(--war-color-surface)",
		description: "Fill colour of the thumb."
	},
	{
		name: "--war-slider-thumb-border",
		category: "colour",
		default: "var(--war-color-primary)",
		description: "Border colour of the thumb."
	},
	{
		name: "--war-slider-focus-ring",
		category: "colour",
		default: "var(--war-color-focus-ring)",
		description: "Focus ring colour when focused via keyboard."
	},
	{
		name: "--war-slider-hover-ring",
		category: "colour",
		default: "color-mix(in srgb, var(--war-color-focus-ring) 20%, transparent)",
		description: "Halo colour around the thumb on hover or press."
	},
	{
		name: "--war-slider-bubble-bg",
		category: "colour",
		default: "var(--war-color-surface)",
		description: "Background colour of the floating value tooltip bubble."
	},
	{
		name: "--war-slider-bubble-text",
		category: "colour",
		default: "var(--war-color-on-surface)",
		description: "Text colour of the floating value tooltip bubble."
	},
	{
		name: "--war-slider-bubble-border",
		category: "colour",
		default: "var(--war-color-border)",
		description: "Border colour of the floating value tooltip bubble."
	},
	{
		name: "--war-slider-mark-color",
		category: "colour",
		default: "var(--war-color-neutral)",
		description: "Tick and mark colour along the track."
	},
	{
		name: "--war-slider-track-tint",
		category: "colour",
		default: "var(--war-color-primary)",
		description: "Tint colour for the opacity track preset."
	},
	{
		name: "--war-slider-label-color",
		category: "colour",
		default: "var(--war-color-on-surface)",
		description: "Text colour of the slider label."
	},
	{
		name: "--war-slider-value-color",
		category: "colour",
		default: "var(--war-color-secondary)",
		description: "Text colour of the value readout."
	},
	{
		name: "--war-slider-track-size",
		category: "spacing",
		default: "var(--war-space-sm)",
		description: "Thickness of the track rail."
	},
	{
		name: "--war-slider-thumb-size",
		category: "spacing",
		default: "var(--war-indicator-size-md)",
		description: "Diameter of the slider thumb."
	},
	{
		name: "--war-slider-gap",
		category: "spacing",
		default: "var(--war-space-xs)",
		description: "Vertical gap between header, track, and auxiliary rows."
	},
	{
		name: "--war-slider-padding-inline",
		category: "spacing",
		default: "0",
		description: "Inline padding of the slider base container."
	},
	{
		name: "--war-slider-vertical-size",
		category: "spacing",
		default: "180px",
		description: "Block size of a vertical slider."
	},
	{
		name: "--war-slider-arc-size",
		category: "spacing",
		default: "160px",
		description: "Diameter of an arc or circular slider."
	},
	{
		name: "--war-slider-track-radius",
		category: "radius",
		default: "var(--war-radius-full)",
		description: "Corner radius of the track rail and fill."
	},
	{
		name: "--war-slider-thumb-radius",
		category: "radius",
		default: "var(--war-radius-full)",
		description: "Corner radius of the circular thumb."
	},
	{
		name: "--war-slider-bubble-radius",
		category: "radius",
		default: "var(--war-radius-sm)",
		description: "Corner radius of the floating tooltip bubble."
	},
	{
		name: "--war-slider-track-border",
		category: "border",
		default: "none",
		description: "Optional border shorthand around the track rail."
	},
	{
		name: "--war-slider-border-width",
		category: "border",
		default: "var(--war-border-width)",
		description: "Base border width for slider panels, buttons, and tooltips."
	},
	{
		name: "--war-slider-thumb-border-width",
		category: "border",
		default: "calc(var(--war-border-width) * 2)",
		description: "Border thickness of the slider thumb."
	},
	{
		name: "--war-slider-font-family",
		category: "typography",
		default: "var(--war-font-family)",
		description: "Font family used throughout the slider."
	},
	{
		name: "--war-slider-font-size",
		category: "typography",
		default: "var(--war-font-size-sm)",
		description: "Base font size for slider header and controls."
	},
	{
		name: "--war-slider-label-font-weight",
		category: "typography",
		default: "var(--war-font-weight-semibold)",
		description: "Font weight of the slider label."
	},
	{
		name: "--war-slider-value-font-size",
		category: "typography",
		default: "var(--war-font-size-sm)",
		description: "Font size of the value text."
	},
	{
		name: "--war-slider-numeric",
		category: "typography",
		default: "tabular-nums",
		description: "Numeric glyph style (`font-variant-numeric`)."
	},
	{
		name: "--war-slider-thumb-shadow",
		category: "elevation",
		default: "var(--war-elevation-none)",
		description: "Resting elevation shadow on the slider thumb."
	},
	{
		name: "--war-slider-bubble-shadow",
		category: "elevation",
		default: "var(--war-elevation-sm)",
		description: "Elevation shadow on the floating value bubble."
	},
	{
		name: "--war-slider-popover-shadow",
		category: "elevation",
		default: "var(--war-elevation-md)",
		description: "Elevation shadow on the floating popover dialog."
	}
], v = _, y = n, b = a, x = r, S = i, C = o;
function w(e) {
	return /^--[a-zA-Z0-9_-]+$/.test(e.trim());
}
function T(e) {
	let t = e.trim();
	return !(!t || /[;{}]/.test(t) || /javascript:|expression\s*\(/i.test(t));
}
function E(e, n = "light") {
	let r = l[n]["on-surface"], i = l[n].surface;
	return (t(e, r) ?? 0) >= (t(e, i) ?? 0) ? r : i;
}
function D(e) {
	let t = u(e), n = {
		...t.tokens,
		"--war-slider-fill-color": t.tokens["--war-color-primary"] ?? "",
		"--war-slider-thumb-border": t.tokens["--war-color-primary"] ?? "",
		"--war-slider-focus-ring": t.tokens["--war-color-focus-ring"] ?? ""
	};
	return t.tokens["--war-radius-md"] && (n["--war-slider-track-radius"] = t.tokens["--war-radius-md"], n["--war-slider-bubble-radius"] = t.tokens["--war-radius-md"]), {
		tokens: n,
		contrast: t.contrast,
		ok: t.ok,
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function O(e = "light", t = ":root", n = {}) {
	let r = n.components !== !1, i = n.contrast !== !1, a = s(e, t, {
		components: !1,
		contrast: !1
	}), o = [];
	if (r) for (let e of _) e.default && o.push(`  ${e.name}: ${e.default};`);
	if (n.extraTokens) for (let [e, t] of Object.entries(n.extraTokens)) w(e) && T(t) && o.push(`  ${e}: ${t};`);
	let l = a;
	if (o.length > 0) {
		let e = l.lastIndexOf("}");
		e !== -1 && (l = `${l.slice(0, e)}${o.join("\n")}\n}\n`);
	}
	if (!i) return l;
	let u = c(e).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`), d = (n.extraContrast ?? []).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`);
	return `/* Contrast of the ${e} theme\n${[...u, ...d].join("\n")}\n */\n${l}`;
}
function k(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function A(e, t) {
	for (let n = k(e); n; n = k(n)) {
		if (n.nodeType !== 1) continue;
		let e = t(n);
		if (e !== void 0) return e;
	}
}
function j(e) {
	return e === "light" || e === "dark" || e === "high-contrast" ? e : void 0;
}
function M(e, t, n) {
	return t === "auto" ? A(e, (e) => j(e.getAttribute("data-war-theme")) ?? j(e.getAttribute("data-theme"))) ?? (n ? "dark" : "light") : t;
}
function N(e) {
	let t = {
		compact: "compact",
		normal: "comfortable",
		comfortable: "comfortable",
		spacious: "spacious"
	};
	return A(e, (e) => {
		let n = e.getAttribute("data-war-density") ?? e.getAttribute("data-density");
		return n === null ? void 0 : t[n];
	});
}
var P = class {
	element;
	options;
	appliedTokens = /* @__PURE__ */ new Map();
	portals = /* @__PURE__ */ new Set();
	portalTokens = /* @__PURE__ */ new Map();
	constructor(e = {}, t) {
		let n = e.element?.ownerDocument ?? t ?? globalThis.document;
		this.element = e.element ?? n.createElement("div"), this.options = { ...e }, this.apply();
	}
	update(e) {
		this.options = {
			...this.options,
			...e
		}, this.apply();
	}
	getAppliedTokens() {
		return Object.fromEntries(this.appliedTokens.entries());
	}
	attachPortal(e) {
		return this.portals.add(e), this.syncTarget(e, this.computeTargetState()), () => {
			this.detachPortal(e);
		};
	}
	detachPortal(e) {
		this.portals.delete(e);
		let t = this.portalTokens.get(e);
		if (t) {
			for (let n of t.keys()) e.style.removeProperty(n);
			this.portalTokens.delete(e);
		}
		e.removeAttribute("data-war-theme"), e.removeAttribute("data-theme"), e.removeAttribute("data-war-density");
	}
	dispose() {
		for (let e of [...this.portals]) this.detachPortal(e);
		for (let e of this.appliedTokens.keys()) this.element.style.removeProperty(e);
		this.appliedTokens.clear(), this.element.removeAttribute("data-war-theme"), this.element.removeAttribute("data-theme"), this.element.removeAttribute("data-war-density");
	}
	computeTargetState() {
		let e = this.options.theme ?? "auto", t = {};
		if (e !== "auto") {
			let n = l[e], r = l.light;
			for (let [i, a] of Object.entries(n)) (a !== r[i] || e !== "light") && (t[`--war-color-${i}`] = a);
		}
		if (this.options.brand) {
			let e = D(this.options.brand);
			for (let [n, r] of Object.entries(e.tokens)) t[n] = r;
		}
		if (this.options.tokens) for (let [e, n] of Object.entries(this.options.tokens)) w(e) && T(n) && (t[e] = n.trim());
		return {
			theme: e,
			density: this.options.density,
			tokens: t
		};
	}
	syncTarget(e, t) {
		let n = e === this.element ? this.appliedTokens : this.portalTokens.get(e) ?? (() => {
			let t = /* @__PURE__ */ new Map();
			return this.portalTokens.set(e, t), t;
		})();
		t.theme === "auto" ? (e.removeAttribute("data-war-theme"), e.removeAttribute("data-theme")) : (e.getAttribute("data-war-theme") !== t.theme && e.setAttribute("data-war-theme", t.theme), e.getAttribute("data-theme") !== t.theme && e.setAttribute("data-theme", t.theme)), t.density ? e.getAttribute("data-war-density") !== t.density && e.setAttribute("data-war-density", t.density) : e.removeAttribute("data-war-density");
		for (let r of [...n.keys()]) r in t.tokens || (e.style.removeProperty(r), n.delete(r));
		for (let [r, i] of Object.entries(t.tokens)) n.get(r) !== i && (e.style.setProperty(r, i), n.set(r, i));
	}
	apply() {
		let e = this.computeTargetState();
		this.syncTarget(this.element, e);
		for (let t of this.portals) this.syncTarget(t, e);
	}
};
function F(e = {}, t) {
	return new P(e, t);
}
function I(e, t) {
	return [
		"surface",
		"on-surface",
		"primary",
		"on-primary",
		"secondary",
		"danger",
		"warning",
		"success",
		"info",
		"border",
		"border-subtle",
		"focus-ring",
		"disabled",
		"on-disabled"
	].map((n) => {
		let r = e[n] ?? "";
		return t ? `--war-color-${n}: ${r}; --_theme-${n}: ${r};` : `--_theme-${n}: ${r};`;
	}).join(" ");
}
function L() {
	let e = I(l.light, !1), t = I(l.dark, !1), n = I(l["high-contrast"], !1), r = I(l.light, !0), i = I(l.dark, !0), a = I(l["high-contrast"], !0);
	return d(`
    :host {
      ${e}
    }
    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-war-theme='high-contrast']):not([data-theme='light']):not([data-theme='high-contrast'])) {
        ${t}
      }
    }
    :host([data-war-theme='light']),
    :host([data-theme='light']) {
      ${r}
    }
    :host([data-war-theme='dark']),
    :host([data-theme='dark']) {
      ${i}
    }
    :host([data-war-theme='high-contrast']),
    :host([data-theme='high-contrast']) {
      ${a}
    }
    .base[data-theme='light'] {
      ${e}
    }
    .base[data-theme='dark'] {
      ${t}
    }
    .base[data-theme='high-contrast'] {
      ${n}
    }
  `);
}
export { f as S, b as _, _ as a, y as b, D as c, O as d, N as f, M as g, E as h, p as i, F as l, T as m, g as n, P as o, w as p, h as r, L as s, m as t, x as u, C as v, v as x, S as y };
