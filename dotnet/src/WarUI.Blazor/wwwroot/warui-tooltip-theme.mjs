import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-war-ui-config.mjs";
import { n } from "./warui-tokens.mjs";
import { t as r } from "./warui-color.mjs";
import { t as i } from "./warui-palette.mjs";
import { t as a } from "./warui-brand.mjs";
import { i as o, n as s, r as c } from "./warui-palettes.mjs";
import { n as l } from "./warui-features.mjs";
import { o as u } from "./warui-variants.mjs";
import { n as d } from "./warui-theme-input.mjs";
import { c as f, n as p, u as m } from "./warui-copy-theme-nonce.mjs";
// packages/components/dist/components/spinner/spinner-theme.js
var h = [
	"auto",
	"light",
	"dark"
];
function g(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function _(e) {
	let t = e?.trim().toLowerCase();
	return t === "dark" || t === "light" ? t : void 0;
}
function v(e) {
	for (let t = g(e); t; t = g(t)) {
		if (t.nodeType !== 1) continue;
		let e = t, n = e.getAttribute("data-war-theme");
		if (n !== null) return {
			scheme: _(n) ?? "light",
			source: "war"
		};
		let r = _(e.getAttribute("data-theme"));
		if (r) return {
			scheme: r,
			source: "bridge"
		};
		if (e.classList.contains("dark")) return {
			scheme: "dark",
			source: "bridge"
		};
		if (e.classList.contains("light")) return {
			scheme: "light",
			source: "bridge"
		};
	}
}
function y(e) {
	return h.includes(e) ? e : "auto";
}
function b(e, t, n) {
	return t === "auto" ? v(e) || {
		scheme: n ? "dark" : "light",
		source: "system"
	} : {
		scheme: t,
		source: "explicit"
	};
}
var x = /* @__PURE__ */ new WeakMap();
function S(e, t) {
	let n = x.get(e);
	if (!n) {
		let t = /* @__PURE__ */ new Set(), r = {
			listeners: t,
			observer: void 0,
			query: void 0,
			notify: () => {
				for (let e of [...t]) e();
			}
		};
		typeof MutationObserver == "function" && e.documentElement && (r.observer = new MutationObserver(r.notify), r.observer.observe(e.documentElement, {
			attributes: !0,
			attributeFilter: [
				"class",
				"data-theme",
				"data-war-theme"
			],
			subtree: !0
		})), r.query = e.defaultView?.matchMedia?.("(prefers-color-scheme: dark)") ?? void 0, r.query?.addEventListener?.("change", r.notify), x.set(e, r), n = r;
	}
	let r = n;
	return r.listeners.add(t), () => {
		r.listeners.delete(t), r.listeners.size > 0 || (r.observer?.disconnect(), r.query?.removeEventListener?.("change", r.notify), x.delete(e));
	};
}
// packages/components/dist/components/tooltip/tooltip-tokens.js
var C = (e, t, n, r, i, a) => ({
	name: `--war-tooltip-${e}`,
	category: t,
	affects: n,
	property: r,
	default: i,
	description: a
}), w = [
	C("background", "color", "paint", "background-color", "var(--war-color-on-surface)", "Bubble fill; follows the variant and theme."),
	C("color", "color", "paint", "color", "var(--war-color-surface)", "Bubble text colour."),
	C("accent", "color", "paint", "border-color", "transparent", "Accent from a palette; colours the border of default tooltips."),
	C("trigger-accent", "color", "paint", "text-decoration-color", "currentColor", "Underline colour of the trigger while a palette is set."),
	C("title-color", "color", "paint", "color", "inherit", "Colour of the title line."),
	C("border-color", "border", "paint", "border-color", "transparent", "Border colour and arrow outline; severity types set it."),
	C("arrow-border-color", "border", "paint", "background-color", "var(--war-tooltip-border-color)", "Arrow outline colour."),
	C("border-width", "border", "layout", "border-width", "var(--war-border-width, 1px)", "Border width."),
	C("radius", "radius", "paint", "border-radius", "var(--war-radius-sm)", "Corner radius; labels default to a pill."),
	C("padding-block", "spacing", "layout", "padding-block", "var(--war-space-xs)", "Block padding; size and density change it."),
	C("padding-inline", "spacing", "layout", "padding-inline", "var(--war-space-sm)", "Inline padding; size and density change it."),
	C("gap", "spacing", "layout", "inset", "8px", "Distance between trigger and bubble."),
	C("offset", "spacing", "layout", "inset", "0px", "Cross-axis offset from the trigger."),
	C("max-width", "layout", "layout", "max-inline-size", "22rem", "Inline size limit."),
	C("label-height", "layout", "layout", "min-block-size", "1.5rem", "Minimum height of a compact label."),
	C("min-target-size", "layout", "layout", "min-block-size", "1.5rem", "Smallest size of a button inside the bubble, also in compact density."),
	C("skeleton-inline-size", "layout", "layout", "min-inline-size", "9rem", "Reserved placeholder width."),
	C("skeleton-block-size", "layout", "layout", "min-block-size", "2.25rem", "Reserved placeholder height."),
	C("font-family", "typography", "layout", "font-family", "var(--war-font-family, inherit)", "Font family of the bubble."),
	C("font-size", "typography", "layout", "font-size", "var(--war-font-size-sm)", "Font size; size changes it."),
	C("font-weight", "typography", "layout", "font-weight", "inherit", "Font weight of the text."),
	C("line-height", "typography", "layout", "line-height", "var(--war-line-height-normal, 1.5)", "Line height."),
	C("title-weight", "typography", "layout", "font-weight", "var(--war-font-weight-semibold, 600)", "Font weight of the title line."),
	C("numeric", "typography", "layout", "font-variant-numeric", "tabular-nums", "Numeric style of the text (tabular figures by default)."),
	C("shadow", "elevation", "paint", "box-shadow", "none", "Elevation."),
	C("opacity", "color", "paint", "opacity", "1", "Surface opacity between 0.92 and 1."),
	C("blur", "elevation", "paint", "backdrop-filter", "0px", "Background blur radius."),
	C("z-index", "layout", "paint", "z-index", "var(--war-z-tooltip, 1600)", "Layer for local and portaled tooltips."),
	C("focus-ring-color", "focus", "paint", "outline-color", "var(--war-color-focus-ring, Highlight)", "Focus ring colour of controls inside the bubble."),
	C("focus-ring-width", "focus", "paint", "outline-width", "2px", "Focus ring width of controls inside the bubble."),
	C("hc-border-width", "high-contrast", "layout", "border-width", "2px", "Border width under theme=\"high-contrast\"."),
	C("hc-border-color", "high-contrast", "paint", "border-color", "var(--war-color-on-surface, CanvasText)", "Border colour under theme=\"high-contrast\".")
], T = w.map((e) => e.name);
// packages/components/dist/components/tooltip/tooltip-custom-theme.js
function E(e) {
	let t = a(e), n = { ...t.tokens }, o = n["--war-color-primary"], s = n["--war-color-on-primary"];
	o && (n["--war-tooltip-background"] = o), s && (n["--war-tooltip-color"] = s), n["--war-radius-md"] && (n["--war-tooltip-radius"] = n["--war-radius-md"]), n["--war-font-family"] && (n["--war-tooltip-font-family"] = n["--war-font-family"]), o && (n["--war-tooltip-focus-ring-color"] = o);
	let c = i[e.scheme ?? "light"].surface, l = [...t.contrast];
	if (o && s) {
		let e = Math.round((r(s, o) ?? 0) * 100) / 100;
		l.push({
			name: "tooltip text on tooltip surface",
			foreground: s,
			background: o,
			ratio: e,
			required: 4.5,
			pass: e >= 4.5
		});
		let t = Math.round((r(o, c) ?? 0) * 100) / 100;
		l.push({
			name: "tooltip surface on page",
			foreground: o,
			background: c,
			ratio: t,
			required: 3,
			pass: t >= 3
		});
	}
	return {
		tokens: n,
		contrast: l,
		ok: l.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function D(e) {
	return d(e);
}
function O(e) {
	if (e) {
		if (typeof e == "string") return o[e];
		if (Array.isArray(e)) try {
			return s("categorical", e);
		} catch {
			return;
		}
		return e;
	}
}
function k(e, t) {
	let n = {
		color: e[0] ?? "",
		ratio: 0
	};
	for (let i of e) {
		let e = Math.round((r(i, t) ?? 0) * 100) / 100;
		e > n.ratio && (n = {
			color: i,
			ratio: e
		});
	}
	return n;
}
function A(e, t = "light") {
	let n = O(e);
	if (!n) return;
	let r = i[t], a = k(n.colors, r["on-surface"]), o = k(n.colors, r.surface);
	return {
		kind: n.kind,
		colorBlindSafe: n.colorBlindSafe,
		accent: a.color,
		accentRatio: a.ratio,
		triggerAccent: o.color,
		triggerRatio: o.ratio,
		pass: a.ratio >= 3 && o.ratio >= 3
	};
}
function j(e, t = "light", n = 5) {
	let r = O(e);
	if (!r) throw RangeError("Unknown palette");
	let i = A(r, t);
	return {
		...c(r, Math.max(1, Math.min(32, Math.floor(n)))),
		"--war-tooltip-accent": i.accent,
		"--war-tooltip-trigger-accent": i.triggerAccent
	};
}
// packages/components/dist/components/tooltip/tooltip-theme.js
var M = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], N = [
	"normal",
	"compact",
	"comfortable",
	"spacious"
], P = [
	"open",
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
], F = [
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
], I = [
	"light",
	"dark",
	"high-contrast"
], L = (e) => I.find((t) => t === e?.trim().toLowerCase());
function R(e) {
	return m(e, (e) => {
		let t = L(e.getAttribute("data-war-theme"));
		if (t) return {
			scheme: t,
			source: "war"
		};
		let n = L(e.getAttribute("data-theme")) ?? (e.classList.contains("dark") ? "dark" : e.classList.contains("light") ? "light" : void 0);
		return n ? {
			scheme: n,
			source: "bridge"
		} : void 0;
	});
}
function z(e, t, n, r = !1) {
	let i = u(t, M, "auto");
	if (i !== "auto") return {
		scheme: i,
		source: "explicit"
	};
	let a = r ? void 0 : L(e.getAttribute("data-war-theme"));
	return a ? {
		scheme: a,
		source: "self"
	} : R(e) ?? {
		scheme: n ? "dark" : "light",
		source: "system"
	};
}
var B = {
	compact: "compact",
	normal: "comfortable",
	comfortable: "spacious",
	spacious: "spacious"
};
function V(e) {
	return m(e, (e) => {
		let t = e.getAttribute("data-war-density");
		return t === null ? void 0 : B[t];
	});
}
var H = /^--war-[a-z0-9-]+$/, U = /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;
function W(e) {
	if (typeof e != "string" && typeof e != "number") return;
	let t = String(e).trim();
	return t === "" || t.length > 300 || U.test(t) ? void 0 : t;
}
function G(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = W(r);
		H.test(n) && e !== void 0 && (t[n] = e);
	}
	return t;
}
function K(e = "light") {
	let t = i[e], n = e === "high-contrast", a = n ? 7 : 4.5, o = n ? 4.5 : 3, s = [
		[
			"bubble text on bubble",
			t.surface,
			t["on-surface"],
			a
		],
		[
			"bubble on page",
			t["on-surface"],
			t.surface,
			o
		],
		[
			"brand bubble text on brand",
			t["on-primary"],
			t.primary,
			a
		],
		[
			"focus ring on page",
			t["focus-ring"],
			t.surface,
			o
		]
	];
	return n && s.push([
		"border on page",
		t["on-surface"],
		t.surface,
		7
	]), s.map(([e, t, n, i]) => {
		let a = Math.round((r(t, n) ?? 0) * 100) / 100;
		return {
			name: e,
			foreground: t,
			background: n,
			ratio: a,
			required: i,
			pass: a >= i
		};
	});
}
function q(e = "light", t = ":root", r = {}) {
	let i = n(e, t).replace(/\n$/, ""), a = new Map(w.map((e) => [e.name, e.default]));
	for (let [e, t] of Object.entries(G(r.overrides))) a.set(e, t);
	let o = `${t} {\n${[...a].map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
	return `${r.contrast ? `/* Tooltip contrast, ${e} theme\n${K(e).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`).join("\n")}\n */\n` : ""}${i}\n${o}`;
}
var J = {
	compact: "compact",
	comfortable: "normal",
	spacious: "comfortable"
}, Y = class {
	target;
	#e = /* @__PURE__ */ new Set();
	#t = !1;
	#n = !1;
	constructor(e, t = {}) {
		this.target = e, this.apply(t);
	}
	get writtenTokens() {
		return [...this.#e];
	}
	apply(e) {
		let { target: t } = this, n = L(e.theme ?? null);
		n ? (t.setAttribute("data-war-theme", n), this.#t = !0) : this.#t &&= (t.removeAttribute("data-war-theme"), !1), e.density && e.density in J ? (t.setAttribute("data-war-density", J[e.density]), this.#n = !0) : this.#n &&= (t.removeAttribute("data-war-density"), !1);
		let r = G(e.tokens), i = t.parentElement ? t.ownerDocument.defaultView?.getComputedStyle(t.parentElement) : void 0;
		for (let e of [...this.#e]) e in r || (t.style.removeProperty(e), this.#e.delete(e));
		for (let [e, n] of Object.entries(r)) i?.getPropertyValue(e).trim() === n ? this.#e.delete(e) && t.style.removeProperty(e) : (t.style.setProperty(e, n), this.#e.add(e));
		return this.writtenTokens;
	}
	release() {
		this.apply({});
	}
}, X = e`
  [part~='tooltip'] {
    --_tip-outline: var(
      --war-tooltip-border-color,
      var(--_tip-severity, var(--war-tooltip-accent, transparent))
    );
    font-family: var(
      --war-tooltip-font-family,
      var(--war-font-family, inherit)
    );
    font-weight: var(--war-tooltip-font-weight, inherit);
    line-height: var(
      --war-tooltip-line-height,
      var(--war-line-height-normal, 1.5)
    );
    font-variant-numeric: var(--war-tooltip-numeric, tabular-nums);
  }
  [part='title'] {
    font-weight: var(
      --war-tooltip-title-weight,
      var(--war-font-weight-semibold, 600)
    );
    color: var(--war-tooltip-title-color, inherit);
  }
  [part~='tooltip'][data-density='spacious'] {
    padding-block: calc(
      var(
          --war-tooltip-padding-block,
          var(--_tip-padding-block, var(--war-space-xs, 0.25rem))
        ) *
        1.5
    );
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        1.25
    );
  }
  [part~='tooltip'][data-density='compact'] {
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        0.8
    );
  }
  [part~='tooltip'] button,
  [part='more'],
  [part='field-help'] {
    min-block-size: var(--war-tooltip-min-target-size, 1.5rem);
    min-inline-size: var(--war-tooltip-min-target-size, 1.5rem);
  }
  @media (pointer: coarse) {
    [part~='tooltip'] button,
    [part='more'],
    [part='field-help'] {
      min-block-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
      min-inline-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
    }
  }
  [part~='tooltip']:focus-visible,
  [part~='tooltip'] :focus-visible,
  [part='field-help']:focus-visible {
    outline: var(--war-tooltip-focus-ring-width, 2px) solid
      var(
        --war-tooltip-focus-ring-color,
        var(--war-color-focus-ring, Highlight)
      ) !important;
    outline-offset: 2px !important;
  }
  [part~='tooltip'][data-scheme='high-contrast'] {
    --_tip-variant-surface: var(--war-color-surface, Canvas);
    --_tip-variant-ink: var(--war-color-on-surface, CanvasText);
    --_tip-outline: var(
      --war-tooltip-hc-border-color,
      var(--war-color-on-surface, CanvasText)
    );
    border-width: var(--war-tooltip-hc-border-width, 2px);
    box-shadow: none;
  }
  [part~='tooltip'][data-scheme='high-contrast']:focus-visible,
  [part~='tooltip'][data-scheme='high-contrast'] :focus-visible,
  [part='field-help']:focus-visible {
    outline-width: max(
      3px,
      var(--war-tooltip-focus-ring-width, 2px)
    ) !important;
  }
  [part~='tooltip'][data-unstyled] {
    --_tip-surface: var(--war-tooltip-background, transparent);
    --_tip-ink: var(--war-tooltip-color, currentColor);
    --_tip-outline: var(--war-tooltip-border-color, transparent);
    border-radius: var(--war-tooltip-radius, 0);
    box-shadow: var(--war-tooltip-shadow, none);
  }
  [part='empty'][hidden],
  [part='header'][hidden] {
    display: none;
  }
  :host([data-palette]) [part='trigger'] ::slotted(*) {
    text-decoration: underline dotted;
    text-decoration-color: var(--war-tooltip-trigger-accent, currentColor);
    text-underline-offset: 0.2em;
  }
`, Z = ":disabled, [aria-disabled=\"true\"]", Q = "[aria-selected=\"true\"], [aria-pressed=\"true\"], [aria-checked=\"true\"]", $ = class {
	host;
	#e = !1;
	#t = "light";
	#n = "";
	#r;
	#i = [];
	#a = !1;
	#o = !1;
	#s = !1;
	#c;
	#l = {};
	#u;
	#d;
	constructor(e) {
		this.host = e, e.addController(this);
		try {
			this.#c = e.attachInternals();
		} catch {
			this.#c = void 0;
		}
	}
	get scheme() {
		return this.#t;
	}
	get density() {
		let e = u(this.host.density, N, "normal");
		if (e !== "normal") return e;
		let n = t.get().density;
		return V(this.host) ?? u(n, [
			"compact",
			"comfortable",
			"spacious"
		], "comfortable");
	}
	get appliedTokens() {
		return this.#l;
	}
	get brandReport() {
		return this.#u ? {
			ok: this.#u.ok,
			contrast: this.#u.contrast
		} : this.#d ? {
			ok: !1,
			contrast: [],
			error: this.#d
		} : void 0;
	}
	get paletteReport() {
		let e = this.host.colorScale?.length ? this.host.colorScale : this.host.palette;
		return e ? l(this.host, "theming")?.paletteReport(e, this.#t) : void 0;
	}
	hostConnected() {
		let { host: e } = this;
		this.#i.push(S(e.ownerDocument, () => e.requestUpdate()), t.subscribe(() => e.requestUpdate()));
		let n = (t, n) => {
			e.addEventListener(t, n), this.#i.push(() => e.removeEventListener(t, n));
		};
		if (n("pointerenter", () => this.#f("hovered", !0)), n("pointerleave", () => this.#f("hovered", !1)), n("focusin", () => this.#f("focused", !0)), n("focusout", () => this.#f("focused", !1)), n("war-show", () => this.#f("open", !0)), n("war-hide", () => this.#f("open", !1)), typeof MutationObserver == "function") {
			let t = new MutationObserver(() => this.syncStates());
			t.observe(e, {
				attributes: !0,
				subtree: !0,
				childList: !0,
				attributeFilter: [
					"disabled",
					"aria-disabled",
					"aria-selected",
					"aria-pressed",
					"aria-checked"
				]
			}), this.#i.push(() => t.disconnect());
		}
		this.syncTheme(), this.syncStates();
	}
	hostDisconnected() {
		for (let e of this.#i.splice(0)) e();
		this.#r?.(), this.#r = void 0, this.#n = "", this.#e &&= (this.host.removeAttribute("data-war-theme"), !1), this.#a = this.#o = this.#s = !1;
	}
	hostUpdate() {
		this.syncTheme(), this.syncSheet();
	}
	hostUpdated() {
		this.syncPanel(), this.syncStates();
	}
	#f(e, t) {
		e === "hovered" ? this.#a = t : e === "focused" ? this.#o = t : this.#s = t, this.syncStates();
	}
	syncTheme() {
		let { host: e } = this, t = e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? !1, n = z(e, e.theme, t, this.#e);
		this.#t = n.scheme, n.source === "explicit" || n.source === "bridge" ? (e.getAttribute("data-war-theme") !== n.scheme && e.setAttribute("data-war-theme", n.scheme), this.#e = !0) : this.#e &&= (e.removeAttribute("data-war-theme"), !1);
	}
	syncSheet() {
		let { host: e } = this, t = l(e, "theming")?.collect(e, this.#t), n = t?.tokens ?? { ...G(e.tokens) };
		this.#u = t?.brand, this.#d = t?.error, this.#l = n;
		let r = f(":host", n);
		if (r === this.#n || !e.shadowRoot) return;
		this.#n = r;
		let i = e.nonce || e.getAttribute("nonce") || void 0;
		try {
			this.#r = p(e.shadowRoot, "war-tooltip-theme", r, i);
		} catch {
			this.#r = p(e.shadowRoot, "war-tooltip-theme", r, i, { forceStyleElement: !0 });
		}
	}
	syncPanel() {
		let { host: e } = this, t = e.renderRoot, n = t.querySelector("[part~=\"tooltip\"]");
		if (n) {
			n.setAttribute("data-scheme", this.#t), n.toggleAttribute("data-unstyled", e.unstyled === !0);
			let t = n.querySelector("[data-empty]"), r = n.querySelector("[data-custom-header]"), i = (e) => n.querySelector(`slot[name=${e}]`)?.assignedNodes({ flatten: !0 }).length ?? 0;
			r && (r.hidden = i("header") === 0), t && (t.hidden = i("empty") === 0 || !this.isEmpty());
		}
		e.toggleAttribute("data-palette", !!this.paletteReport);
		let r = t.querySelector("[part=\"trigger\"]");
		r && (e.pattern === "ellipsis" ? r.style.setProperty("--_tip-ellipsis-lines", String(Math.max(1, Math.min(20, Math.floor(e.lines || 1))))) : r.style.removeProperty("--_tip-ellipsis-lines"));
	}
	isEmpty() {
		let { host: e } = this, t = e.renderRoot.querySelector("slot[name=content]");
		return e.getState().content === "" && !t?.assignedNodes().length;
	}
	slotText() {
		let e = this.host.renderRoot, t = (t) => e.querySelector(`slot[name=${t}]`)?.assignedNodes({ flatten: !0 }).map((e) => e.textContent ?? "").join(" ").trim() ?? "", n = this.host.getState().content === "" ? t("empty") : "";
		return [t("header"), n].filter(Boolean).join(" ");
	}
	hasEmptyContent() {
		return (this.host.renderRoot.querySelector("slot[name=empty]")?.assignedNodes().length ?? 0) > 0;
	}
	get states() {
		let { host: e } = this, t = e.getState().target ?? e.firstElementChild, n = /* @__PURE__ */ new Set();
		return (this.#s || e.getState().open) && n.add("open"), this.#a && n.add("hovered"), this.#o && n.add("focused"), t?.matches?.(Q) && n.add("selected"), t?.matches?.(Z) && n.add("disabled"), e.loading && n.add("loading"), this.isEmpty() && n.add("empty"), P.filter((e) => n.has(e));
	}
	syncStates() {
		let { host: e } = this, t = this.states, n = t.join(" ");
		n ? e.getAttribute("data-state") !== n && e.setAttribute("data-state", n) : e.removeAttribute("data-state");
		let r = this.#c?.states;
		if (r) try {
			for (let e of P) t.includes(e) ? r.add(e) : r.delete(e);
		} catch {}
	}
};
export { h as _, $ as a, b, G as c, E as d, D as f, T as g, w as h, M as i, K as l, j as m, F as n, Y as o, A as p, P as r, q as s, N as t, X as u, v, S as x, y };
