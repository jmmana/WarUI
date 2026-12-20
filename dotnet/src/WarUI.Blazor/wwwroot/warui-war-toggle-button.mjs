import { i as e, r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-war-element.mjs";
import { n as a } from "./warui-dev-warn.mjs";
import { t as o } from "./warui-registration.mjs";
import { t as s } from "./warui-localize-controller.mjs";
import { t as c } from "./warui-if-defined.mjs";
import { t as l } from "./warui-features.mjs";
import { i as u, n as d, o as f, r as p, s as m, t as h } from "./warui-variants.mjs";
import { i as g, l as _, o as v, u as y } from "./warui-toggle-button-intl.mjs";
// packages/components/dist/components/toggle-button/toggle-button-visual.js
var b = [
	"outlined",
	"filled",
	"ghost",
	"soft"
], x = [
	"default",
	"primary",
	"success",
	"warning",
	"danger"
], S = [
	"auto",
	"light",
	"dark",
	"high-contrast"
], C = [
	"center",
	"start",
	"space-between"
];
function w(e, t, n) {
	return typeof e == "string" && t.includes(e) ? e : n;
}
function T(e, t) {
	let n = e;
	for (; n;) {
		if (n instanceof Element && n.matches(t)) return n;
		n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null);
	}
	return null;
}
function E(e) {
	let t = T(e, "[data-theme]")?.getAttribute("data-theme");
	return t === "dark" || t === "light" || t === "high-contrast" ? t : T(e, ".dark") || e.ownerDocument.defaultView?.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function D(e) {
	let t = (e.parentNode ? T(e.parentElement ?? e, "[density]") : null)?.getAttribute("density");
	return t === "compact" || t === "spacious" ? t : void 0;
}
var O = {
	default: "neutral",
	primary: "primary",
	success: "success",
	warning: "warning",
	danger: "danger"
};
function k(e, t) {
	let n = (e) => `var(--war-color-${e})`, r = (e, t, n) => `--war-toggle-button-fill: ${e}; --war-toggle-button-text: ${t}; --war-toggle-button-stroke: ${n};`;
	return t === "outlined" ? r(n("surface"), n(e), n(e)) : t === "filled" ? r(n(e), n(`on-${e}`), n(e)) : r(n(`${e}-container`), n(`on-${e}-container`), n(e));
}
var A = "\n:host([variant='ghost']) [part~='base'] {\n  border-color: var(--war-togg-border-color, transparent);\n}\n:host([variant='ghost']) [part~='base']:not([aria-pressed='true']) {\n  background: var(--war-togg-bg, transparent);\n}\n:host([theme='light']) { color-scheme: light; }\n:host([theme='dark']) { color-scheme: dark; }\n:host([theme='high-contrast']) [part~='base'] {\n  border: 2px solid CanvasText;\n  background: Canvas;\n  color: CanvasText;\n}\n:host([theme='high-contrast']) [part~='base'][aria-pressed='true'] {\n  background: Highlight;\n  color: HighlightText;\n  border-color: Highlight;\n}\n:host([full-width]) { display: block; }\n:host([full-width]) [part~='base'] { inline-size: 100%; }\n:host([align='start']) [part~='base'] { justify-content: flex-start; }\n:host([align='center']) [part~='base'] { justify-content: center; }\n:host([align='space-between']) [part~='base'] { justify-content: space-between; }\n:host([size='xs']) [part~='base'] { min-block-size: var(--war-togg-height, 1.5rem); padding-inline: var(--war-space-xs); }\n:host([size='sm']) [part~='base'] { min-block-size: var(--war-togg-height, 2rem); }\n:host([size='md']) [part~='base'] { min-block-size: var(--war-togg-height, var(--war-control-block-size)); }\n:host([size='lg']) [part~='base'] { min-block-size: var(--war-togg-height, 3rem); }\n:host([data-density='compact']) [part~='base'] {\n  padding-inline: var(--war-space-sm);\n}\n:host([data-density='spacious']) [part~='base'] {\n  padding-inline: calc(var(--war-control-padding-inline) + var(--war-space-sm));\n}\n[part~='slotted-icon'] { display: contents; }\n:host([disabled]) [part~='base'] { cursor: not-allowed; }\n:host([variant='ghost'][disabled]) [part~='base'] {\n  background: transparent;\n  border-color: transparent;\n}\n:host([read-only]) [part~='base']:hover,\n:host([read-only]) [part~='base']:active {\n  box-shadow: none;\n}\n@media print {\n  [part~='base'] {\n    print-color-adjust: exact;\n    -webkit-print-color-adjust: exact;\n    border: 1px solid CanvasText;\n    background: Canvas;\n    color: CanvasText;\n  }\n  [part~='base'][aria-pressed='true'] {\n    border: 3px double CanvasText;\n    font-weight: bold;\n    text-decoration: underline;\n  }\n}\n";
function j() {
	let t = [];
	for (let e of b) t.push(`:host([variant='${e}']) { ${k("primary", e)} }`);
	for (let e of x) t.push(`:host([color='${e}']) { ${k(O[e] ?? "neutral", "filled")} }`);
	for (let e of x) for (let n of b) t.push(`:host([color='${e}'][variant='${n}']) { ${k(O[e] ?? "neutral", n)} }`);
	return t.push(A), e(t.join("\n"));
}
// packages/components/dist/components/toggle-button/toggle-button-styles.js
var M = t`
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
      ${m("toggle-button")}
      ${j()}
    `, N = 100;
// packages/components/dist/components/toggle-button/toggle-button-a11y.js
function P(e, t) {
	if (!t?.trim()) return "";
	let n = e.getRootNode();
	return t.split(/\s+/).filter(Boolean).map((e) => (n.getElementById?.(e)?.textContent ?? "").trim()).filter(Boolean).join(" ");
}
// packages/components/dist/components/toggle-button/toggle-button-host.js
function F(e) {
	return e;
}
// packages/components/dist/components/toggle-button/toggle-button-converters.js
var I = {
	fromAttribute: (e) => e !== null && e !== "false",
	toAttribute: (e) => e ? "" : null
}, L = class extends i {
	static properties = {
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
	constructor() {
		super(), this.slotText = "", this.wrapLabel = !1, this.disabledByForm = !1;
	}
}, R = class extends L {
	static properties = {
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
		shortcut: { reflect: !0 }
	};
	constructor() {
		super(), this.loading = !1, this.respectReducedMotion = !0, this.liveText = "";
	}
}, z = class extends R {
	static properties = {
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
		}
	};
	constructor() {
		super(), this.animated = !0, this.announceChanges = !0, this.transitionDuration = 150, this.ignoreModifiers = !1, this.size = "md";
	}
}, B = class extends z {
	static properties = {
		pressed: {
			converter: I,
			reflect: !0,
			noAccessor: !0
		},
		defaultPressed: {
			attribute: "default-pressed",
			converter: I
		},
		pressedValue: { attribute: "pressed-value" },
		unpressedValue: { attribute: "unpressed-value" },
		value: {
			type: String,
			noAccessor: !0
		},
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
		label: { reflect: !0 }
	};
	constructor() {
		super(), this.defaultPressed = !1, this.name = "", this.submitWhenUnpressed = !1, this.disabled = !1, this.readOnly = !1, this.trackHistory = !1, this.label = "";
	}
	get pressed() {
		return F(this).pressedState;
	}
	set pressed(e) {
		let t = F(this), n = t.pressedState;
		e == null ? t.writing || (t.controlled = !1) : (t.writing || (t.controlled = !0), t.pressedState = !!e, this.requestUpdate("pressed", n));
	}
	get value() {
		let e = F(this);
		return e.valueFor(e.pressedState);
	}
	set value(e) {
		this.pressedValue = e ?? void 0;
	}
}, V = class extends B {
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
}, H = class extends V {
	get effectiveLocale() {
		let e = F(this);
		return v(this.locale, _(this, "locale"), e.localizer.locale);
	}
	get dirty() {
		return F(this).isDirty;
	}
	get touched() {
		return F(this).isTouched;
	}
	get form() {
		return F(this).internals?.form ?? this.closest("form");
	}
	formDisabledCallback(e) {
		let t = F(this);
		t.disabledByForm = e;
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
		return F(this).pressedState;
	}
	setPressed(e) {
		let t = F(this);
		return t.commit(!!e, "programmatic"), t.pressedState;
	}
	toggle() {
		let e = F(this);
		return e.guarded(!e.pressedState);
	}
	press() {
		return F(this).guarded(!0);
	}
	unpress() {
		return F(this).guarded(!1);
	}
	reset(e) {
		let t = F(this);
		t.commit(e ?? this.defaultPressed, "programmatic"), t.isDirty = !1, t.isTouched = !1, t.interacted = !1, t.syncFlags();
	}
	markAsTouched() {
		let e = F(this);
		e.isTouched = !0, e.syncFlags();
	}
	markAsPristine() {
		let e = F(this);
		e.isDirty = !1, e.syncFlags();
	}
	getToggleHistory() {
		return F(this).history.map((e) => ({ ...e }));
	}
	clearToggleHistory() {
		let e = F(this);
		e.history = [];
	}
}, U = class extends H {
	valueFor(e) {
		return e ? this.pressedValue ?? "true" : this.unpressedValue ?? "false";
	}
	get hardDisabled() {
		let e = F(this);
		return this.disabled || e.disabledByForm;
	}
	guarded(e) {
		let t = F(this);
		return !this.hardDisabled && !this.readOnly && this.commit(e, "programmatic"), t.pressedState;
	}
	write(e) {
		let t = F(this);
		t.writing = !0;
		try {
			this.pressed = e;
		} finally {
			t.writing = !1;
		}
		this.setAttribute("data-war-pressed", String(e));
	}
	record(e, t) {
		this.trackHistory && this.feature("history")?.record(this, e, t);
	}
	commit(e, t) {
		let n = F(this), r = n.pressedState;
		e !== r && (this.write(e), n.interacted = !0, this.record(r, t), this.emit("change", {
			pressed: e,
			previousPressed: r,
			value: this.valueFor(e),
			source: t
		}));
	}
	syncFlags() {
		let e = F(this);
		this.setAttribute("data-war-pressed", String(e.pressedState)), this.toggleAttribute("data-war-disabled", this.hardDisabled), this.toggleAttribute("data-war-readonly", this.readOnly), this.setAttribute("data-war-variant", this.variant ?? "outlined"), this.setAttribute("data-war-size", this.size), this.toggleAttribute("data-dirty", e.isDirty), this.toggleAttribute("data-touched", e.isTouched);
	}
	syncForm() {
		let e = F(this);
		if (!e.internals?.setFormValue) return;
		let t = !this.hardDisabled && (e.pressedState || this.submitWhenUnpressed);
		e.internals.setFormValue(t ? this.value : null);
	}
}, W = class extends U {
	willUpdate(e) {
		let t = F(this), n = this.renderRoot.querySelector("[part~=base]");
		try {
			t.refocus = !!n && this.shadowRoot?.activeElement === n;
		} catch {
			t.refocus = !1;
		}
		t.initialized ? e.has("defaultPressed") && !t.controlled && !t.interacted && t.write(this.defaultPressed) : (t.initialized = !0, t.controlled || t.write(this.defaultPressed)), e.has("size") && (this.size = f(this.size, p, "md")), e.has("tone") && this.tone !== void 0 && (this.tone = f(this.tone, u, void 0)), e.has("appearance") && this.appearance !== void 0 && (this.appearance = f(this.appearance, h, void 0)), e.has("theme") && this.theme !== void 0 && (this.theme = w(this.theme, S, void 0)), e.has("variant") && this.variant !== void 0 && (this.variant = w(this.variant, b, void 0)), e.has("color") && this.color !== void 0 && (this.color = w(this.color, x, void 0)), e.has("align") && this.align !== void 0 && (this.align = w(this.align, C, void 0));
		let r = this.density ?? D(this);
		r ? this.setAttribute("data-density", r) : this.removeAttribute("data-density"), e.has("shape") && this.shape !== void 0 && (this.shape = f(this.shape, d, void 0));
	}
	updated() {
		let e = F(this);
		e.syncFlags(), e.syncForm(), e.announceState(), e.warnUnlabelled();
		let t = this.renderRoot.querySelector("[part~=base]");
		e.refocus && t && this.shadowRoot?.activeElement !== t && t.focus({ preventScroll: !0 }), e.refocus = !1;
	}
	firstUpdated() {
		let e = F(this), t = Array.from(this.childNodes).filter((e) => !(e instanceof Element && e.hasAttribute("slot"))).map((e) => e.textContent ?? "").join("").trim();
		t && t !== e.slotText && (e.slotText = t);
	}
}, G = class extends W {
	announceState() {
		let e = F(this), t = e.pressedState;
		e.announced === void 0 ? e.announced = t : t !== e.announced && (e.announced = t, this.announceChanges && (e.liveText = (t ? this.pressedLabel : this.unpressedLabel)?.trim() || y(this.effectiveLocale, t, this.i18n)));
	}
	warnUnlabelled() {
		let e = F(this);
		e.warned || this.label.trim() || e.slotText || this.pressedLabel || this.unpressedLabel || this.labelledBy || this.getAttribute("aria-label") || this.getAttribute("aria-labelledby") || (e.warned = !0, a("war-toggle-button", "has no visible text, label, aria-label or labelled-by: screen readers cannot name it."));
	}
}, K = class extends G {
	handlePointerDown = (e) => {
		let t = F(this);
		t.pointerType = e.pointerType || void 0;
	};
	handleKeydown = (e) => {
		let t = F(this);
		(e.key === "Enter" || e.key === " ") && e.repeat ? e.preventDefault() : (e.key === "Enter" || e.key === " ") && (t.keyActivation = !0);
	};
	handleBlur = () => {
		let e = F(this);
		e.keyActivation = !1, e.isTouched = !0, e.syncFlags();
	};
	handleClick = (e) => {
		let t = F(this), n = t.keyActivation || e.detail === 0;
		if (t.keyActivation = !1, t.hardDisabled || this.readOnly || this.loading) {
			e.preventDefault(), e.stopImmediatePropagation();
			return;
		}
		if (this.ignoreModifiers && (e.ctrlKey || e.metaKey || e.altKey)) {
			e.preventDefault();
			return;
		}
		let r = t.pressedState, i = !r, a = n ? void 0 : t.pointerType, o = {
			...a ? { pointerType: a } : {},
			pressed: i,
			previousPressed: r,
			value: t.valueFor(i),
			source: n ? "keyboard" : "pointer"
		};
		this.emit("input", o, { cancelable: !0 }) && this.emit("change", o, { cancelable: !0 }) ? ((!t.controlled || this.closest("war-toggle-group[exclusive]")) && t.write(i), t.pressedState !== r && (t.interacted = !0, t.isDirty = !0, t.record(r, o.source), t.syncFlags())) : e.preventDefault();
	};
	onSlot = (e) => {
		let t = F(this);
		t.slotText = e.target.assignedNodes({ flatten: !0 }).map((e) => e.textContent ?? "").join("").trim();
	};
}, q = class extends K {
	render() {
		let e = F(this), t = e.pressedState, i = (t ? this.pressedLabel : this.unpressedLabel) || this.label.trim() || e.slotText || "", a = (t ? this.pressedIcon : this.unpressedIcon) || this.icon, o = this.indicator === "check" || this.indicator === "dot" ? this.indicator : void 0, s = P(this, this.describedBy), l = !!(this.pressedLabel || this.unpressedLabel);
		return n`<button
        part="base button"
        type="button"
        ?disabled=${e.hardDisabled}
        aria-pressed=${String(t)}
        aria-busy=${c(this.loading ? "true" : void 0)}
        aria-disabled=${c(e.hardDisabled ? "true" : void 0)}
        aria-readonly=${c(this.readOnly ? "true" : void 0)}
        aria-label=${c(P(this, this.labelledBy) || this.getAttribute("aria-label") || (l ? i : this.label.trim() || i) || void 0)}
        aria-describedby=${c(s ? "desc" : void 0)}
        aria-keyshortcuts=${c(this.shortcut || void 0)}
        title=${c(this.tooltip || (this.shortcut ? `${i} (${this.shortcut})` : void 0))}
        @click=${e.handleClick}
        @keydown=${e.handleKeydown}
        @pointerdown=${e.handlePointerDown}
        data-pressed=${String(t)}
        style=${`--_td:${this.animated && !g() ? Math.max(0, Number(this.transitionDuration) || 0) : 0}ms`}
        @blur=${e.handleBlur}
      >
        ${this.renderBody(t, i, a, o, l)}</button
      >${s ? n`<span id="desc" class="sr">${s}</span>` : r}<span
        part="live"
        class="sr"
        role="status"
        aria-live="polite"
        >${e.liveText}</span
      >`;
	}
	renderBody(e, t, i, a, o) {
		let s = F(this);
		return n`
        ${this.renderFeature("loading")}
        ${a && e ? n`<span part="indicator" data-kind=${a} aria-hidden="true"></span>` : r}
        <span part="start"
          ><slot name="start"></slot><slot name="prefix"></slot
        ></span>
        ${i ? n`<span part="icon" aria-hidden="true">${i}</span>` : r}
        <span part="slotted-icon"
          ><slot name="icon"></slot
          >${e ? n`<slot name="pressed-icon"></slot>` : n`<slot name="unpressed-icon"></slot>`}</span
        >
        <span part="label" dir="auto"
          >${o ? t : r}<slot
            ?hidden=${o}
            @slotchange=${s.onSlot}
          ></slot
        ></span>
        ${this.renderFeature("badge")}
        ${this.renderFeature("shortcut")}
        <span part="end"
          ><slot name="end"></slot><slot name="suffix"></slot
        ></span>
      `;
	}
}, J = class extends q {
	static formAssociated = !0;
	static features = l({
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
	static styles = [i.styles, M];
	constructor() {
		super();
	}
};
o("toggle-button", J);
function Y(e) {
	typeof customElements > "u" || customElements.get(e) || customElements.define(e, class extends J {});
}
export { E as i, Y as n, N as r, J as t };
