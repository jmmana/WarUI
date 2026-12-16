import { i as e, r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { n as a } from "./warui-dev-warn.mjs";
import { t as o } from "./warui-registration.mjs";
import { t as s } from "./warui-localize-controller.mjs";
import { i as c, l, o as u, u as d } from "./warui-toggle-button-intl.mjs";
import { t as f } from "./warui-war-element.mjs";
import { i as p, n as m, o as h, r as g, s as _, t as v } from "./warui-variants.mjs";
import { t as y } from "./warui-features.mjs";
// packages/components/dist/components/toggle-button/toggle-button-a11y.js
function b(e, t) {
	if (!t?.trim()) return "";
	let n = e.getRootNode();
	return t.split(/\s+/).filter(Boolean).map((e) => (n.getElementById?.(e)?.textContent ?? "").trim()).filter(Boolean).join(" ");
}
// packages/components/dist/components/toggle-button/toggle-button-visual.js
var x = [
	"outlined",
	"filled",
	"ghost",
	"soft"
], S = [
	"default",
	"primary",
	"success",
	"warning",
	"danger"
], C = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], w = [
	"center",
	"start",
	"space-between"
];
function T(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function E(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof Element && n.matches(t)) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
	return null;
}
function D(e) {
	let t = E(e, "[data-theme]")?.getAttribute("data-theme");
	return t === "dark" || t === "light" || t === "high-contrast" ? t : E(e, ".dark") || e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function O(e) {
	let t = (e.parentNode ? E(e.parentElement ?? e, "[density]") : null)?.getAttribute("density");
	return t === "compact" || t === "spacious" ? t : void 0;
}
var k = {
	default: "neutral",
	primary: "primary",
	success: "success",
	warning: "warning",
	danger: "danger"
};
function A(e, t) {
	let n = (e) => `var(--war-color-${e})`, r = (e, t, n) => `--war-toggle-button-fill: ${e}; --war-toggle-button-text: ${t}; --war-toggle-button-stroke: ${n};`;
	return t === "outlined" ? r(n("surface"), n(e), n(e)) : t === "filled" ? r(n(e), n(`on-${e}`), n(e)) : r(n(`${e}-container`), n(`on-${e}-container`), n(e));
}
function j() {
	let t = [];
	for (let e of x) t.push(`:host([variant='${e}']) { ${A("primary", e)} }`);
	for (let e of S) t.push(`:host([color='${e}']) { ${A(k[e] ?? "neutral", "filled")} }`);
	for (let e of S) for (let n of x) t.push(`:host([color='${e}'][variant='${n}']) { ${A(k[e] ?? "neutral", n)} }`);
	return t.push("\n:host([variant='ghost']) [part~='base'] {\n  border-color: var(--war-togg-border-color, transparent);\n}\n:host([variant='ghost']) [part~='base']:not([aria-pressed='true']) {\n  background: var(--war-togg-bg, transparent);\n}\n:host([theme='light']) { color-scheme: light; }\n:host([theme='dark']) { color-scheme: dark; }\n:host([theme='high-contrast']) [part~='base'] {\n  border: 2px solid CanvasText;\n  background: Canvas;\n  color: CanvasText;\n}\n:host([theme='high-contrast']) [part~='base'][aria-pressed='true'] {\n  background: Highlight;\n  color: HighlightText;\n  border-color: Highlight;\n}\n:host([full-width]) { display: block; }\n:host([full-width]) [part~='base'] { inline-size: 100%; }\n:host([align='start']) [part~='base'] { justify-content: flex-start; }\n:host([align='center']) [part~='base'] { justify-content: center; }\n:host([align='space-between']) [part~='base'] { justify-content: space-between; }\n:host([size='xs']) [part~='base'] { min-block-size: var(--war-togg-height, 1.5rem); padding-inline: var(--war-space-xs); }\n:host([size='sm']) [part~='base'] { min-block-size: var(--war-togg-height, 2rem); }\n:host([size='md']) [part~='base'] { min-block-size: var(--war-togg-height, var(--war-control-block-size)); }\n:host([size='lg']) [part~='base'] { min-block-size: var(--war-togg-height, 3rem); }\n:host([data-density='compact']) [part~='base'] {\n  padding-inline: var(--war-space-sm);\n}\n:host([data-density='spacious']) [part~='base'] {\n  padding-inline: calc(var(--war-control-padding-inline) + var(--war-space-sm));\n}\n[part~='slotted-icon'] { display: contents; }\n:host([disabled]) [part~='base'] { cursor: not-allowed; }\n:host([variant='ghost'][disabled]) [part~='base'] {\n  background: transparent;\n  border-color: transparent;\n}\n:host([read-only]) [part~='base']:hover,\n:host([read-only]) [part~='base']:active {\n  box-shadow: none;\n}\n@media print {\n  [part~='base'] {\n    print-color-adjust: exact;\n    -webkit-print-color-adjust: exact;\n    border: 1px solid CanvasText;\n    background: Canvas;\n    color: CanvasText;\n  }\n  [part~='base'][aria-pressed='true'] {\n    border: 3px double CanvasText;\n    font-weight: bold;\n    text-decoration: underline;\n  }\n}\n"), e(t.join("\n"));
}
// packages/components/dist/components/toggle-button/war-toggle-button.js
var M = 100, N = {
	fromAttribute: (e) => e !== null && e !== "false",
	toAttribute: (e) => e ? "" : null
}, P = class extends f {
	static formAssociated = !0;
	static properties = {
		pressed: {
			converter: N,
			reflect: !0,
			noAccessor: !0
		},
		defaultPressed: {
			attribute: "default-pressed",
			converter: N
		},
		pressedValue: { attribute: "pressed-value" },
		unpressedValue: { attribute: "unpressed-value" },
		value: { noAccessor: !0 },
		name: { reflect: !0 },
		submitWhenUnpressed: {
			attribute: "submit-when-unpressed",
			type: Boolean
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		readOnly: {
			type: Boolean,
			attribute: "read-only",
			reflect: !0
		},
		trackHistory: {
			type: Boolean,
			attribute: "track-history"
		},
		label: { reflect: !0 },
		tone: { reflect: !0 },
		appearance: { reflect: !0 },
		size: { reflect: !0 },
		shape: { reflect: !0 },
		animated: {
			reflect: !0,
			converter: {
				fromAttribute: (e) => e !== "false",
				toAttribute: (e) => e ? null : "false"
			}
		},
		transitionDuration: {
			type: Number,
			attribute: "transition-duration"
		},
		ignoreModifiers: {
			type: Boolean,
			attribute: "ignore-modifiers"
		},
		density: { reflect: !0 },
		labelledBy: { attribute: "labelled-by" },
		describedBy: { attribute: "described-by" },
		announceChanges: {
			attribute: "announce-changes",
			converter: {
				fromAttribute: (e) => e !== "false",
				toAttribute: (e) => e ? null : "false"
			}
		},
		respectReducedMotion: {
			attribute: "respect-reduced-motion",
			reflect: !0,
			converter: {
				fromAttribute: (e) => e !== "false",
				toAttribute: (e) => e ? null : "false"
			}
		},
		liveText: { state: !0 },
		pressedLabel: { attribute: "pressed-label" },
		unpressedLabel: { attribute: "unpressed-label" },
		icon: { reflect: !0 },
		pressedIcon: { attribute: "pressed-icon" },
		unpressedIcon: { attribute: "unpressed-icon" },
		badge: { reflect: !0 },
		badgeVariant: {
			attribute: "badge-variant",
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		shortcut: { reflect: !0 },
		tooltip: { reflect: !0 },
		indicator: { reflect: !0 },
		wrapLabel: {
			type: Boolean,
			attribute: "wrap-label",
			reflect: !0
		},
		locale: { reflect: !0 },
		i18n: { attribute: !1 },
		theme: { reflect: !0 },
		variant: { reflect: !0 },
		color: { reflect: !0 },
		align: { reflect: !0 },
		fullWidth: {
			type: Boolean,
			attribute: "full-width",
			reflect: !0
		},
		slotText: { state: !0 },
		disabledByForm: { state: !0 }
	};
	static features = y({
		badge: {
			props: {
				badge: void 0,
				badgeVariant: void 0
			},
			load: () => import("./warui-badge2.mjs")
		},
		loading: {
			props: { loading: !1 },
			load: () => import("./warui-loading2.mjs")
		},
		shortcut: {
			props: { shortcut: void 0 },
			load: () => import("./warui-shortcut4.mjs")
		},
		history: {
			props: { trackHistory: !1 },
			load: () => import("./warui-history.mjs")
		}
	});
	static styles = [f.styles, t`
      :host {
        display: inline-block;
        --war-toggle-button-fill: var(--war-color-primary);
        --war-toggle-button-text: var(--war-color-on-primary);
        --war-toggle-button-stroke: var(--war-color-primary);
      }
      [part~='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-togg-gap, var(--war-space-xs));
        min-block-size: var(--war-togg-height, var(--war-control-block-size));
        padding-inline: var(
          --war-togg-padding-inline,
          var(--war-control-padding-inline)
        );
        border: var(--war-border-width) solid
          var(
            --war-togg-border-color,
            var(--war-toggle-button-border, var(--war-toggle-button-stroke))
          );
        border-radius: var(
          --war-togg-radius,
          var(--war-toggle-button-radius, var(--war-radius-md))
        );
        inline-size: var(--war-toggle-button-inline-size, auto);
        background: var(--war-togg-bg, var(--war-color-surface));
        color: var(--war-togg-color, var(--war-toggle-button-stroke));
        font: inherit;
        font-family: var(
          --war-togg-font-family,
          system-ui,
          -apple-system,
          'Segoe UI',
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans CJK SC',
          'Noto Sans Devanagari',
          sans-serif
        );
        font-weight: var(
          --war-togg-font-weight,
          var(--war-font-weight-semibold)
        );
        cursor: pointer;
      }
      [part~='base'][aria-pressed='true'] {
        background: var(
          --war-togg-pressed-bg,
          var(--war-toggle-button-background, var(--war-toggle-button-fill))
        );
        color: var(
          --war-togg-pressed-color,
          var(--war-toggle-button-foreground, var(--war-toggle-button-text))
        );
      }
      [part~='base'][aria-readonly='true'] {
        cursor: default;
      }
      [part~='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      :host([size='xs']) [part~='base'],
      :host([size='sm']) [part~='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part~='base'],
      :host([size='xl']) [part~='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([shape='square']) [part~='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part~='base'] {
        border-radius: 999px;
      }
      :host([shape='circle']) [part~='base'] {
        border-radius: 50%;
        aspect-ratio: 1;
        padding-inline: var(--war-space-xs);
      }
      [part='label'] {
        unicode-bidi: isolate;
        line-height: var(--war-togg-line-height, 1.4);
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([wrap-label]) [part='label'] {
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: center;
      }
      :host {
        max-inline-size: 100%;
      }
      [part='icon'],
      [part='indicator'],
      [part='shortcut'] {
        flex: none;
      }
      [part~='base'] {
        transition:
          background-color var(--_td, 150ms),
          border-color var(--_td, 150ms),
          color var(--_td, 150ms),
          box-shadow var(--_td, 150ms);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        line-height: 1;
      }
      [part~='base']:hover:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 10%, transparent);
      }
      [part~='base']:active:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 20%, transparent);
      }
      :host([density='compact']) [part~='base'] {
        padding-inline: var(--war-space-sm);
        min-block-size: calc(
          var(--war-control-block-size) - var(--war-space-xs)
        );
      }
      :host([density='spacious']) [part~='base'] {
        padding-inline: calc(
          var(--war-control-padding-inline) + var(--war-space-sm)
        );
      }
      :host {
        vertical-align: middle;
      }
      [part='icon'],
      [part='badge'],
      [part='indicator'],
      [part='shortcut'],
      [part='spinner'] {
        display: inline-flex;
        align-items: center;
        align-self: center;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) [part~='base'] {
          transition: none;
        }
      }
      [part~='base']:focus-visible {
        outline: var(
            --war-togg-focus-ring-width,
            var(--war-focus-ring-width, 2px)
          )
          solid
          var(
            --war-togg-focus-ring-color,
            var(--war-color-focus-ring, currentColor)
          );
        outline-offset: 2px;
      }
      [part~='base']:focus:not(:focus-visible) {
        outline: none;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (pointer: coarse) {
        [part~='base'] {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part~='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part~='base']:hover:not([aria-disabled='true']) {
          border-color: Highlight;
        }
        [part~='base'][aria-pressed='true'] {
          background: Highlight;
          color: HighlightText;
          border-style: double;
          border-width: 4px;
        }
        [part~='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
          border-style: dashed;
        }
        [part~='base']:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
      }
      [part='indicator'][data-kind='dot']::before {
        content: '';
        display: inline-block;
        inline-size: 0.5em;
        block-size: 0.5em;
        border-radius: 50%;
        background: currentColor;
      }
      [part='indicator'][data-kind='check']::before {
        content: '\\2713';
      }
      ${_("toggle-button")}
      ${j()}
    `];
	localizer = new s(this);
	announced;
	warned = !1;
	pointerType;
	refocus = !1;
	pressedState = !1;
	controlled = !1;
	writing = !1;
	initialized = !1;
	interacted = !1;
	keyActivation = !1;
	isDirty = !1;
	isTouched = !1;
	history = [];
	internals = typeof this.attachInternals == "function" ? this.attachInternals() : void 0;
	constructor() {
		super(), this.defaultPressed = !1, this.slotText = "", this.loading = !1, this.wrapLabel = !1, this.animated = !0, this.announceChanges = !0, this.respectReducedMotion = !0, this.liveText = "", this.transitionDuration = 150, this.ignoreModifiers = !1, this.name = "", this.submitWhenUnpressed = !1, this.disabled = !1, this.readOnly = !1, this.trackHistory = !1, this.label = "", this.size = "md", this.disabledByForm = !1;
	}
	get effectiveLocale() {
		return u(this.locale, l(this, "locale"), this.localizer.locale);
	}
	get pressed() {
		return this.pressedState;
	}
	set pressed(e) {
		let t = this.pressedState;
		e == null ? this.writing || (this.controlled = !1) : (this.writing || (this.controlled = !0), this.pressedState = !!e, this.requestUpdate("pressed", t));
	}
	get value() {
		return this.valueFor(this.pressedState);
	}
	set value(e) {
		this.pressedValue = e ?? void 0;
	}
	get dirty() {
		return this.isDirty;
	}
	get touched() {
		return this.isTouched;
	}
	get form() {
		return this.internals?.form ?? this.closest("form");
	}
	formDisabledCallback(e) {
		this.disabledByForm = e;
	}
	formResetCallback() {
		this.reset();
	}
	click() {
		this.renderRoot.querySelector("[part~=base]")?.click();
	}
	focus(e) {
		this.renderRoot.querySelector("[part~=base]")?.focus(e);
	}
	blur() {
		this.renderRoot.querySelector("[part~=base]")?.blur();
	}
	isPressed() {
		return this.pressedState;
	}
	setPressed(e) {
		return this.commit(!!e, "programmatic"), this.pressedState;
	}
	toggle() {
		return this.guarded(!this.pressedState);
	}
	press() {
		return this.guarded(!0);
	}
	unpress() {
		return this.guarded(!1);
	}
	reset(e) {
		this.commit(e ?? this.defaultPressed, "programmatic"), this.isDirty = !1, this.isTouched = !1, this.interacted = !1, this.syncFlags();
	}
	markAsTouched() {
		this.isTouched = !0, this.syncFlags();
	}
	markAsPristine() {
		this.isDirty = !1, this.syncFlags();
	}
	getToggleHistory() {
		return this.history.map((e) => ({ ...e }));
	}
	clearToggleHistory() {
		this.history = [];
	}
	valueFor(e) {
		return e ? this.pressedValue ?? "true" : this.unpressedValue ?? "false";
	}
	get hardDisabled() {
		return this.disabled || this.disabledByForm;
	}
	guarded(e) {
		return !this.hardDisabled && !this.readOnly && this.commit(e, "programmatic"), this.pressedState;
	}
	write(e) {
		this.writing = !0;
		try {
			this.pressed = e;
		} finally {
			this.writing = !1;
		}
		this.setAttribute("data-war-pressed", String(e));
	}
	record(e, t) {
		this.trackHistory && this.feature("history")?.record(this, e, t);
	}
	commit(e, t) {
		let n = this.pressedState;
		e !== n && (this.write(e), this.interacted = !0, this.record(n, t), this.emit("change", {
			pressed: e,
			previousPressed: n,
			value: this.valueFor(e),
			source: t
		}));
	}
	syncFlags() {
		this.setAttribute("data-war-pressed", String(this.pressedState)), this.toggleAttribute("data-war-disabled", this.hardDisabled), this.toggleAttribute("data-war-readonly", this.readOnly), this.setAttribute("data-war-variant", this.variant ?? "outlined"), this.setAttribute("data-war-size", this.size), this.toggleAttribute("data-dirty", this.isDirty), this.toggleAttribute("data-touched", this.isTouched);
	}
	syncForm() {
		if (!this.internals?.setFormValue) return;
		let e = !this.hardDisabled && (this.pressedState || this.submitWhenUnpressed);
		this.internals.setFormValue(e ? this.value : null);
	}
	willUpdate(e) {
		let t = this.renderRoot.querySelector("[part~=base]");
		try {
			this.refocus = !!t && this.shadowRoot?.activeElement === t;
		} catch {
			this.refocus = !1;
		}
		this.initialized ? e.has("defaultPressed") && !this.controlled && !this.interacted && this.write(this.defaultPressed) : (this.initialized = !0, this.controlled || this.write(this.defaultPressed)), e.has("size") && (this.size = h(this.size, g, "md")), e.has("tone") && this.tone !== void 0 && (this.tone = h(this.tone, p, void 0)), e.has("appearance") && this.appearance !== void 0 && (this.appearance = h(this.appearance, v, void 0)), e.has("theme") && this.theme !== void 0 && (this.theme = T(this.theme, C, void 0)), e.has("variant") && this.variant !== void 0 && (this.variant = T(this.variant, x, void 0)), e.has("color") && this.color !== void 0 && (this.color = T(this.color, S, void 0)), e.has("align") && this.align !== void 0 && (this.align = T(this.align, w, void 0));
		let n = this.density ?? O(this);
		n ? this.setAttribute("data-density", n) : this.removeAttribute("data-density"), e.has("shape") && this.shape !== void 0 && (this.shape = h(this.shape, m, void 0));
	}
	updated() {
		this.syncFlags(), this.syncForm(), this.announceState(), this.warnUnlabelled();
		let e = this.renderRoot.querySelector("[part~=base]");
		this.refocus && e && this.shadowRoot?.activeElement !== e && e.focus({ preventScroll: !0 }), this.refocus = !1;
	}
	announceState() {
		let e = this.pressedState;
		this.announced === void 0 ? this.announced = e : e !== this.announced && (this.announced = e, this.announceChanges && (this.liveText = (e ? this.pressedLabel : this.unpressedLabel)?.trim() || d(this.effectiveLocale, e, this.i18n)));
	}
	warnUnlabelled() {
		this.warned || this.label.trim() || this.slotText || this.pressedLabel || this.unpressedLabel || this.labelledBy || this.getAttribute("aria-label") || this.getAttribute("aria-labelledby") || (this.warned = !0, a("war-toggle-button", "has no visible text, label, aria-label or labelled-by: screen readers cannot name it."));
	}
	handlePointerDown = (e) => {
		this.pointerType = e.pointerType || void 0;
	};
	handleKeydown = (e) => {
		(e.key === "Enter" || e.key === " ") && e.repeat ? e.preventDefault() : (e.key === "Enter" || e.key === " ") && (this.keyActivation = !0);
	};
	handleBlur = () => {
		this.keyActivation = !1, this.isTouched = !0, this.syncFlags();
	};
	handleClick = (e) => {
		let t = this.keyActivation || e.detail === 0;
		if (this.keyActivation = !1, this.hardDisabled || this.readOnly || this.loading) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		if (this.ignoreModifiers && (e.ctrlKey || e.metaKey || e.altKey)) {
			e.preventDefault();
			return;
		}
		let n = this.pressedState, r = !n, i = t ? void 0 : this.pointerType, a = {
			...i ? { pointerType: i } : {},
			pressed: r,
			previousPressed: n,
			value: this.valueFor(r),
			source: t ? "keyboard" : "pointer"
		};
		this.emit("input", a, { cancelable: !0 }) && this.emit("change", a, { cancelable: !0 }) ? ((!this.controlled || this.closest("war-toggle-group[exclusive]")) && this.write(r), this.pressedState !== n && (this.interacted = !0, this.isDirty = !0, this.record(n, a.source), this.syncFlags())) : e.preventDefault();
	};
	firstUpdated() {
		let e = Array.from(this.childNodes).filter((e) => !(e instanceof Element && e.hasAttribute("slot"))).map((e) => e.textContent ?? "").join("").trim();
		e && e !== this.slotText && (this.slotText = e);
	}
	onSlot = (e) => {
		let t = e.target;
		this.slotText = t.assignedNodes({ flatten: !0 }).map((e) => e.textContent ?? "").join("").trim();
	};
	render() {
		let e = this.pressedState, t = (e ? this.pressedLabel : this.unpressedLabel) || this.label.trim() || this.slotText || "", a = (e ? this.pressedIcon : this.unpressedIcon) || this.icon, o = this.indicator === "check" || this.indicator === "dot" ? this.indicator : void 0, s = b(this, this.describedBy), l = !!(this.pressedLabel || this.unpressedLabel);
		return n`<button
        part="base button"
        type="button"
        ?disabled=${this.hardDisabled}
        aria-pressed=${String(e)}
        aria-busy=${i(this.loading ? "true" : void 0)}
        aria-disabled=${i(this.hardDisabled ? "true" : void 0)}
        aria-readonly=${i(this.readOnly ? "true" : void 0)}
        aria-label=${i(b(this, this.labelledBy) || this.getAttribute("aria-label") || (l ? t : this.label.trim() || t) || void 0)}
        aria-describedby=${i(s ? "desc" : void 0)}
        aria-keyshortcuts=${i(this.shortcut || void 0)}
        title=${i(this.tooltip || (this.shortcut ? `${t} (${this.shortcut})` : void 0))}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
        @pointerdown=${this.handlePointerDown}
        data-pressed=${String(e)}
        style=${`--_td:${this.animated && !c() ? Math.max(0, Number(this.transitionDuration) || 0) : 0}ms`}
        @blur=${this.handleBlur}
      >
        ${this.renderFeature("loading")}
        ${o && e ? n`<span part="indicator" data-kind=${o} aria-hidden="true"></span>` : r}
        <span part="start"
          ><slot name="start"></slot><slot name="prefix"></slot
        ></span>
        ${a ? n`<span part="icon" aria-hidden="true">${a}</span>` : r}
        <span part="slotted-icon"
          ><slot name="icon"></slot
          >${e ? n`<slot name="pressed-icon"></slot>` : n`<slot name="unpressed-icon"></slot>`}</span
        >
        <span part="label" dir="auto"
          >${l ? t : r}<slot
            ?hidden=${l}
            @slotchange=${this.onSlot}
          ></slot
        ></span>
        ${this.renderFeature("badge")}
        ${this.renderFeature("shortcut")}
        <span part="end"
          ><slot name="end"></slot><slot name="suffix"></slot
        ></span></button
      >${s ? n`<span id="desc" class="sr">${s}</span>` : r}<span
        part="live"
        class="sr"
        role="status"
        aria-live="polite"
        >${this.liveText}</span
      >`;
	}
};
o("toggle-button", P);
function F(e) {
	typeof customElements > "u" || customElements.get(e) || customElements.define(e, class extends P {});
}
export { D as i, P as n, F as r, M as t };
