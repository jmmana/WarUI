import { t as e } from "./warui-rolldown-runtime.mjs";
import { r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { t as a } from "./warui-registration.mjs";
import { t as o } from "./warui-war-element.mjs";
import { o as s } from "./warui-text-box-logic.mjs";
import { a as c, i as l } from "./warui-text-box-multiline.mjs";
import { t as u } from "./warui-localize-controller.mjs";
import { Sn as d, x as f } from "./warui-window.mjs";
import { t as p } from "./warui-features.mjs";
// packages/components/dist/components/text-box/text-box-styles.js
var m = t`
  :host {
    display: inline-block;
    min-inline-size: 0;
  }
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']) {
    color-scheme: dark;
  }
  :host {
    font-family: var(--war-textbox-font-family, inherit);
  }
  .root {
    display: grid;
    gap: var(--war-textbox-label-gap, var(--war-space-xs, 4px));
  }
  label {
    unicode-bidi: isolate;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-size: var(--war-textbox-label-font-size, inherit);
    font-weight: var(--war-textbox-label-font-weight, inherit);
  }
  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .field {
    display: flex;
    align-items: center;
    gap: var(--war-textbox-adornment-gap, var(--war-space-xs, 4px));
    min-block-size: calc(
      var(--war-textbox-height, 2.5rem) * var(--war-density-scale, 1)
    );
    padding-block: var(--war-textbox-padding-block, 0);
    padding-inline: var(
        --war-textbox-padding-inline-start,
        var(--war-textbox-padding-inline, var(--war-space-sm, 8px))
      )
      var(
        --war-textbox-padding-inline-end,
        var(--war-textbox-padding-inline, var(--war-space-sm, 8px))
      );
    background: var(--war-textbox-bg, var(--war-color-surface, Canvas));
    color: var(--war-textbox-fg, var(--war-color-on-surface, CanvasText));
    font-size: var(--war-textbox-font-size, inherit);
    line-height: var(--war-textbox-line-height, normal);
    border: 1px solid
      var(--war-textbox-border-color, var(--war-color-border, GrayText));
    border-inline-start-width: var(--war-textbox-border-start-width, 1px);
    border-radius: var(--war-textbox-radius, var(--war-radius-sm, 4px));
    transition:
      border-color
        calc(
          var(--war-motion-focus-duration, 120ms) * var(--war-motion-scale, 1)
        )
        var(--war-motion-focus-easing, ease),
      outline-color
        calc(
          var(--war-motion-focus-duration, 120ms) * var(--war-motion-scale, 1)
        )
        var(--war-motion-focus-easing, ease);
  }
  .field:hover {
    border-color: var(
      --war-textbox-hover-border-color,
      var(--war-textbox-border-color, var(--war-color-border, GrayText))
    );
  }
  .field:focus-within {
    outline: var(--war-textbox-focus-ring-width, var(--war-focus-width, 2px))
      var(--war-textbox-focus-ring-style, solid)
      var(
        --war-textbox-focus-ring-color,
        var(--war-color-focus-ring, Highlight)
      );
    outline-offset: var(--war-textbox-focus-ring-offset, 2px);
    border-color: var(
      --war-textbox-focus-border-color,
      var(--war-textbox-border-color, var(--war-color-border, GrayText))
    );
  }
  .field[data-invalid] {
    border-color: var(
      --war-textbox-invalid-border-color,
      var(--war-color-danger, Mark)
    );
    border-width: 2px;
  }
  input {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    outline: 0;
  }
  textarea {
    flex: 1;
    min-inline-size: 0;
    font: inherit;
    line-height: 1.5;
    color: inherit;
    background: transparent;
    border: 0;
    outline: 0;
    padding-block: var(--war-space-xs, 4px);
    resize: none;
  }
  textarea::placeholder,
  input::placeholder,
  .helper {
    color: var(--war-color-on-surface-muted, GrayText);
    opacity: 1;
  }
  input:disabled {
    cursor: not-allowed;
  }
  .field[data-disabled] {
    opacity: 0.6;
    background: var(--war-textbox-disabled-bg, var(--war-textbox-bg));
    color: var(--war-textbox-disabled-fg, var(--war-textbox-fg));
  }
  .field[data-readonly] {
    background: var(--war-textbox-readonly-bg, var(--war-textbox-bg));
  }
  ::slotted(*) {
    color: var(--war-textbox-adornment-color, inherit);
    font-size: var(--war-textbox-adornment-size, inherit);
  }
  .affix {
    color: var(
      --war-textbox-adornment-color,
      var(--war-color-on-surface-muted, GrayText)
    );
    white-space: nowrap;
  }
  .optional,
  .counter {
    color: var(--war-color-on-surface-muted, GrayText);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .group {
    display: flex;
    align-items: stretch;
    min-width: 0;
  }

  .group > .field {
    flex: 1;
    min-width: 0;
  }

  .field input {
    min-width: var(--war-textbox-min-input-width, 4ch);
    scroll-margin-block: var(--war-textbox-scroll-margin, 4rem);
  }

  .field {
    flex-wrap: nowrap;
    cursor: text;
  }

  ::slotted([slot='before']) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  ::slotted([slot='after']) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .action {
    min-inline-size: var(--war-textbox-adornment-size, 1.5rem);
    min-block-size: var(--war-textbox-adornment-size, 1.5rem);
  }

  .action {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    min-inline-size: var(--war-textbox-min-target-size, 1.5rem);
    min-block-size: var(--war-textbox-min-target-size, 1.5rem);
    cursor: pointer;
    border-radius: var(--war-radius-sm, 4px);
  }
  .action:focus-visible {
    outline: var(--war-focus-width, 2px) solid
      var(--war-color-focus-ring, Highlight);
  }
  .spinner {
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid var(--war-color-border, GrayText);
    border-top-color: var(--war-color-focus-ring, Highlight);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 3s;
    }
  }
  :host([full-width]) {
    display: block;
  }
  :host([variant='filled']) .field {
    background: var(--war-color-surface-muted, ButtonFace);
    border-color: transparent;
  }
  :host([variant='underlined']) .field,
  :host([variant='borderless']) .field {
    border-color: transparent;
    border-radius: 0;
  }
  :host([variant='underlined']) .field {
    border-block-end: 2px solid var(--war-color-border, GrayText);
  }
  :host([size='xs']) .field {
    min-block-size: 1.5rem;
    font-size: 0.75rem;
  }
  :host([size='sm']) .field {
    min-block-size: 2rem;
    font-size: 0.875rem;
  }
  :host([size='lg']) .field {
    min-block-size: 3rem;
    font-size: 1.125rem;
  }
  :host([size='xl']) .field {
    min-block-size: 3.5rem;
    font-size: 1.25rem;
  }
  .helper,
  .error {
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .helper {
    color: var(
      --war-textbox-helper-color,
      var(--war-color-on-surface-muted, GrayText)
    );
    font-size: var(
      --war-textbox-helper-font-size,
      var(--war-font-size-sm, 0.875rem)
    );
    margin-block-start: var(--war-textbox-helper-gap, 0);
    overflow-wrap: anywhere;
  }
  .error {
    color: var(--war-textbox-error-color, var(--war-color-danger, CanvasText));
  }
  input,
  textarea {
    font-family: var(--war-textbox-value-font-family, inherit);
    accent-color: var(--war-textbox-accent, auto);
    caret-color: var(--war-textbox-accent, auto);
  }
  input::placeholder,
  textarea::placeholder {
    color: var(
      --war-textbox-placeholder-color,
      var(--war-color-on-surface-muted, GrayText)
    );
  }
  :host([density='compact']) {
    --war-density-scale: 0.8;
  }
  :host([density='comfortable']) {
    --war-density-scale: 1.2;
  }
  .label-row {
    display: flex;
    align-items: baseline;
    gap: var(--war-space-xs, 4px);
    min-inline-size: 0;
  }
  .hint-text {
    font-size: var(--war-font-size-sm, 0.875rem);
    border: 1px solid var(--war-color-border, GrayText);
    padding: var(--war-space-xs, 4px);
  }
  .root[data-placement='left'],
  .root[data-placement='inline'] {
    grid-template-columns:
      var(--war-textbox-label-width, max-content)
      minmax(0, 1fr);
    column-gap: var(--war-space-sm, 8px);
    align-items: center;
  }
  .root[data-placement='inline'] {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .root[data-placement='left'] > :not(.label-row),
  .root[data-placement='inline'] > :not(.label-row) {
    grid-column: 2;
  }
  .root[data-placement='floating'] {
    position: relative;
  }
  .root[data-placement='floating'] .label-row {
    position: absolute;
    z-index: 1;
    inset-inline-start: var(--war-space-sm, 8px);
    inset-block-start: var(--war-textbox-label-float-offset, 0.55rem);
    pointer-events: none;
    transform-origin: 0 0;
    transition: transform
      calc(var(--war-motion-label-duration, 150ms) * var(--war-motion-scale, 1))
      var(--war-motion-label-easing, ease);
  }
  .root[data-floated] .label-row {
    transform: translateY(-1.1rem)
      scale(var(--war-textbox-label-float-scale, 0.8));
  }
  .root[data-placement='floating'] .field {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] .label-row {
    margin-block-start: 0.6rem;
  }
  .root[data-placement='floating'] input::placeholder {
    opacity: 0;
  }
  .root[data-floated] input::placeholder {
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .field,
    .label-row {
      transition: none;
    }
  }
  :host([theme='high-contrast']) .field {
    background: Canvas;
    color: CanvasText;
    border: var(--war-textbox-border-width-hc, 2px) solid CanvasText;
  }
  @media (forced-colors: active) {
    .field {
      border-color: CanvasText;
    }
    .field:focus-within {
      outline-color: Highlight;
    }
    .field[data-invalid] {
      border-style: dashed;
    }
  }
  .note {
    font-size: var(--war-font-size-sm, 0.875rem);
    color: var(--war-color-on-surface-muted, GrayText);
  }
  .error ul {
    margin: 0;
    padding-inline-start: 1.2em;
  }
`, h = /* @__PURE__ */ new Map();
function g(e, t) {
	h.set(e, { ...t });
}
function _(e) {
	return h.get(e) ?? {};
}
function v(e) {
	let [t = 0, n = 0, r = 0] = [
		1,
		3,
		5
	].map((t) => {
		let n = parseInt(e.slice(t, t + 2), 16) / 255;
		return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function y(e, t) {
	let [n, r] = [v(e), v(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
// packages/components/dist/components/text-box/text-box-layout.js
var b = [
	[
		"label-placement",
		"data-war-label-placement",
		"labelPlacement",
		"top"
	],
	[
		"density",
		"data-war-density",
		"density",
		"standard"
	],
	[
		"size",
		"data-war-size",
		"size",
		"md"
	],
	[
		"variant",
		"data-war-variant",
		"variant",
		"outlined"
	],
	[
		"label-width",
		"data-war-label-width",
		"labelWidth",
		""
	]
];
function x(e) {
	let t = e;
	for (let [n, r, i, a] of b) {
		if (e.hasAttribute(n) || t[i] !== a) continue;
		let o = e.closest(`[${r}]`)?.getAttribute(r);
		o && e.setAttribute(n, o);
	}
}
function S(e, t) {
	return t && (e === "left" || e === "inline") ? "top" : e;
}
function C(e) {
	let t = e.closest("[data-war-align-labels]");
	if (!t) return;
	let n = [...t.querySelectorAll("war-text-box")], r = Math.max(0, ...n.map((e) => e.shadowRoot?.querySelector("label")?.scrollWidth ?? 0));
	if (r) for (let e of n) e.shadowRoot?.querySelector(".root")?.style.setProperty("--war-textbox-label-width", `${r}px`);
}
// packages/components/dist/components/text-box/text-box-assist.js
var w = {
	autocapitalize: "none",
	spellcheck: "false"
}, T = {
	email: {
		autocomplete: "email",
		inputmode: "email",
		...w
	},
	username: {
		autocomplete: "username",
		...w
	},
	"current-password": {
		autocomplete: "current-password",
		...w
	},
	"new-password": {
		autocomplete: "new-password",
		...w
	},
	"one-time-code": {
		autocomplete: "one-time-code",
		inputmode: "numeric",
		enterkeyhint: "done",
		...w
	},
	name: {
		autocomplete: "name",
		autocapitalize: "words"
	},
	tel: {
		autocomplete: "tel",
		inputmode: "tel"
	},
	url: {
		autocomplete: "url",
		inputmode: "url",
		...w
	},
	search: {
		autocomplete: "off",
		enterkeyhint: "search",
		inputmode: "search"
	}
};
function E(e) {
	return [
		e.section && `section-${e.section}`,
		e.address,
		e.contact,
		e.field,
		e.webauthn && "webauthn"
	].filter(Boolean).join(" ");
}
function D(e) {
	let t = [], n = e.autocomplete;
	return e.type === "password" && !n.includes("password") && t.push("Password fields need autocomplete=\"current-password\" or \"new-password\"."), n && n !== "off" && !e.name && t.push("Autofill needs a name attribute."), e.suggestions && n && n !== "off" && t.push("Suggestions and browser autofill will compete; use \"off\"."), t;
}
// packages/components/dist/components/text-box/war-text-box.js
var O = /* @__PURE__ */ e({ WarTextBox: () => L });
d("text-box", "en", f);
var k = {}, A = { setGlobalMessages(e) {
	k = { ...e };
} }, j = [
	"text",
	"password",
	"email",
	"url",
	"tel",
	"search"
], M = {
	valueMissing: "textBoxValueMissing",
	typeMismatch: "textBoxTypeMismatch",
	patternMismatch: "textBoxPatternMismatch",
	tooShort: "textBoxTooShort",
	tooLong: "textBoxTooLong"
}, N = 0, P = /* @__PURE__ */ new Set();
function F(e) {
	globalThis.process?.env?.NODE_ENV !== "production" && console.warn(`WarTextBox: ${e}`);
}
function I(e) {
	return Array.from(new Intl.Segmenter().segment(e), (e) => e.segment);
}
var L = class extends o {
	static formAssociated = !0;
	static properties = {
		value: {
			attribute: !1,
			noAccessor: !0
		},
		defaultValue: { attribute: "default-value" },
		hydrationPolicy: { attribute: "hydration-policy" },
		type: {},
		label: {},
		labelPlacement: { attribute: "label-placement" },
		visuallyHiddenLabel: {
			type: Boolean,
			attribute: "visually-hidden-label"
		},
		inputId: { attribute: "input-id" },
		placeholder: {},
		helperText: { attribute: "helper-text" },
		errorText: { attribute: "error-text" },
		invalid: { attribute: !1 },
		validate: { attribute: !1 },
		validationTrigger: { attribute: "validation-trigger" },
		messages: { attribute: !1 },
		messageFormatter: { attribute: !1 },
		required: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		name: { reflect: !0 },
		pattern: {},
		minLength: {
			type: Number,
			attribute: "minlength"
		},
		maxLength: {
			type: Number,
			attribute: "maxlength"
		},
		maxLengthMode: { attribute: "max-length-mode" },
		autocomplete: {},
		autofocus: { type: Boolean },
		mask: {},
		unmask: { type: Boolean },
		allowedChars: { attribute: "allowed-chars" },
		textCase: { attribute: "text-case" },
		trim: {},
		counter: {},
		countMode: { attribute: "count-mode" },
		maxWords: {
			type: Number,
			attribute: "max-words"
		},
		clearable: { type: Boolean },
		revealable: { type: Boolean },
		copyable: { type: Boolean },
		loading: { type: Boolean },
		prefixText: { attribute: "prefix-text" },
		suffixText: { attribute: "suffix-text" },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		fullWidth: {
			type: Boolean,
			attribute: "full-width",
			reflect: !0
		},
		showOptional: {
			type: Boolean,
			attribute: "show-optional"
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		spellCheck: { attribute: "spellcheck" },
		autocapitalize: {},
		suggestions: { attribute: !1 },
		dirty: {
			type: Boolean,
			reflect: !0
		},
		touched: {
			type: Boolean,
			reflect: !0
		},
		revealed: { state: !0 },
		copied: { state: !0 },
		inputMode: { attribute: "inputmode" },
		theme: { reflect: !0 },
		multiline: {
			type: Boolean,
			reflect: !0
		},
		rows: { type: Number },
		autoGrow: {
			type: Boolean,
			attribute: "auto-grow"
		},
		noShrink: {
			type: Boolean,
			attribute: "no-shrink"
		},
		minRows: {
			type: Number,
			attribute: "min-rows"
		},
		maxRows: {
			type: Number,
			attribute: "max-rows"
		},
		resize: {},
		resizeStep: {
			type: Number,
			attribute: "resize-step"
		},
		wrap: {},
		wrapColumn: {
			type: Number,
			attribute: "wrap-column"
		},
		tabBehavior: { attribute: "tab-behavior" },
		tabSize: {
			type: Number,
			attribute: "tab-size"
		},
		insertSpaces: {
			type: Boolean,
			attribute: "insert-spaces"
		},
		enterBehavior: { attribute: "enter-behavior" },
		sizeToPlaceholder: {
			type: Boolean,
			attribute: "size-to-placeholder"
		},
		labelWidth: { attribute: "label-width" },
		placementBreakpoint: {
			type: Number,
			attribute: "placement-breakpoint"
		},
		density: { reflect: !0 },
		infoHint: { attribute: "info-hint" },
		unstyled: {
			type: Boolean,
			reflect: !0
		},
		partClasses: { attribute: !1 },
		hintOpen: { state: !0 },
		narrow: { state: !0 },
		focused: { state: !0 },
		debounceMs: {
			type: Number,
			attribute: "debounce-ms"
		},
		throttleMs: {
			type: Number,
			attribute: "throttle-ms"
		},
		noThrottleTrailing: {
			type: Boolean,
			attribute: "no-throttle-trailing"
		},
		coalesce: { type: Boolean },
		perfMarks: {
			type: Boolean,
			attribute: "perf-marks"
		},
		testMode: {
			type: Boolean,
			attribute: "test-mode"
		},
		testId: { attribute: "data-testid" },
		rules: { attribute: !1 },
		dependsOn: { attribute: "depends-on" },
		asyncValidator: { attribute: !1 },
		asyncDebounce: {
			type: Number,
			attribute: "async-debounce"
		},
		messageDisplay: { attribute: "message-display" },
		purpose: {},
		detectAutofill: {
			type: Boolean,
			attribute: "detect-autofill"
		},
		announceAutofill: {
			type: Boolean,
			attribute: "announce-autofill"
		},
		autofilled: { state: !0 },
		suggestionProvider: { attribute: !1 },
		ariaDelegate: { attribute: !1 },
		beforeKey: { attribute: !1 },
		inlineHint: { attribute: "inline-hint" },
		hostLabel: { attribute: "aria-label" },
		hostLabelledBy: { attribute: "aria-labelledby" },
		hostDescribedBy: { attribute: "aria-describedby" },
		hostInvalid: { attribute: "aria-invalid" },
		cols: { type: Number },
		actions: { attribute: !1 },
		searchable: { type: Boolean },
		statusIcons: {
			type: Boolean,
			attribute: "status-icons"
		},
		escapeClears: {
			type: Boolean,
			attribute: "escape-clears"
		},
		maskType: { attribute: "mask-type" },
		maskTokens: { attribute: !1 },
		masks: { attribute: !1 },
		formatOnBlur: { attribute: !1 },
		parseOnFocus: { attribute: !1 },
		cleanPaste: {
			type: Boolean,
			attribute: "clean-paste"
		},
		pasteTransform: { attribute: !1 },
		rejectFeedback: {
			type: Boolean,
			attribute: "reject-feedback"
		},
		counterFormatter: { attribute: !1 },
		counterThreshold: {
			type: Number,
			attribute: "counter-threshold"
		},
		unicodeForm: { attribute: "unicode-form" },
		ignoreWhitespace: {
			type: Boolean,
			attribute: "ignore-whitespace"
		},
		announceDelay: {
			type: Number,
			attribute: "announce-delay"
		},
		localizedCounter: {
			type: Boolean,
			attribute: "localized-counter"
		},
		textDirection: { attribute: "text-direction" },
		normalizeDigits: {
			type: Boolean,
			attribute: "normalize-digits"
		},
		announcement: { state: !0 },
		showErrors: { state: !0 },
		formDisabled: { state: !0 }
	};
	static styles = [o.styles, m];
	static features = p({
		mask: {
			props: {
				mask: "",
				unmask: !1,
				maskType: "",
				maskTokens: void 0,
				masks: void 0,
				formatOnBlur: void 0,
				parseOnFocus: void 0
			},
			load: () => import("./warui-mask2.mjs")
		},
		paste: {
			props: {
				cleanPaste: !1,
				pasteTransform: void 0,
				allowedChars: "",
				textCase: "none",
				trim: "none",
				unicodeForm: "",
				normalizeDigits: !1
			},
			load: () => import("./warui-paste.mjs")
		},
		counter: {
			props: {
				counter: "",
				countMode: "character",
				maxWords: void 0,
				counterFormatter: void 0,
				counterThreshold: 0,
				localizedCounter: !1,
				ignoreWhitespace: !1
			},
			load: () => import("./warui-counter.mjs")
		},
		multiline: {
			props: {
				multiline: !1,
				rows: 3,
				autoGrow: !1,
				noShrink: !1,
				minRows: void 0,
				maxRows: void 0,
				resize: "none",
				resizeStep: 16,
				wrap: "soft",
				wrapColumn: 0,
				tabBehavior: "focus",
				tabSize: 2,
				insertSpaces: !0,
				enterBehavior: "newline",
				sizeToPlaceholder: !1,
				cols: void 0
			},
			load: () => import("./warui-multiline.mjs")
		},
		actions: {
			props: {
				clearable: !1,
				revealable: !1,
				copyable: !1,
				searchable: !1,
				actions: void 0,
				escapeClears: !1,
				statusIcons: !1
			},
			load: () => import("./warui-actions6.mjs")
		},
		suggestions: {
			props: {
				suggestions: void 0,
				suggestionProvider: void 0,
				inlineHint: ""
			},
			load: () => import("./warui-suggestions.mjs")
		},
		validation: {
			props: {
				rules: void 0,
				dependsOn: "",
				asyncValidator: void 0,
				asyncDebounce: 300
			},
			load: () => import("./warui-validation.mjs")
		},
		autofill: {
			props: {
				detectAutofill: !1,
				announceAutofill: !1
			},
			load: () => import("./warui-autofill.mjs")
		},
		timing: {
			props: {
				debounceMs: 0,
				throttleMs: 0,
				noThrottleTrailing: !1,
				coalesce: !1,
				perfMarks: !1
			},
			load: () => import("./warui-timing.mjs")
		},
		testing: {
			props: {
				testMode: !1,
				testId: ""
			},
			load: () => import("./warui-testing.mjs")
		}
	});
	adopted;
	lastCount = -1;
	observer;
	themed = [];
	announceTimer;
	lengthSeen;
	history = [];
	future = [];
	metrics;
	frame = 0;
	writeFrame = 0;
	delegated = [];
	dependency = (e) => {
		let t = e.target;
		t !== this && t.name && this.dependsOn.split(" ").includes(t.name) && (this.sync(), this.requestUpdate());
	};
	listening;
	localize = new u(this);
	internals = typeof this.attachInternals == "function" ? this.attachInternals() : void 0;
	uid = `war-text-box-${++N}`;
	text = "";
	hostValue = "";
	controlled;
	assigned = !1;
	hostSet = !1;
	committed = "";
	composing = !1;
	warnedSwitch = !1;
	warnedName = !1;
	reportedInvalid = !1;
	focusLater = !1;
	constructor() {
		super(), this.type = "text", this.label = "", this.labelPlacement = "top", this.labelWidth = "", this.placementBreakpoint = 0, this.density = "standard", this.infoHint = "", this.unstyled = !1, this.hintOpen = !1, this.debounceMs = 0, this.throttleMs = 0, this.noThrottleTrailing = !1, this.coalesce = !1, this.perfMarks = !1, this.testMode = !1, this.testId = "", this.dependsOn = "", this.asyncDebounce = 300, this.messageDisplay = "first", this.purpose = "", this.detectAutofill = !1, this.announceAutofill = !1, this.autofilled = !1, this.inlineHint = "", this.narrow = !1, this.focused = !1, this.addEventListener("focusin", () => {
			this.focused = !0;
		}), this.addEventListener("focusout", () => {
			this.focused = !1;
		}), this.visuallyHiddenLabel = !1, this.inputId = "", this.placeholder = "", this.helperText = "", this.errorText = "", this.validationTrigger = "blur", this.required = !1, this.disabled = !1, this.readonly = !1, this.name = "", this.pattern = "", this.maxLengthMode = "block", this.autocomplete = "", this.autofocus = !1, this.mask = "", this.unmask = !1, this.allowedChars = "", this.textCase = "none", this.trim = "none", this.counter = "", this.countMode = "character", this.clearable = !1, this.revealable = !1, this.copyable = !1, this.loading = !1, this.prefixText = "", this.suffixText = "", this.variant = "outlined", this.size = "md", this.fullWidth = !1, this.showOptional = !1, this.enterKeyHint = "", this.spellCheck = "", this.autocapitalize = "", this.dirty = !1, this.touched = !1, this.revealed = !1, this.copied = !1, this.inputMode = "", this.theme = "auto", this.multiline = !1, this.rows = 3, this.autoGrow = !1, this.noShrink = !1, this.resize = "none", this.resizeStep = 16, this.wrap = "soft", this.wrapColumn = 0, this.tabBehavior = "focus", this.tabSize = 2, this.insertSpaces = !0, this.enterBehavior = "newline", this.sizeToPlaceholder = !1, this.showErrors = !1, this.formDisabled = !1, this.searchable = !1, this.statusIcons = !1, this.escapeClears = !1, this.maskType = "", this.cleanPaste = !1, this.rejectFeedback = !1, this.counterThreshold = 0, this.unicodeForm = "", this.ignoreWhitespace = !1, this.announceDelay = 1e3, this.localizedCounter = !1, this.textDirection = "", this.normalizeDigits = !1, this.hydrationPolicy = "adopt-dom", this.announcement = "", this.addEventListener("invalid", () => {
			this.showErrors = !0;
		});
	}
	connectedCallback() {
		super.connectedCallback(), x(this), this.listening = this.getRootNode(), this.listening.addEventListener("war-input", this.dependency), typeof ResizeObserver == "function" && (this.observer = new ResizeObserver(([e]) => {
			let t = e?.contentRect.width ?? 0;
			this.narrow = t > 0 && t < this.placementBreakpoint;
		}), this.observer.observe(this));
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.listening?.removeEventListener("war-input", this.dependency), this.feature("timing")?.cancel(this), this.feature("validation")?.cancel(this), this.feature("suggestions")?.stop(this), cancelAnimationFrame(this.writeFrame), this.writeFrame = 0, cancelAnimationFrame(this.frame), this.frame = 0, clearTimeout(this.announceTimer), super.disconnectedCallback();
	}
	reflectStates(e) {
		let t = {
			invalid: e,
			filled: !!this.text,
			focused: this.focused,
			readonly: this.readonly,
			disabled: this.blocked,
			dirty: this.dirty,
			touched: this.touched,
			pristine: !this.dirty,
			pending: this.pending
		};
		this.dataset.validationState = this.validationState;
		for (let [e, n] of Object.entries(t)) {
			this.toggleAttribute(`data-${e}`, n);
			try {
				n ? this.internals?.states?.add(e) : this.internals?.states?.delete(e);
			} catch {}
		}
	}
	applyTheme() {
		for (let e of this.themed) this.style.removeProperty(e);
		let e = _(this.theme);
		this.themed = Object.keys(e);
		for (let [t, n] of Object.entries(e)) this.style.setProperty(t, n);
	}
	applyAssist() {
		let e = this.inputElement;
		if (!e) return;
		let t = T[this.purpose], n = (t, n, r) => {
			!n && r && e.setAttribute(t, r);
		};
		t && (n("autocomplete", this.autocomplete, t.autocomplete), n("inputmode", this.inputMode, t.inputmode), n("enterkeyhint", this.enterKeyHint, t.enterkeyhint), n("autocapitalize", this.autocapitalize, t.autocapitalize), n("spellcheck", this.spellCheck, t.spellcheck));
		for (let t of this.delegated) e.removeAttribute(t);
		let r = this.ariaDelegate ?? {};
		this.delegated = Object.keys(r);
		for (let [t, n] of Object.entries(r)) e.setAttribute(t, n);
		r.role === "combobox" && !this.autocomplete && !t && e.setAttribute("autocomplete", "off"), this.feature("testing")?.apply(this);
	}
	applyPartClasses() {
		for (let [e, t] of Object.entries(this.partClasses ?? {})) this.renderRoot.querySelector(`[part~="${e}"]`)?.classList.add(...t.split(" ").filter(Boolean));
	}
	get value() {
		return this.text;
	}
	set value(e) {
		this.controlled === void 0 ? this.assigned = e !== void 0 : (this.controlled ? e === void 0 : e !== void 0) && !this.warnedSwitch && (this.warnedSwitch = !0, F("switched between controlled and uncontrolled mode. Pass value from the first render, or never.")), e !== void 0 && (this.hostValue = String(e ?? ""), this.multiline && (this.hostValue = s(this.hostValue)), this.hostSet = !0, this.committed = this.hostValue, !this.coalesce || !this.inputElement ? this.write(this.hostValue) : (this.text = this.hostValue, this.writeFrame ||= requestAnimationFrame(() => {
			this.writeFrame = 0, this.write(this.text);
		})));
	}
	get shownText() {
		return this.text;
	}
	get maskHint() {
		return this.mask ? this.feature("mask")?.hint(this) : void 0;
	}
	get inputElement() {
		return this.renderRoot?.querySelector("input, textarea") ?? null;
	}
	get form() {
		return this.internals?.form ?? null;
	}
	get validity() {
		let e = this.inputElement?.validity, t = this.minLength === void 0 && this.maxLength === void 0 ? this.text.length : I(this.text).length, n = this.maxWords !== void 0 && (this.feature("counter")?.words(this.text) ?? 0) > this.maxWords, r = {
			valueMissing: this.required && !this.text,
			typeMismatch: !!e?.typeMismatch,
			patternMismatch: !!e?.patternMismatch || t > 0 && !this.maskComplete,
			tooShort: t > 0 && t < (this.minLength ?? 0),
			tooLong: t > (this.maxLength ?? 1e400) || n,
			customError: !!(this.errorText || this.customMessage)
		};
		return {
			...r,
			valid: !Object.values(r).some(Boolean)
		};
	}
	get messagesBySeverity() {
		return this.feature("validation")?.messages(this) ?? [];
	}
	get errors() {
		let e = this.messagesBySeverity.filter((e) => e.severity === "error").map((e) => e.message);
		return [
			this.validate?.(this.text),
			...e,
			this.feature("validation")?.error(this)
		].filter((e) => !!e);
	}
	get pending() {
		return this.feature("validation")?.pending(this) ?? !1;
	}
	get validationState() {
		return this.validity.valid ? this.pending ? "pending" : this.messagesBySeverity[0]?.severity ?? "none" : "error";
	}
	get customMessage() {
		return this.errors[0] ?? "";
	}
	get validationMessage() {
		let e = this.validity;
		if (this.errorText) return this.errorText;
		let t = Object.keys(e).find((t) => t !== "valid" && e[t]);
		if (!t) return "";
		let n = {
			label: this.label || this.hostLabel || "",
			min: this.minLength ?? 0,
			max: this.maxLength ?? 0,
			length: I(this.text).length
		}, r = this.messageFormatter?.(t, n) ?? this.messages?.[t] ?? k[t];
		return r === void 0 ? t === "customError" ? this.customMessage : this.localize.message(M[t], n) : r.replace(/\{(label|min|max|length)\}/g, (e, t) => String(n[t]));
	}
	checkValidity() {
		return this.sync(), this.internals?.checkValidity() ?? this.validity.valid;
	}
	reportValidity() {
		return this.sync(), this.showErrors = !0, this.internals?.reportValidity() ?? this.validity.valid;
	}
	focus(e) {
		this.blocked || this.inputElement?.focus(e);
	}
	blur() {
		this.inputElement?.blur();
	}
	select() {
		this.blocked || (this.focus(), this.inputElement?.select());
	}
	setSelectionRange(e, t, n) {
		this.selectable() && this.inputElement?.setSelectionRange(e, t, n);
	}
	getSelection() {
		let e = this.inputElement;
		return {
			start: e?.selectionStart ?? 0,
			end: e?.selectionEnd ?? 0
		};
	}
	setRangeText(e, t, n, r = "preserve") {
		let i = this.inputElement;
		if (this.readonly || this.blocked) {
			F("setRangeText does nothing on a readonly or disabled field.");
			return;
		}
		if (!i || !this.selectable()) return;
		let a = this.getSelection();
		i.setRangeText(e, t ?? a.start, n ?? a.end, r), this.edit(i);
	}
	getValue() {
		return this.text;
	}
	setValue(e, t = {}) {
		this.controlled && !t.emit ? F("setValue is ignored on a controlled field; update value instead.") : (this.write(e), t.emit ? (this.emit("input", { value: e }), this.emit("value-change", { value: e }), this.revertUnlessAccepted()) : this.committed = e);
	}
	clear() {
		!this.readonly && !this.blocked && this.setValue("", { emit: !0 });
	}
	formResetCallback() {
		this.showErrors = !1, this.dirty = !1, this.touched = !1;
		let e = this.defaultValue ?? "";
		this.controlled ? this.emit("value-change", { value: e }) : (this.committed = e, this.write(e));
	}
	formDisabledCallback(e) {
		this.formDisabled = e;
	}
	get blocked() {
		return this.disabled || this.formDisabled;
	}
	get inputType() {
		return this.revealed && this.type === "password" ? "text" : j.includes(this.type) ? this.type : "text";
	}
	selectable() {
		return this.inputType !== "email" || (F("selection is not supported by type=\"email\"."), !1);
	}
	write(e) {
		this.text = e;
		let t = this.inputElement;
		if (t && !this.composing && t.value !== e) {
			let n = t.selectionStart;
			if (t.value = e, n !== null && this.inputType !== "email") {
				let r = Math.min(n, e.length);
				t.setSelectionRange(r, r);
			}
		}
		this.sync(), this.requestUpdate();
	}
	sync() {
		if (!this.internals) return;
		this.internals.setFormValue(this.blocked ? null : this.formValue);
		let e = this.validity;
		if (e.valid) this.internals.setValidity({});
		else {
			let t = { ...e };
			delete t.valid, this.internals.setValidity(t, this.validationMessage || " ", this.inputElement ?? void 0);
		}
	}
	revertUnlessAccepted() {
		this.controlled && (this.hostSet = !1, queueMicrotask(() => {
			!this.hostSet && !this.composing && this.write(this.hostValue);
		}));
	}
	edit(e) {
		let t = this.maxLength;
		if (!this.composing && this.maxLengthMode === "block" && t !== void 0) {
			let n = I(e.value);
			n.length > t && (e.value = n.slice(0, t).join(""));
		}
		let n = this.shape(e), r = n !== this.text;
		r && (this.dirty = !0), r && !this.composing && this.text !== "\0" && (this.history.push(this.text), this.history.length > 100 && this.history.shift(), this.future = []), this.text = n, this.sync(), this.requestUpdate(), this.scheduleMeasure(), this.emit("input", { value: n }), !this.composing && r && (this.emit("value-change", { value: n }), this.revertUnlessAccepted(), this.feature("timing")?.push(this, n), this.feature("suggestions")?.suggest(this, n), this.perfMarks && performance.mark("war-text-box:input"));
	}
	get hasPending() {
		return this.feature("timing")?.pending(this) ?? !1;
	}
	flushPending() {
		this.feature("timing")?.flush(this);
	}
	cancelPending() {
		this.feature("timing")?.cancel(this);
	}
	getInputAdapter() {
		return {
			anchor: this,
			getValue: () => this.text,
			setValue: (e) => this.setValue(e, { emit: !0 }),
			focus: () => this.focus(),
			getSelection: () => this.getSelection()
		};
	}
	acceptHint() {
		this.feature("suggestions")?.accept(this);
	}
	autofillStart = (e) => {
		this.feature("autofill")?.start(this, e);
	};
	shape(e) {
		let t = e.value, n = t, r;
		if (!this.composing) {
			n = this.feature("paste")?.clean(this, n) ?? n;
			let i = this.feature("mask")?.shape(this, e, n, t, this.localize.locale);
			if (i?.masked) return i.rejected && this.reject(i.rejected), n = i.next, n !== t && (e.value = n, this.inputType !== "email" && e.setSelectionRange(i.caret, i.caret)), n;
			n = i?.next ?? n, r = i?.caret;
		}
		return n !== t && (n.length < t.length && this.trim !== "input" && this.reject(t.length - n.length), r ??= Math.min(e.selectionStart ?? n.length, n.length), e.value = n, this.inputType !== "email" && e.setSelectionRange(r, r)), n;
	}
	reject(e) {
		this.emit("reject", { rejected: e }), this.rejectFeedback && (this.announcement = this.localize.message("textBoxRejected"));
	}
	get formValue() {
		return this.multiline && this.wrapColumn ? this.getWrappedValue() : this.unmask ? this.rawValue : this.text;
	}
	getWrappedValue() {
		return this.feature("multiline")?.hardWrap(this.text, this.wrapColumn) ?? this.text;
	}
	getLineCount() {
		return c(this.text);
	}
	getCaretLine() {
		return l(this.text, this.getSelection().start);
	}
	getVisualRowCount() {
		return this.metrics?.rows ?? this.getLineCount();
	}
	getSize() {
		let e = this.inputElement;
		return {
			width: parseFloat(e?.style.width ?? "") || (e?.offsetWidth ?? 0),
			height: parseFloat(e?.style.height ?? "") || (e?.offsetHeight ?? 0)
		};
	}
	setSize(e) {
		let t = this.inputElement;
		t && this.multiline && (e.width !== void 0 && (t.style.flex = "none", t.style.width = `${Math.max(48, e.width)}px`), e.height !== void 0 && (t.style.height = `${Math.max(24, e.height)}px`));
	}
	resetSize() {
		this.inputElement?.removeAttribute("style"), this.measure();
	}
	measure() {
		let e = this.inputElement, t = this.feature("multiline")?.grow;
		if (!e || !this.multiline || !this.autoGrow || !t) return;
		let n = t(e, {
			minRows: this.minRows ?? this.rows,
			maxRows: this.maxRows,
			autoShrink: !this.noShrink,
			sizeToPlaceholder: this.sizeToPlaceholder
		}), r = this.metrics;
		this.metrics = n, n.height !== r?.height && this.emit("height-change", { height: n.height }), n.overflowing !== !!r?.overflowing && this.emit("overflow-change", { overflowing: n.overflowing }), n.lines !== (r?.lines ?? 1) && this.emit("line-count-change", { lines: n.lines });
	}
	scheduleMeasure() {
		!this.frame && this.multiline && this.autoGrow && (this.frame = requestAnimationFrame(() => {
			this.frame = 0, this.measure();
		}));
	}
	get rawValue() {
		return this.feature("mask")?.raw(this, this.localize.locale) ?? this.text;
	}
	get length() {
		return this.feature("counter")?.length(this) ?? I(this.text).length;
	}
	get remaining() {
		let e = this.countMode === "word" ? this.maxWords : this.maxLength;
		return e === void 0 ? void 0 : e - this.length;
	}
	truncate(e = this.maxLength ?? 1e400) {
		let t = I(this.text);
		t.length > e && this.setValue(t.slice(0, e).join(""), { emit: !0 });
	}
	get maskComplete() {
		return this.feature("mask")?.complete(this, this.localize.locale) ?? !0;
	}
	commit() {
		this.composing || (this.trim === "blur" && this.text !== this.text.trim() && this.setValue(this.text.trim(), { emit: !0 }), this.text !== this.committed && (this.committed = this.text, this.emit("change", { value: this.text })));
	}
	handleInput = (e) => {
		e.stopPropagation(), this.readonly || this.blocked || (this.validationTrigger === "input" && !this.composing && (this.showErrors = !0), this.edit(e.currentTarget));
	};
	compositionEnd = (e) => {
		this.composing = !1;
		let t = e.currentTarget;
		this.text = "\0", this.validationTrigger === "input" && (this.showErrors = !0), this.edit(t);
	};
	handleKey = (e) => {
		if (e.isComposing || this.composing) return;
		if (this.beforeKey?.(e)) {
			e.preventDefault();
			return;
		}
		let t = e.currentTarget, n = this.feature("suggestions");
		if (n?.rest(this) && (e.key === "Tab" || e.key === "ArrowRight") && !e.shiftKey && t.selectionStart === this.text.length) e.preventDefault(), n.accept(this);
		else {
			if (this.rewrites && (e.ctrlKey || e.metaKey)) {
				let t = e.key.toLowerCase();
				if (t === "z" || t === "y") {
					e.preventDefault(), this.step(t === "y" || e.shiftKey);
					return;
				}
			}
			if (this.escapeClears && e.key === "Escape" && this.text) e.preventDefault(), this.feature("actions")?.clear(this);
			else {
				if (this.multiline) return this.feature("multiline")?.key(this, e);
				e.key === "Enter" && (this.commit(), this.type === "search" && this.emit("search", { value: this.text }), queueMicrotask(() => {
					!e.defaultPrevented && !this.blocked && this.form?.requestSubmit();
				}));
			}
		}
	};
	get rewrites() {
		return !!(this.mask || this.masks || this.maskType);
	}
	step(e) {
		if (this.readonly || this.blocked) return;
		let t = (e ? this.future : this.history).pop();
		t !== void 0 && ((e ? this.history : this.future).push(this.text), this.setValue(t, { emit: !0 }));
	}
	handleFocus = () => {
		if (this.readonly) return;
		let e = this.feature("mask")?.focusText(this, this.localize.locale);
		e !== void 0 && e !== this.text && this.write(e);
	};
	handlePaste = (e) => {
		if (this.readonly || this.blocked) return;
		let t = this.feature("paste")?.pasted(this, e);
		if (t === void 0) return;
		e.preventDefault();
		let n = e.currentTarget;
		n.setRangeText(t, n.selectionStart ?? n.value.length, n.selectionEnd ?? n.value.length, "end"), this.edit(n);
	};
	focusFromArea = (e) => {
		e.composedPath().some((e) => e instanceof Element && e.matches("input, textarea, button, a, select, war-button")) || this.focus();
	};
	handleBlur = () => {
		this.touched = !0;
		let e = this.feature("mask")?.blurText(this, this.localize.locale);
		e !== void 0 && this.write(e), this.commit(), this.validationTrigger === "blur" && (this.showErrors = !0);
	};
	willUpdate(e) {
		this.controlled === void 0 && (this.controlled = this.assigned, this.assigned && this.defaultValue !== void 0 && F("received both value and defaultValue; value wins."), this.assigned || (this.text ||= this.defaultValue ?? ""), this.committed = this.text, this.adoptServerText()), e.has("type") && !j.includes(this.type) && F(`unsupported type "${this.type}", using "text".`), e.has("theme") && this.applyTheme(), e.has("theme") && this.theme !== "auto" ? this.setAttribute("data-war-theme", this.theme) : e.get("theme") && this.theme === "auto" && this.removeAttribute("data-war-theme");
		let t = this.localize.locale.split("-")[0] ?? "en";
		!["en", "es"].includes(t) && !P.has(t) && (P.add(t), F(`no messages for locale "${t}", using "en".`));
	}
	adoptServerText() {
		let e = this.inputElement;
		e && this.hydrationPolicy !== "prefer-state" && e.value !== e.defaultValue && e.value !== this.text && (this.text = e.value, this.adopted = e.value, this.dirty = !0);
	}
	referencedText(e) {
		let t = this.getRootNode();
		return (e ?? "").split(/\s+/).filter(Boolean).map((e) => {
			let n = t.getElementById(e);
			return n || F(`no element with id "${e}".`), n?.textContent?.trim() ?? "";
		}).filter(Boolean).join(" ");
	}
	get showsInvalid() {
		return this.composing ? this.reportedInvalid : this.invalid === void 0 ? this.errorText ? !0 : this.hostInvalid !== null && this.hostInvalid !== void 0 ? this.hostInvalid !== "false" : this.showErrors && !this.blocked && !this.validity.valid : this.invalid;
	}
	updated(e) {
		this.sync(), this.counter && this.lastCount !== this.length && (this.lastCount = this.length, this.emit("count-change", {
			count: this.length,
			max: this.countMode === "word" ? this.maxWords : this.maxLength,
			mode: this.countMode
		})), this.feature("validation")?.update(this, !this.errorText && !this.validate?.(this.text)), this.reflectStates(this.showsInvalid), this.announceLength(), this.applyPartClasses(), e.has("unstyled") && this.shadowRoot && (this.shadowRoot.adoptedStyleSheets = this.unstyled ? [] : this.constructor.elementStyles.map((e) => e.styleSheet)), C(this), this.applyAssist(), this.multiline && (e.has("autoGrow") || e.has("maxRows") ? this.measure() : this.scheduleMeasure()), this.focusLater && this.inputElement && (this.focusLater = !1, this.inputElement.focus());
		let t = this.showsInvalid;
		t !== this.reportedInvalid && (this.reportedInvalid = t, this.emit("validation-change", {
			invalid: t,
			message: t ? this.validationMessage : ""
		}));
	}
	announceLength() {
		let e = this.length;
		if (e === this.lengthSeen) return;
		let t = this.lengthSeen === void 0;
		if (this.lengthSeen = e, t) return;
		let n = this.remaining, r = this.countMode === "word" ? this.maxWords : this.maxLength;
		if (this.emit("length-change", {
			length: e,
			remaining: n,
			max: r
		}), clearTimeout(this.announceTimer), !this.counter || n === void 0 || r === void 0) return;
		let i = this.feature("counter")?.state(e, r);
		!i || i === "ok" ? this.announcement = "" : this.announceTimer = setTimeout(() => {
			let e = this.localize.locale, t = Math.abs(n), r = new Intl.PluralRules(e).select(t) === "one", i = n < 0 ? r ? "textBoxOverOne" : "textBoxOverOther" : r ? "textBoxRemainingOne" : "textBoxRemainingOther";
			this.announcement = this.localize.message(i, { count: new Intl.NumberFormat(e).format(t) });
		}, this.testMode ? 0 : this.announceDelay);
	}
	firstUpdated() {
		this.adopted !== void 0 && (this.emit("input", { value: this.adopted }), this.adopted = void 0), this.autofocus && this.inputElement ? this.inputElement.focus() : this.focusLater = this.autofocus;
	}
	renderInput(e, t, r, a, o) {
		return n`<input
      id=${e}
      part="input"
      type=${this.inputType}
      .value=${this.composing ? this.inputElement?.value ?? "" : this.shownText}
      placeholder=${i(this.placeholder || this.maskHint)}
      enterkeyhint=${i(this.enterKeyHint || void 0)}
      spellcheck=${i(this.spellCheck || void 0)}
      autocapitalize=${i(this.autocapitalize || void 0)}
      ?autofocus=${this.autofocus}
      list=${i(this.suggestions ? `${e}-list` : void 0)}
      autocomplete=${i(this.autocomplete || void 0)}
      inputmode=${i(this.inputMode || void 0)}
      pattern=${i(this.pattern || void 0)}
      ?required=${this.required}
      ?disabled=${this.blocked}
      ?readonly=${this.readonly}
      aria-label=${i(t || void 0)}
      aria-invalid=${i(r ? "true" : void 0)}
      aria-errormessage=${i(a ? `${e}-error` : void 0)}
      aria-describedby=${i(o || void 0)}
      @animationstart=${this.autofillStart}
      @input=${this.handleInput}
      @focus=${this.handleFocus}
      @paste=${this.handlePaste}
      dir=${i(this.textDirection || (this.rewrites && this.maskType !== "number" ? "ltr" : void 0))}
      @keydown=${this.handleKey}
      @blur=${this.handleBlur}
      @compositionstart=${() => {
			this.composing = !0;
		}}
      @compositionend=${this.compositionEnd}
    />`;
	}
	render() {
		let e = this.inputId || this.uid, t = this.referencedText(this.hostLabelledBy) || this.hostLabel, a = this.referencedText(this.hostDescribedBy);
		t || this.label || this.warnedName || (this.warnedName = !0, F("needs a label or aria-label; a placeholder is not a name."));
		let o = this.showsInvalid, s = o ? this.validationMessage : "", c = [
			s && `${e}-error`,
			this.helperText && `${e}-helper`,
			a && `${e}-external`
		].filter(Boolean).join(" "), l = this.labelPlacement === "hidden" || this.visuallyHiddenLabel, u = S(this.labelPlacement, this.narrow), d = u === "floating" && (this.focused || !!this.text);
		return n`<div
      class="root"
      data-placement=${u}
      ?data-floated=${d}
      style=${i(this.labelWidth ? `--war-textbox-label-width:${this.labelWidth}` : void 0)}
    >
      ${this.label ? n`<div class="label-row">
                <label
                  class=${l ? "hidden" : ""}
                  id=${`${e}-label`}
                  part="label"
                  for=${e}
                  >${this.label}${this.required ? n`<span aria-hidden="true"> *</span>` : this.showOptional ? n`<span class="optional">
                            ${this.localize.message("textBoxOptional")}</span
                          >` : r}</label
                >${this.infoHint ? n`<button
                        type="button"
                        class="action"
                        part="info-hint"
                        style="pointer-events:auto"
                        aria-label=${`About ${this.label}`}
                        aria-expanded=${String(this.hintOpen)}
                        @click=${() => {
			this.hintOpen = !this.hintOpen;
		}}
                        @keydown=${(e) => {
			e.key === "Escape" && (this.hintOpen = !1);
		}}
                      >
                        <span aria-hidden="true">ⓘ</span>
                      </button>` : r}
              </div>
              ${this.hintOpen ? n`<div class="hint-text" part="info-text" role="note">${this.infoHint}</div>` : r}` : r}
      <div class="group" part="group">
        <slot name="before"></slot>
        <div
          class="field"
          @click=${this.focusFromArea}
          part="field"
          ?data-invalid=${o}
          ?data-disabled=${this.blocked}
          ?data-readonly=${this.readonly}
        >
          ${this.prefixText ? n`<bdi class="affix" part="prefix-text">${this.prefixText}</bdi>` : r}
          <slot name="prefix"></slot>
          ${this.multiline ? this.renderFeature("multiline", e, t, o, s, c) : this.renderInput(e, t, o, s, c)}
          ${this.loading ? n`<span class="spinner" part="spinner" role="status" aria-label=${this.localize.message("textBoxLoading")}></span>` : r}
          ${this.renderFeature("actions", "start")}
          ${this.suffixText ? n`<bdi class="affix" part="suffix-text">${this.suffixText}</bdi>` : r}
          ${this.renderFeature("actions", "end", o)}
          <slot name="suffix"></slot>
        </div>
        <slot name="after"></slot>
      </div>
      <span class="hidden" part="announcer" role="status"
        >${this.announcement}</span
      >
      <div id=${`${e}-error`} class="error" part="error" role="alert">
        ${s && this.messageDisplay === "all" && this.errors.length > 1 ? n`<ul role="list">
                ${this.errors.map((e) => n`<li>${e}</li>`)}
              </ul>` : s ? n`<span aria-hidden="true">⚠ </span>${s}` : r}
      </div>
      ${this.renderFeature("validation")}
      ${this.renderFeature("suggestions", "hint", e)}
      ${this.renderFeature("autofill")}
      ${this.renderFeature("suggestions", "list", e)}
      ${this.counter ? this.renderFeature("counter", e, this.localize.locale) : r}
      ${this.helperText ? n`<div id=${`${e}-helper`} class="helper" part="helper">
              ${this.helperText}
            </div>` : r}
      ${a ? n`<span id=${`${e}-external`} class="hidden">${a}</span>` : r}
    </div>`;
	}
};
a("text-box", L);
export { D as a, y as c, E as i, A as n, T as o, O as r, g as s, L as t };
