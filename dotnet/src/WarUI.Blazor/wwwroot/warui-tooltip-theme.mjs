import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-features.mjs";
import { t as n } from "./warui-war-ui-config.mjs";
import { n as r } from "./warui-tokens.mjs";
import { a as i, i as a, n as o, r as s } from "./warui-palettes.mjs";
import { t as c } from "./warui-palette.mjs";
import { t as l } from "./warui-brand.mjs";
import { o as u } from "./warui-variants.mjs";
import { m as d, s as f, v as p } from "./warui-copy-theming.mjs";
// packages/components/dist/components/spinner/spinner-theme.js
var m = [
	"auto",
	"light",
	"dark"
];
function h(e) {
	let t = e;
	return e.parentNode ?? t.host ?? null;
}
function g(e) {
	let t = e?.trim().toLowerCase();
	return t === "dark" || t === "light" ? t : void 0;
}
function _(e) {
	for (let t = h(e); t; t = h(t)) {
		if (t.nodeType !== 1) continue;
		let e = t, n = e.getAttribute("data-war-theme");
		if (n !== null) return {
			scheme: g(n) ?? "light",
			source: "war"
		};
		let r = g(e.getAttribute("data-theme"));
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
function v(e) {
	return m.includes(e) ? e : "auto";
}
function y(e, t, n) {
	return t === "auto" ? _(e) || {
		scheme: n ? "dark" : "light",
		source: "system"
	} : {
		scheme: t,
		source: "explicit"
	};
}
var b = /* @__PURE__ */ new WeakMap();
function x(e, t) {
	let n = b.get(e);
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
		})), r.query = e.defaultView?.matchMedia?.("(prefers-color-scheme: dark)") ?? void 0, r.query?.addEventListener?.("change", r.notify), b.set(e, r), n = r;
	}
	let r = n;
	return r.listeners.add(t), () => {
		r.listeners.delete(t), r.listeners.size > 0 || (r.observer?.disconnect(), r.query?.removeEventListener?.("change", r.notify), b.delete(e));
	};
}
// packages/components/dist/components/tooltip/tooltip-tokens.js
var S = (e, t, n, r, i, a) => ({
	name: `--war-tooltip-${e}`,
	category: t,
	affects: n,
	property: r,
	default: i,
	description: a
}), C = [
	S("background", "color", "paint", "background-color", "var(--war-color-on-surface)", "Bubble fill; follows the variant and theme."),
	S("color", "color", "paint", "color", "var(--war-color-surface)", "Bubble text colour."),
	S("accent", "color", "paint", "border-color", "transparent", "Accent from a palette; colours the border of default tooltips."),
	S("trigger-accent", "color", "paint", "text-decoration-color", "currentColor", "Underline colour of the trigger while a palette is set."),
	S("title-color", "color", "paint", "color", "inherit", "Colour of the title line."),
	S("border-color", "border", "paint", "border-color", "transparent", "Border colour and arrow outline; severity types set it."),
	S("arrow-border-color", "border", "paint", "background-color", "var(--war-tooltip-border-color)", "Arrow outline colour."),
	S("border-width", "border", "layout", "border-width", "var(--war-border-width, 1px)", "Border width."),
	S("radius", "radius", "paint", "border-radius", "var(--war-radius-sm)", "Corner radius; labels default to a pill."),
	S("padding-block", "spacing", "layout", "padding-block", "var(--war-space-xs)", "Block padding; size and density change it."),
	S("padding-inline", "spacing", "layout", "padding-inline", "var(--war-space-sm)", "Inline padding; size and density change it."),
	S("gap", "spacing", "layout", "inset", "8px", "Distance between trigger and bubble."),
	S("offset", "spacing", "layout", "inset", "0px", "Cross-axis offset from the trigger."),
	S("max-width", "layout", "layout", "max-inline-size", "22rem", "Inline size limit."),
	S("label-height", "layout", "layout", "min-block-size", "1.5rem", "Minimum height of a compact label."),
	S("min-target-size", "layout", "layout", "min-block-size", "1.5rem", "Smallest size of a button inside the bubble, also in compact density."),
	S("skeleton-inline-size", "layout", "layout", "min-inline-size", "9rem", "Reserved placeholder width."),
	S("skeleton-block-size", "layout", "layout", "min-block-size", "2.25rem", "Reserved placeholder height."),
	S("font-family", "typography", "layout", "font-family", "var(--war-font-family, inherit)", "Font family of the bubble."),
	S("font-size", "typography", "layout", "font-size", "var(--war-font-size-sm)", "Font size; size changes it."),
	S("font-weight", "typography", "layout", "font-weight", "inherit", "Font weight of the text."),
	S("line-height", "typography", "layout", "line-height", "var(--war-line-height-normal, 1.5)", "Line height."),
	S("title-weight", "typography", "layout", "font-weight", "var(--war-font-weight-semibold, 600)", "Font weight of the title line."),
	S("numeric", "typography", "layout", "font-variant-numeric", "tabular-nums", "Numeric style of the text (tabular figures by default)."),
	S("shadow", "elevation", "paint", "box-shadow", "none", "Elevation."),
	S("opacity", "color", "paint", "opacity", "1", "Surface opacity between 0.92 and 1."),
	S("blur", "elevation", "paint", "backdrop-filter", "0px", "Background blur radius."),
	S("z-index", "layout", "paint", "z-index", "var(--war-z-tooltip, 1600)", "Layer for local and portaled tooltips."),
	S("focus-ring-color", "focus", "paint", "outline-color", "var(--war-color-focus-ring, Highlight)", "Focus ring colour of controls inside the bubble."),
	S("focus-ring-width", "focus", "paint", "outline-width", "2px", "Focus ring width of controls inside the bubble."),
	S("hc-border-width", "high-contrast", "layout", "border-width", "2px", "Border width under theme=\"high-contrast\"."),
	S("hc-border-color", "high-contrast", "paint", "border-color", "var(--war-color-on-surface, CanvasText)", "Border colour under theme=\"high-contrast\".")
], w = C.map((e) => e.name);
// packages/components/dist/components/tooltip/tooltip-custom-theme.js
function T(e) {
	let t = l(e), n = { ...t.tokens }, r = n["--war-color-primary"], a = n["--war-color-on-primary"];
	r && (n["--war-tooltip-background"] = r), a && (n["--war-tooltip-color"] = a), n["--war-radius-md"] && (n["--war-tooltip-radius"] = n["--war-radius-md"]), n["--war-font-family"] && (n["--war-tooltip-font-family"] = n["--war-font-family"]), r && (n["--war-tooltip-focus-ring-color"] = r);
	let o = c[e.scheme ?? "light"].surface, s = [...t.contrast];
	if (r && a) {
		let e = Math.round((i(a, r) ?? 0) * 100) / 100;
		s.push({
			name: "tooltip text on tooltip surface",
			foreground: a,
			background: r,
			ratio: e,
			required: 4.5,
			pass: e >= 4.5
		});
		let t = Math.round((i(r, o) ?? 0) * 100) / 100;
		s.push({
			name: "tooltip surface on page",
			foreground: r,
			background: o,
			ratio: t,
			required: 3,
			pass: t >= 3
		});
	}
	return {
		tokens: n,
		contrast: s,
		ok: s.every((e) => e.pass),
		css(e = ":root") {
			if (!/^[\w\s.#:[\]="'>*-]+$/.test(e)) throw TypeError(`Invalid scope selector: ${e}`);
			return `${e} {\n${Object.entries(n).map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
		}
	};
}
function E(e) {
	if (!e) return;
	if (typeof e == "object") return e;
	let t = e.trim();
	if (!t.startsWith("{")) return t ? { color: t } : void 0;
	try {
		let e = JSON.parse(t);
		return typeof e.color == "string" ? e : void 0;
	} catch {
		return;
	}
}
function D(e) {
	if (e) {
		if (typeof e == "string") return a[e];
		if (Array.isArray(e)) try {
			return o("categorical", e);
		} catch {
			return;
		}
		return e;
	}
}
function O(e, t) {
	let n = {
		color: e[0] ?? "",
		ratio: 0
	};
	for (let r of e) {
		let e = Math.round((i(r, t) ?? 0) * 100) / 100;
		e > n.ratio && (n = {
			color: r,
			ratio: e
		});
	}
	return n;
}
function k(e, t = "light") {
	let n = D(e);
	if (!n) return;
	let r = c[t], i = O(n.colors, r["on-surface"]), a = O(n.colors, r.surface);
	return {
		kind: n.kind,
		colorBlindSafe: n.colorBlindSafe,
		accent: i.color,
		accentRatio: i.ratio,
		triggerAccent: a.color,
		triggerRatio: a.ratio,
		pass: i.ratio >= 3 && a.ratio >= 3
	};
}
function A(e, t = "light", n = 5) {
	let r = D(e);
	if (!r) throw RangeError("Unknown palette");
	let i = k(r, t);
	return {
		...s(r, Math.max(1, Math.min(32, Math.floor(n)))),
		"--war-tooltip-accent": i.accent,
		"--war-tooltip-trigger-accent": i.triggerAccent
	};
}
// packages/components/dist/components/tooltip/tooltip-theme.js
var j = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], M = [
	"normal",
	"compact",
	"comfortable",
	"spacious"
], N = [
	"open",
	"hovered",
	"focused",
	"selected",
	"disabled",
	"loading",
	"empty"
], P = [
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
], F = [
	"light",
	"dark",
	"high-contrast"
], I = (e) => F.find((t) => t === e?.trim().toLowerCase());
function L(e) {
	return d(e, (e) => {
		let t = I(e.getAttribute("data-war-theme"));
		if (t) return {
			scheme: t,
			source: "war"
		};
		let n = I(e.getAttribute("data-theme")) ?? (e.classList.contains("dark") ? "dark" : e.classList.contains("light") ? "light" : void 0);
		return n ? {
			scheme: n,
			source: "bridge"
		} : void 0;
	});
}
function R(e, t, n, r = !1) {
	let i = u(t, j, "auto");
	if (i !== "auto") return {
		scheme: i,
		source: "explicit"
	};
	let a = r ? void 0 : I(e.getAttribute("data-war-theme"));
	return a ? {
		scheme: a,
		source: "self"
	} : L(e) ?? {
		scheme: n ? "dark" : "light",
		source: "system"
	};
}
var z = {
	compact: "compact",
	normal: "comfortable",
	comfortable: "spacious",
	spacious: "spacious"
};
function B(e) {
	return d(e, (e) => {
		let t = e.getAttribute("data-war-density");
		return t === null ? void 0 : z[t];
	});
}
var V = /^--war-[a-z0-9-]+$/, H = /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;
function U(e) {
	if (typeof e != "string" && typeof e != "number") return;
	let t = String(e).trim();
	return t === "" || t.length > 300 || H.test(t) ? void 0 : t;
}
function W(e) {
	let t = {};
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = U(r);
		V.test(n) && e !== void 0 && (t[n] = e);
	}
	return t;
}
function G(e = "light") {
	let t = c[e], n = e === "high-contrast", r = n ? 7 : 4.5, a = n ? 4.5 : 3, o = [
		[
			"bubble text on bubble",
			t.surface,
			t["on-surface"],
			r
		],
		[
			"bubble on page",
			t["on-surface"],
			t.surface,
			a
		],
		[
			"brand bubble text on brand",
			t["on-primary"],
			t.primary,
			r
		],
		[
			"focus ring on page",
			t["focus-ring"],
			t.surface,
			a
		]
	];
	return n && o.push([
		"border on page",
		t["on-surface"],
		t.surface,
		7
	]), o.map(([e, t, n, r]) => {
		let a = Math.round((i(t, n) ?? 0) * 100) / 100;
		return {
			name: e,
			foreground: t,
			background: n,
			ratio: a,
			required: r,
			pass: a >= r
		};
	});
}
function K(e = "light", t = ":root", n = {}) {
	let i = r(e, t).replace(/\n$/, ""), a = new Map(C.map((e) => [e.name, e.default]));
	for (let [e, t] of Object.entries(W(n.overrides))) a.set(e, t);
	let o = `${t} {\n${[...a].map(([e, t]) => `  ${e}: ${t};`).join("\n")}\n}\n`;
	return `${n.contrast ? `/* Tooltip contrast, ${e} theme\n${G(e).map((e) => ` * ${e.name}: ${e.ratio.toFixed(2)}:1 (needs ${e.required}:1) ${e.pass ? "pass" : "FAIL"}`).join("\n")}\n */\n` : ""}${i}\n${o}`;
}
var q = {
	compact: "compact",
	comfortable: "normal",
	spacious: "comfortable"
}, J = class {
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
		let { target: t } = this, n = I(e.theme ?? null);
		n ? (t.setAttribute("data-war-theme", n), this.#t = !0) : this.#t &&= (t.removeAttribute("data-war-theme"), !1), e.density && e.density in q ? (t.setAttribute("data-war-density", q[e.density]), this.#n = !0) : this.#n &&= (t.removeAttribute("data-war-density"), !1);
		let r = W(e.tokens), i = t.parentElement ? t.ownerDocument.defaultView?.getComputedStyle(t.parentElement) : void 0;
		for (let e of [...this.#e]) e in r || (t.style.removeProperty(e), this.#e.delete(e));
		for (let [e, n] of Object.entries(r)) i?.getPropertyValue(e).trim() === n ? this.#e.delete(e) && t.style.removeProperty(e) : (t.style.setProperty(e, n), this.#e.add(e));
		return this.writtenTokens;
	}
	release() {
		this.apply({});
	}
}, Y = e`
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
`, X = ":disabled, [aria-disabled=\"true\"]", Z = "[aria-selected=\"true\"], [aria-pressed=\"true\"], [aria-checked=\"true\"]", Q = class {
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
		let e = u(this.host.density, M, "normal");
		if (e !== "normal") return e;
		let t = n.get().density;
		return B(this.host) ?? u(t, [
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
		return e ? t(this.host, "theming")?.paletteReport(e, this.#t) : void 0;
	}
	hostConnected() {
		let { host: e } = this;
		this.#i.push(x(e.ownerDocument, () => e.requestUpdate()), n.subscribe(() => e.requestUpdate()));
		let t = (t, n) => {
			e.addEventListener(t, n), this.#i.push(() => e.removeEventListener(t, n));
		};
		if (t("pointerenter", () => this.#f("hovered", !0)), t("pointerleave", () => this.#f("hovered", !1)), t("focusin", () => this.#f("focused", !0)), t("focusout", () => this.#f("focused", !1)), t("war-show", () => this.#f("open", !0)), t("war-hide", () => this.#f("open", !1)), typeof MutationObserver == "function") {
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
		let { host: e } = this, t = e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? !1, n = R(e, e.theme, t, this.#e);
		this.#t = n.scheme, n.source === "explicit" || n.source === "bridge" ? (e.getAttribute("data-war-theme") !== n.scheme && e.setAttribute("data-war-theme", n.scheme), this.#e = !0) : this.#e &&= (e.removeAttribute("data-war-theme"), !1);
	}
	syncSheet() {
		let { host: e } = this, n = t(e, "theming")?.collect(e, this.#t), r = n?.tokens ?? { ...W(e.tokens) };
		this.#u = n?.brand, this.#d = n?.error, this.#l = r;
		let i = p(":host", r);
		if (i === this.#n || !e.shadowRoot) return;
		this.#n = i;
		let a = e.nonce || e.getAttribute("nonce") || void 0;
		try {
			this.#r = f(e.shadowRoot, "war-tooltip-theme", i, a);
		} catch {
			this.#r = f(e.shadowRoot, "war-tooltip-theme", i, a, { forceStyleElement: !0 });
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
		return (this.#s || e.getState().open) && n.add("open"), this.#a && n.add("hovered"), this.#o && n.add("focused"), t?.matches?.(Z) && n.add("selected"), t?.matches?.(X) && n.add("disabled"), e.loading && n.add("loading"), this.isEmpty() && n.add("empty"), N.filter((e) => n.has(e));
	}
	syncStates() {
		let { host: e } = this, t = this.states, n = t.join(" ");
		n ? e.getAttribute("data-state") !== n && e.setAttribute("data-state", n) : e.removeAttribute("data-state");
		let r = this.#c?.states;
		if (r) try {
			for (let e of N) t.includes(e) ? r.add(e) : r.delete(e);
		} catch {}
	}
	exportTokens(e = ":root") {
		return K(this.#t, e, {
			contrast: !0,
			overrides: this.#l
		});
	}
};
export { m as _, Q as a, y as b, W as c, T as d, E as f, w as g, C as h, j as i, G as l, A as m, P as n, J as o, k as p, N as r, K as s, M as t, Y as u, _ as v, x, v as y };
