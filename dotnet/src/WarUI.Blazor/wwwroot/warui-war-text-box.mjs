import { t as e } from "./warui-rolldown-runtime.mjs";
import { r as t } from "./warui-lit.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { a, i as o } from "./warui-text-box-multiline.mjs";
import { o as s } from "./warui-text-box-logic.mjs";
import { t as c } from "./warui-localize-controller.mjs";
import { t as l } from "./warui-war-element.mjs";
import { t as u } from "./warui-registration.mjs";
import { Sn as d, x as f } from "./warui-window.mjs";
import { t as p } from "./warui-features.mjs";
// packages/components/dist/components/text-box/text-box-warnings.js
function m(e) {
	globalThis.process?.env?.NODE_ENV !== "production" && console.warn(`WarTextBox: ${e}`);
}
// packages/components/dist/components/text-box/text-box-layout.js
var h = [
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
function ee(e) {
	let t = e;
	for (let [n, r, i, a] of h) {
		if (e.hasAttribute(n) || t[i] !== a) continue;
		let o = e.closest(`[${r}]`)?.getAttribute(r);
		o && e.setAttribute(n, o);
	}
}
function g(e, t) {
	return t && (e === "left" || e === "inline") ? "top" : e;
}
function _(e) {
	let t = e.closest("[data-war-align-labels]");
	if (!t) return;
	let n = [...t.querySelectorAll("war-text-box")], r = Math.max(0, ...n.map((e) => e.shadowRoot?.querySelector("label")?.scrollWidth ?? 0));
	if (r) for (let e of n) e.shadowRoot?.querySelector(".root")?.style.setProperty("--war-textbox-label-width", `${r}px`);
}
// packages/components/dist/components/text-box/text-box-constants.js
var v = [
	"text",
	"password",
	"email",
	"url",
	"tel",
	"search"
], y = {
	valueMissing: "textBoxValueMissing",
	typeMismatch: "textBoxTypeMismatch",
	patternMismatch: "textBoxPatternMismatch",
	tooShort: "textBoxTooShort",
	tooLong: "textBoxTooLong"
}, b = /* @__PURE__ */ new Set();
function x(e) {
	return Array.from(new Intl.Segmenter().segment(e), (e) => e.segment);
}
// packages/components/dist/components/text-box/text-box-lifecycle.js
function te(e, t) {
	e.controlled === void 0 && (e.controlled = e.assigned, e.assigned && e.defaultValue !== void 0 && m("received both value and defaultValue; value wins."), e.assigned || (e.text ||= e.defaultValue ?? ""), e.committed = e.text, e.adoptServerText()), t.has("type") && !v.includes(e.type) && m(`unsupported type "${e.type}", using "text".`), t.has("theme") && e.applyTheme(), t.has("theme") && e.theme !== "auto" ? e.setAttribute("data-war-theme", e.theme) : t.get("theme") && e.theme === "auto" && e.removeAttribute("data-war-theme");
	let n = e.localize.locale.split("-")[0] ?? "en";
	!["en", "es"].includes(n) && !b.has(n) && (b.add(n), m(`no messages for locale "${n}", using "en".`));
}
function ne(e) {
	let t = e.inputElement;
	t && e.hydrationPolicy !== "prefer-state" && t.value !== t.defaultValue && t.value !== e.text && (e.text = t.value, e.adopted = t.value, e.dirty = !0);
}
function re(e, t) {
	let n = e.getRootNode();
	return (t ?? "").split(/\s+/).filter(Boolean).map((e) => {
		let t = n.getElementById(e);
		return t || m(`no element with id "${e}".`), t?.textContent?.trim() ?? "";
	}).filter(Boolean).join(" ");
}
function ie(e, t) {
	e.sync(), e.counter && e.lastCount !== e.length && (e.lastCount = e.length, e.emit("count-change", {
		count: e.length,
		max: e.countMode === "word" ? e.maxWords : e.maxLength,
		mode: e.countMode
	})), e.feature("validation")?.update(e, !e.errorText && !e.validate?.(e.text)), e.reflectStates(e.showsInvalid), e.announceLength(), e.applyPartClasses(), t.has("unstyled") && e.shadowRoot && (e.shadowRoot.adoptedStyleSheets = e.unstyled ? [] : e.constructor.elementStyles.map((e) => e.styleSheet)), _(e), e.applyAssist(), e.multiline && (t.has("autoGrow") || t.has("maxRows") ? e.measure() : e.scheduleMeasure()), e.focusLater && e.inputElement && (e.focusLater = !1, e.inputElement.focus());
	let n = e.showsInvalid;
	n !== e.reportedInvalid && (e.reportedInvalid = n, e.emit("validation-change", {
		invalid: n,
		message: n ? e.validationMessage : ""
	}));
}
function ae(e) {
	let t = e.length;
	if (t === e.lengthSeen) return;
	let n = e.lengthSeen === void 0;
	if (e.lengthSeen = t, n) return;
	let r = e.remaining, i = e.countMode === "word" ? e.maxWords : e.maxLength;
	if (e.emit("length-change", {
		length: t,
		remaining: r,
		max: i
	}), clearTimeout(e.announceTimer), !e.counter || r === void 0 || i === void 0) return;
	let a = e.feature("counter")?.state(t, i);
	!a || a === "ok" ? e.announcement = "" : e.announceTimer = setTimeout(() => {
		let t = e.localize.locale, n = Math.abs(r), i = new Intl.PluralRules(t).select(n) === "one", a = r < 0 ? i ? "textBoxOverOne" : "textBoxOverOther" : i ? "textBoxRemainingOne" : "textBoxRemainingOther";
		e.announcement = e.localize.message(a, { count: new Intl.NumberFormat(t).format(n) });
	}, e.testMode ? 0 : e.announceDelay);
}
function oe(e) {
	e.adopted !== void 0 && (e.emit("input", { value: e.adopted }), e.adopted = void 0), e.autofocus && e.inputElement ? e.inputElement.focus() : e.focusLater = e.autofocus;
}
// packages/components/dist/components/text-box/text-box-host.js
function S(e) {
	return e;
}
// packages/components/dist/components/text-box/text-box-theme.js
var C = /* @__PURE__ */ new Map();
function w(e, t) {
	C.set(e, { ...t });
}
function T(e) {
	return C.get(e) ?? {};
}
function E(e) {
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
function D(e, t) {
	let [n, r] = [E(e), E(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
// packages/components/dist/components/text-box/text-box-assist.js
var O = {
	autocapitalize: "none",
	spellcheck: "false"
}, k = {
	email: {
		autocomplete: "email",
		inputmode: "email",
		...O
	},
	username: {
		autocomplete: "username",
		...O
	},
	"current-password": {
		autocomplete: "current-password",
		...O
	},
	"new-password": {
		autocomplete: "new-password",
		...O
	},
	"one-time-code": {
		autocomplete: "one-time-code",
		inputmode: "numeric",
		enterkeyhint: "done",
		...O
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
		...O
	},
	search: {
		autocomplete: "off",
		enterkeyhint: "search",
		inputmode: "search"
	}
};
function A(e) {
	return [
		e.section && `section-${e.section}`,
		e.address,
		e.contact,
		e.field,
		e.webauthn && "webauthn"
	].filter(Boolean).join(" ");
}
function j(e) {
	let t = [], n = e.autocomplete;
	return e.type === "password" && !n.includes("password") && t.push("Password fields need autocomplete=\"current-password\" or \"new-password\"."), n && n !== "off" && !e.name && t.push("Autofill needs a name attribute."), e.suggestions && n && n !== "off" && t.push("Suggestions and browser autofill will compete; use \"off\"."), t;
}
// packages/components/dist/components/text-box/text-box-appearance.js
function M(e, t) {
	let n = t.target;
	n !== e && n.name && e.dependsOn.split(" ").includes(n.name) && (e.sync(), e.requestUpdate());
}
function N(e, t) {
	let n = {
		invalid: t,
		filled: !!e.text,
		focused: e.focused,
		readonly: e.readonly,
		disabled: e.blocked,
		dirty: e.dirty,
		touched: e.touched,
		pristine: !e.dirty,
		pending: e.pending
	};
	e.dataset.validationState = e.validationState;
	for (let [t, r] of Object.entries(n)) {
		e.toggleAttribute(`data-${t}`, r);
		try {
			r ? e.internals?.states?.add(t) : e.internals?.states?.delete(t);
		} catch {}
	}
}
function P(e) {
	for (let t of e.themed) e.style.removeProperty(t);
	let t = T(e.theme);
	e.themed = Object.keys(t);
	for (let [n, r] of Object.entries(t)) e.style.setProperty(n, r);
}
function F(e) {
	let t = e.inputElement;
	if (!t) return;
	let n = k[e.purpose], r = (e, n, r) => {
		!n && r && t.setAttribute(e, r);
	};
	n && (r("autocomplete", e.autocomplete, n.autocomplete), r("inputmode", e.inputMode, n.inputmode), r("enterkeyhint", e.enterKeyHint, n.enterkeyhint), r("autocapitalize", e.autocapitalize, n.autocapitalize), r("spellcheck", e.spellCheck, n.spellcheck));
	for (let n of e.delegated) t.removeAttribute(n);
	let i = e.ariaDelegate ?? {};
	e.delegated = Object.keys(i);
	for (let [e, n] of Object.entries(i)) t.setAttribute(e, n);
	i.role === "combobox" && !e.autocomplete && !n && t.setAttribute("autocomplete", "off"), e.feature("testing")?.apply(e);
}
function I(e) {
	for (let [t, n] of Object.entries(e.partClasses ?? {})) e.renderRoot.querySelector(`[part~="${t}"]`)?.classList.add(...n.split(" ").filter(Boolean));
}
function L(e) {
	return e.text;
}
function R(e) {
	return e.mask ? e.feature("mask")?.hint(e) : void 0;
}
function z(e) {
	return e.renderRoot?.querySelector("input, textarea") ?? null;
}
function B(e) {
	return e.revealed && e.type === "password" ? "text" : v.includes(e.type) ? e.type : "text";
}
function V(e) {
	return e.composing ? e.reportedInvalid : e.invalid === void 0 ? e.errorText ? !0 : e.hostInvalid !== null && e.hostInvalid !== void 0 ? e.hostInvalid !== "false" : e.showErrors && !e.blocked && !e.validity.valid : e.invalid;
}
// packages/components/dist/components/text-box/text-box-render.js
function H(e, t, r, a, o, s) {
	return n`<input
    id=${t}
    part="input"
    type=${e.inputType}
    .value=${e.composing ? e.inputElement?.value ?? "" : e.shownText}
    placeholder=${i(e.placeholder || e.maskHint)}
    enterkeyhint=${i(e.enterKeyHint || void 0)}
    spellcheck=${i(e.spellCheck || void 0)}
    autocapitalize=${i(e.autocapitalize || void 0)}
    ?autofocus=${e.autofocus}
    list=${i(e.suggestions ? `${t}-list` : void 0)}
    autocomplete=${i(e.autocomplete || void 0)}
    inputmode=${i(e.inputMode || void 0)}
    pattern=${i(e.pattern || void 0)}
    ?required=${e.required}
    ?disabled=${e.blocked}
    ?readonly=${e.readonly}
    aria-label=${i(r || void 0)}
    aria-invalid=${i(a ? "true" : void 0)}
    aria-errormessage=${i(o ? `${t}-error` : void 0)}
    aria-describedby=${i(s || void 0)}
    @animationstart=${e.autofillStart}
    @input=${e.handleInput}
    @focus=${e.handleFocus}
    @paste=${e.handlePaste}
    dir=${i(e.textDirection || (e.rewrites && e.maskType !== "number" ? "ltr" : void 0))}
    @keydown=${e.handleKey}
    @blur=${e.handleBlur}
    @compositionstart=${() => {
		e.composing = !0;
	}}
    @compositionend=${e.compositionEnd}
  />`;
}
function U(e, t, i) {
	return e.label ? n`<div class="label-row">
              <label
                class=${i ? "hidden" : ""}
                id=${`${t}-label`}
                part="label"
                for=${t}
                >${e.label}${e.required ? n`<span aria-hidden="true"> *</span>` : e.showOptional ? n`<span class="optional">
                          ${e.localize.message("textBoxOptional")}</span
                        >` : r}</label
              >${e.infoHint ? n`<button
                      type="button"
                      class="action"
                      part="info-hint"
                      style="pointer-events:auto"
                      aria-label=${`About ${e.label}`}
                      aria-expanded=${String(e.hintOpen)}
                      @click=${() => {
		e.hintOpen = !e.hintOpen;
	}}
                      @keydown=${(t) => {
		t.key === "Escape" && (e.hintOpen = !1);
	}}
                    >
                      <span aria-hidden="true">ⓘ</span>
                    </button>` : r}
            </div>
            ${e.hintOpen ? n`<div class="hint-text" part="info-text" role="note">${e.infoHint}</div>` : r}` : r;
}
function W(e, t, i) {
	return n`<div id=${`${t}-error`} class="error" part="error" role="alert">
      ${i && e.messageDisplay === "all" && e.errors.length > 1 ? n`<ul role="list">
              ${e.errors.map((e) => n`<li>${e}</li>`)}
            </ul>` : i ? n`<span aria-hidden="true">⚠ </span>${i}` : r}
    </div>`;
}
function G(e, t, i, a, o, s) {
	return n`
    <div class="group" part="group">
      <slot name="before"></slot>
      <div
        class="field"
        @click=${e.focusFromArea}
        part="field"
        ?data-invalid=${a}
        ?data-disabled=${e.blocked}
        ?data-readonly=${e.readonly}
      >
        ${e.prefixText ? n`<bdi class="affix" part="prefix-text">${e.prefixText}</bdi>` : r}
        <slot name="prefix"></slot>
        ${e.multiline ? e.renderFeature("multiline", t, i, a, o, s) : e.renderInput(t, i, a, o, s)}
        ${e.loading ? n`<span class="spinner" part="spinner" role="status" aria-label=${e.localize.message("textBoxLoading")}></span>` : r}
        ${e.renderFeature("actions", "start")}
        ${e.suffixText ? n`<bdi class="affix" part="suffix-text">${e.suffixText}</bdi>` : r}
        ${e.renderFeature("actions", "end", a)}
        <slot name="suffix"></slot>
      </div>
      <slot name="after"></slot>
    </div>
  `;
}
function K(e, t, n, r) {
	return [
		n && `${t}-error`,
		e.helperText && `${t}-helper`,
		r && `${t}-external`
	].filter(Boolean).join(" ");
}
function q(e) {
	let t = e.inputId || e.uid, a = e.referencedText(e.hostLabelledBy) || e.hostLabel, o = e.referencedText(e.hostDescribedBy);
	a || e.label || e.warnedName || (e.warnedName = !0, m("needs a label or aria-label; a placeholder is not a name."));
	let s = e.showsInvalid, c = s ? e.validationMessage : "", l = K(e, t, c, o), u = e.labelPlacement === "hidden" || e.visuallyHiddenLabel, d = g(e.labelPlacement, e.narrow), f = d === "floating" && (e.focused || !!e.text);
	return n`<div
    class="root"
    data-placement=${d}
    ?data-floated=${f}
    style=${i(e.labelWidth ? `--war-textbox-label-width:${e.labelWidth}` : void 0)}
  >
    ${U(e, t, u)}
    ${G(e, t, a, s, c, l)}
    <span class="hidden" part="announcer" role="status"
      >${e.announcement}</span
    >
    ${W(e, t, c)}
    ${e.renderFeature("validation")}
    ${e.renderFeature("suggestions", "hint", t)}
    ${e.renderFeature("autofill")}
    ${e.renderFeature("suggestions", "list", t)}
    ${e.counter ? e.renderFeature("counter", t, e.localize.locale) : r}
    ${e.helperText ? n`<div id=${`${t}-helper`} class="helper" part="helper">
            ${e.helperText}
          </div>` : r}
    ${o ? n`<span id=${`${t}-external`} class="hidden">${o}</span>` : r}
  </div>`;
}
// packages/components/dist/components/text-box/text-box-selection.js
function se(e, t) {
	e.blocked || e.inputElement?.focus(t);
}
function ce(e) {
	e.inputElement?.blur();
}
function le(e) {
	e.blocked || (e.focus(), e.inputElement?.select());
}
function ue(e, t, n, r) {
	e.selectable() && e.inputElement?.setSelectionRange(t, n, r);
}
function de(e) {
	let t = e.inputElement;
	return {
		start: t?.selectionStart ?? 0,
		end: t?.selectionEnd ?? 0
	};
}
function fe(e, t, n, r, i = "preserve") {
	let a = e.inputElement;
	if (e.readonly || e.blocked) {
		m("setRangeText does nothing on a readonly or disabled field.");
		return;
	}
	if (!a || !e.selectable()) return;
	let o = e.getSelection();
	a.setRangeText(t, n ?? o.start, r ?? o.end, i), e.edit(a);
}
function pe(e) {
	return e.text;
}
function me(e, t, n = {}) {
	e.controlled && !n.emit ? m("setValue is ignored on a controlled field; update value instead.") : (e.write(t), n.emit ? (e.emit("input", { value: t }), e.emit("value-change", { value: t }), e.revertUnlessAccepted()) : e.committed = t);
}
function he(e) {
	!e.readonly && !e.blocked && e.setValue("", { emit: !0 });
}
function ge(e) {
	e.showErrors = !1, e.dirty = !1, e.touched = !1;
	let t = e.defaultValue ?? "";
	e.controlled ? e.emit("value-change", { value: t }) : (e.committed = t, e.write(t));
}
function _e(e, t) {
	e.formDisabled = t;
}
function ve(e) {
	return e.multiline && e.wrapColumn ? e.getWrappedValue() : e.unmask ? e.rawValue : e.text;
}
function ye(e) {
	return e.feature("mask")?.raw(e, e.localize.locale) ?? e.text;
}
function be(e) {
	return e.feature("counter")?.length(e) ?? x(e.text).length;
}
function xe(e) {
	let t = e.countMode === "word" ? e.maxWords : e.maxLength;
	return t === void 0 ? void 0 : t - e.length;
}
function Se(e) {
	return e.feature("mask")?.complete(e, e.localize.locale) ?? !0;
}
// packages/components/dist/components/text-box/text-box-validity.js
function Ce(e) {
	return e.internals?.form ?? null;
}
function we(e) {
	let t = e.inputElement?.validity, n = e.minLength === void 0 && e.maxLength === void 0 ? e.text.length : x(e.text).length, r = e.maxWords !== void 0 && (e.feature("counter")?.words(e.text) ?? 0) > e.maxWords, i = {
		valueMissing: e.required && !e.text,
		typeMismatch: !!t?.typeMismatch,
		patternMismatch: !!t?.patternMismatch || n > 0 && !e.maskComplete,
		tooShort: n > 0 && n < (e.minLength ?? 0),
		tooLong: n > (e.maxLength ?? 1e400) || r,
		customError: !!(e.errorText || e.customMessage)
	};
	return {
		...i,
		valid: !Object.values(i).some(Boolean)
	};
}
function Te(e) {
	return e.feature("validation")?.messages(e) ?? [];
}
function Ee(e) {
	let t = e.messagesBySeverity.filter((e) => e.severity === "error").map((e) => e.message);
	return [
		e.validate?.(e.text),
		...t,
		e.feature("validation")?.error(e)
	].filter((e) => !!e);
}
function De(e) {
	return e.feature("validation")?.pending(e) ?? !1;
}
function Oe(e) {
	return e.validity.valid ? e.pending ? "pending" : e.messagesBySeverity[0]?.severity ?? "none" : "error";
}
function ke(e) {
	return e.errors[0] ?? "";
}
function Ae(e) {
	return e.sync(), e.internals?.checkValidity() ?? e.validity.valid;
}
function je(e) {
	return e.sync(), e.showErrors = !0, e.internals?.reportValidity() ?? e.validity.valid;
}
function Me(e) {
	return e.disabled || e.formDisabled;
}
function Ne(e) {
	return e.feature("timing")?.pending(e) ?? !1;
}
// packages/components/dist/components/text-box/text-box-editing.js
function Pe(e) {
	return e.inputType !== "email" || (m("selection is not supported by type=\"email\"."), !1);
}
function Fe(e, t) {
	e.text = t;
	let n = e.inputElement;
	if (n && !e.composing && n.value !== t) {
		let r = n.selectionStart;
		if (n.value = t, r !== null && e.inputType !== "email") {
			let e = Math.min(r, t.length);
			n.setSelectionRange(e, e);
		}
	}
	e.sync(), e.requestUpdate();
}
function Ie(e) {
	if (!e.internals) return;
	e.internals.setFormValue(e.blocked ? null : e.formValue);
	let t = e.validity;
	if (t.valid) e.internals.setValidity({});
	else {
		let n = { ...t };
		delete n.valid, e.internals.setValidity(n, e.validationMessage || " ", e.inputElement ?? void 0);
	}
}
function Le(e) {
	e.controlled && (e.hostSet = !1, queueMicrotask(() => {
		!e.hostSet && !e.composing && e.write(e.hostValue);
	}));
}
function Re(e, t) {
	let n = e.maxLength;
	if (!e.composing && e.maxLengthMode === "block" && n !== void 0) {
		let e = x(t.value);
		e.length > n && (t.value = e.slice(0, n).join(""));
	}
	let r = e.shape(t), i = r !== e.text;
	i && (e.dirty = !0), i && !e.composing && e.text !== "\0" && (e.history.push(e.text), e.history.length > 100 && e.history.shift(), e.future = []), e.text = r, e.sync(), e.requestUpdate(), e.scheduleMeasure(), e.emit("input", { value: r }), !e.composing && i && (e.emit("value-change", { value: r }), e.revertUnlessAccepted(), e.feature("timing")?.push(e, r), e.feature("suggestions")?.suggest(e, r), e.perfMarks && performance.mark("war-text-box:input"));
}
function ze(e) {
	e.feature("timing")?.flush(e);
}
function Be(e) {
	e.feature("timing")?.cancel(e);
}
function Ve(e) {
	return {
		anchor: e,
		getValue: () => e.text,
		setValue: (t) => e.setValue(t, { emit: !0 }),
		focus: () => e.focus(),
		getSelection: () => e.getSelection()
	};
}
function He(e) {
	e.feature("suggestions")?.accept(e);
}
function Ue(e, t) {
	let n = t.value, r = n, i;
	if (!e.composing) {
		r = e.feature("paste")?.clean(e, r) ?? r;
		let a = e.feature("mask")?.shape(e, t, r, n, e.localize.locale);
		if (a?.masked) return a.rejected && e.reject(a.rejected), r = a.next, r !== n && (t.value = r, e.inputType !== "email" && t.setSelectionRange(a.caret, a.caret)), r;
		r = a?.next ?? r, i = a?.caret;
	}
	return r !== n && (r.length < n.length && e.trim !== "input" && e.reject(n.length - r.length), i ??= Math.min(t.selectionStart ?? r.length, r.length), t.value = r, e.inputType !== "email" && t.setSelectionRange(i, i)), r;
}
function We(e, t) {
	e.emit("reject", { rejected: t }), e.rejectFeedback && (e.announcement = e.localize.message("textBoxRejected"));
}
function Ge(e, t = e.maxLength ?? 1e400) {
	let n = x(e.text);
	n.length > t && e.setValue(n.slice(0, t).join(""), { emit: !0 });
}
function Ke(e) {
	e.composing || (e.trim === "blur" && e.text !== e.text.trim() && e.setValue(e.text.trim(), { emit: !0 }), e.text !== e.committed && (e.committed = e.text, e.emit("change", { value: e.text })));
}
function qe(e, t) {
	if (e.readonly || e.blocked) return;
	let n = (t ? e.future : e.history).pop();
	n !== void 0 && ((t ? e.history : e.future).push(e.text), e.setValue(n, { emit: !0 }));
}
// packages/components/dist/components/text-box/text-box-events.js
function Je(e, t) {
	e.feature("autofill")?.start(e, t);
}
function Ye(e, t) {
	t.stopPropagation(), e.readonly || e.blocked || (e.validationTrigger === "input" && !e.composing && (e.showErrors = !0), e.edit(t.currentTarget));
}
function Xe(e, t) {
	e.composing = !1;
	let n = t.currentTarget;
	e.text = "\0", e.validationTrigger === "input" && (e.showErrors = !0), e.edit(n);
}
function Ze(e, t) {
	if (t.isComposing || e.composing) return;
	if (e.beforeKey?.(t)) {
		t.preventDefault();
		return;
	}
	let n = t.currentTarget, r = e.feature("suggestions");
	if (r?.rest(e) && (t.key === "Tab" || t.key === "ArrowRight") && !t.shiftKey && n.selectionStart === e.text.length) t.preventDefault(), r.accept(e);
	else {
		if (e.rewrites && (t.ctrlKey || t.metaKey)) {
			let n = t.key.toLowerCase();
			if (n === "z" || n === "y") {
				t.preventDefault(), e.step(n === "y" || t.shiftKey);
				return;
			}
		}
		if (e.escapeClears && t.key === "Escape" && e.text) t.preventDefault(), e.feature("actions")?.clear(e);
		else {
			if (e.multiline) return e.feature("multiline")?.key(e, t);
			t.key === "Enter" && (e.commit(), e.type === "search" && e.emit("search", { value: e.text }), queueMicrotask(() => {
				!t.defaultPrevented && !e.blocked && e.form?.requestSubmit();
			}));
		}
	}
}
function Qe(e) {
	return !!(e.mask || e.masks || e.maskType);
}
function $e(e) {
	if (e.readonly) return;
	let t = e.feature("mask")?.focusText(e, e.localize.locale);
	t !== void 0 && t !== e.text && e.write(t);
}
function et(e, t) {
	if (e.readonly || e.blocked) return;
	let n = e.feature("paste")?.pasted(e, t);
	if (n === void 0) return;
	t.preventDefault();
	let r = t.currentTarget;
	r.setRangeText(n, r.selectionStart ?? r.value.length, r.selectionEnd ?? r.value.length, "end"), e.edit(r);
}
function tt(e, t) {
	t.composedPath().some((e) => e instanceof Element && e.matches("input, textarea, button, a, select, war-button")) || e.focus();
}
function nt(e) {
	e.touched = !0;
	let t = e.feature("mask")?.blurText(e, e.localize.locale);
	t !== void 0 && e.write(t), e.commit(), e.validationTrigger === "blur" && (e.showErrors = !0);
}
// packages/components/dist/components/text-box/text-box-sizing.js
function rt(e) {
	return e.feature("multiline")?.hardWrap(e.text, e.wrapColumn) ?? e.text;
}
function it(e) {
	return a(e.text);
}
function at(e) {
	return o(e.text, e.getSelection().start);
}
function ot(e) {
	return e.metrics?.rows ?? e.getLineCount();
}
function st(e) {
	let t = e.inputElement;
	return {
		width: parseFloat(t?.style.width ?? "") || (t?.offsetWidth ?? 0),
		height: parseFloat(t?.style.height ?? "") || (t?.offsetHeight ?? 0)
	};
}
function ct(e, t) {
	let n = e.inputElement;
	n && e.multiline && (t.width !== void 0 && (n.style.flex = "none", n.style.width = `${Math.max(48, t.width)}px`), t.height !== void 0 && (n.style.height = `${Math.max(24, t.height)}px`));
}
function lt(e) {
	e.inputElement?.removeAttribute("style"), e.measure();
}
function ut(e) {
	let t = e.inputElement, n = e.feature("multiline")?.grow;
	if (!t || !e.multiline || !e.autoGrow || !n) return;
	let r = n(t, {
		minRows: e.minRows ?? e.rows,
		maxRows: e.maxRows,
		autoShrink: !e.noShrink,
		sizeToPlaceholder: e.sizeToPlaceholder
	}), i = e.metrics;
	e.metrics = r, r.height !== i?.height && e.emit("height-change", { height: r.height }), r.overflowing !== !!i?.overflowing && e.emit("overflow-change", { overflowing: r.overflowing }), r.lines !== (i?.lines ?? 1) && e.emit("line-count-change", { lines: r.lines });
}
function dt(e) {
	!e.frame && e.multiline && e.autoGrow && (e.frame = requestAnimationFrame(() => {
		e.frame = 0, e.measure();
	}));
}
// packages/components/dist/components/text-box/text-box-shared-state.js
var J = { messages: {} }, ft = { value: 0 }, pt = class extends l {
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
	dependency = (e) => M(S(this), e);
	listening;
	localize = new c(this);
	internals = typeof this.attachInternals == "function" ? this.attachInternals() : void 0;
	uid = `war-text-box-${++ft.value}`;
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
}, mt = class extends pt {
	connectedCallback() {
		super.connectedCallback(), ee(this);
		let e = this.getRootNode();
		if (S(this).listening = e, e.addEventListener("war-input", S(this).dependency), typeof ResizeObserver != "function") return;
		let t = new ResizeObserver(([e]) => {
			let t = e?.contentRect.width ?? 0;
			S(this).narrow = t > 0 && t < S(this).placementBreakpoint;
		});
		S(this).observer = t, t.observe(this);
	}
	disconnectedCallback() {
		S(this).observer?.disconnect(), S(this).listening?.removeEventListener("war-input", S(this).dependency), this.feature("timing")?.cancel(this), this.feature("validation")?.cancel(this), this.feature("suggestions")?.stop(this), cancelAnimationFrame(S(this).writeFrame), S(this).writeFrame = 0, cancelAnimationFrame(S(this).frame), S(this).frame = 0, clearTimeout(S(this).announceTimer), super.disconnectedCallback();
	}
	reflectStates(e) {
		N(S(this), e);
	}
	applyTheme() {
		P(S(this));
	}
	applyAssist() {
		F(S(this));
	}
	applyPartClasses() {
		I(S(this));
	}
	get value() {
		return S(this).text;
	}
	set value(e) {
		S(this).controlled === void 0 ? S(this).assigned = e !== void 0 : (S(this).controlled ? e === void 0 : e !== void 0) && !S(this).warnedSwitch && (S(this).warnedSwitch = !0, m("switched between controlled and uncontrolled mode. Pass value from the first render, or never.")), e !== void 0 && (S(this).hostValue = String(e ?? ""), S(this).multiline && (S(this).hostValue = s(S(this).hostValue)), S(this).hostSet = !0, S(this).committed = S(this).hostValue, !S(this).coalesce || !this.inputElement ? S(this).write(S(this).hostValue) : (S(this).text = S(this).hostValue, S(this).writeFrame ||= requestAnimationFrame(() => {
			S(this).writeFrame = 0, S(this).write(S(this).text);
		})));
	}
	get shownText() {
		return L(S(this));
	}
	get maskHint() {
		return R(S(this));
	}
	get inputElement() {
		return z(S(this));
	}
	get form() {
		return Ce(S(this));
	}
	get validity() {
		return we(S(this));
	}
	get messagesBySeverity() {
		return Te(S(this));
	}
	get errors() {
		return Ee(S(this));
	}
	get pending() {
		return De(S(this));
	}
	get validationState() {
		return Oe(S(this));
	}
	get customMessage() {
		return ke(S(this));
	}
	get validationMessage() {
		let e = this.validity;
		if (S(this).errorText) return S(this).errorText;
		let t = Object.keys(e).find((t) => t !== "valid" && e[t]);
		if (!t) return "";
		let n = {
			label: S(this).label || S(this).hostLabel || "",
			min: S(this).minLength ?? 0,
			max: S(this).maxLength ?? 0,
			length: x(S(this).text).length
		}, r = S(this).messageFormatter?.(t, n) ?? S(this).messages?.[t] ?? J.messages[t];
		return r === void 0 ? t === "customError" ? this.customMessage : S(this).localize.message(y[t], n) : r.replace(/\{(label|min|max|length)\}/g, (e, t) => String(n[t]));
	}
	checkValidity() {
		return Ae(S(this));
	}
	reportValidity() {
		return je(S(this));
	}
}, ht = class extends mt {
	focus(e) {
		se(S(this), e);
	}
	blur() {
		ce(S(this));
	}
	select() {
		le(S(this));
	}
	setSelectionRange(e, t, n) {
		ue(S(this), e, t, n);
	}
	getSelection() {
		return de(S(this));
	}
	setRangeText(e, t, n, r = "preserve") {
		fe(S(this), e, t, n, r);
	}
	getValue() {
		return pe(S(this));
	}
	setValue(e, t = {}) {
		me(S(this), e, t);
	}
	clear() {
		he(S(this));
	}
	formResetCallback() {
		ge(S(this));
	}
	formDisabledCallback(e) {
		_e(S(this), e);
	}
	get blocked() {
		return Me(S(this));
	}
	get inputType() {
		return B(S(this));
	}
	selectable() {
		return Pe(S(this));
	}
	write(e) {
		Fe(S(this), e);
	}
	sync() {
		Ie(S(this));
	}
	revertUnlessAccepted() {
		Le(S(this));
	}
	edit(e) {
		Re(S(this), e);
	}
	get hasPending() {
		return Ne(S(this));
	}
	flushPending() {
		ze(S(this));
	}
	cancelPending() {
		Be(S(this));
	}
	getInputAdapter() {
		return Ve(S(this));
	}
	acceptHint() {
		He(S(this));
	}
	autofillStart = (e) => Je(S(this), e);
	shape(e) {
		return Ue(S(this), e);
	}
	reject(e) {
		We(S(this), e);
	}
	get formValue() {
		return ve(S(this));
	}
	getWrappedValue() {
		return rt(S(this));
	}
	getLineCount() {
		return it(S(this));
	}
	getCaretLine() {
		return at(S(this));
	}
	getVisualRowCount() {
		return ot(S(this));
	}
	getSize() {
		return st(S(this));
	}
	setSize(e) {
		ct(S(this), e);
	}
	resetSize() {
		lt(S(this));
	}
	measure() {
		ut(S(this));
	}
	scheduleMeasure() {
		dt(S(this));
	}
	get rawValue() {
		return ye(S(this));
	}
	get length() {
		return be(S(this));
	}
	get remaining() {
		return xe(S(this));
	}
	truncate(e = S(this).maxLength ?? 1e400) {
		Ge(S(this), e);
	}
	get maskComplete() {
		return Se(S(this));
	}
	commit() {
		Ke(S(this));
	}
	handleInput = (e) => Ye(S(this), e);
	compositionEnd = (e) => Xe(S(this), e);
	handleKey = (e) => Ze(S(this), e);
	get rewrites() {
		return Qe(S(this));
	}
	step(e) {
		qe(S(this), e);
	}
	handleFocus = () => $e(S(this));
	handlePaste = (e) => et(S(this), e);
	focusFromArea = (e) => tt(S(this), e);
	handleBlur = () => nt(S(this));
}, gt = class extends ht {
	willUpdate(e) {
		te(S(this), e);
	}
	adoptServerText() {
		ne(S(this));
	}
	referencedText(e) {
		return re(S(this), e);
	}
	get showsInvalid() {
		return V(S(this));
	}
	updated(e) {
		ie(S(this), e);
	}
	announceLength() {
		ae(S(this));
	}
	firstUpdated() {
		oe(S(this));
	}
	renderInput(e, t, n, r, i) {
		return H(S(this), e, t, n, r, i);
	}
	render() {
		return q(S(this));
	}
}, Y = class extends gt {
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
		focused: { state: !0 }
	};
	constructor() {
		super(), this.type = "text", this.label = "", this.labelPlacement = "top", this.labelWidth = "", this.placementBreakpoint = 0, this.density = "standard", this.infoHint = "", this.unstyled = !1, this.hintOpen = !1, this.narrow = !1, this.focused = !1, this.autofocus = !1, this.mask = "", this.unmask = !1, this.allowedChars = "", this.textCase = "none", this.trim = "none", this.counter = "", this.countMode = "character", this.clearable = !1, this.revealable = !1, this.copyable = !1, this.loading = !1, this.prefixText = "", this.suffixText = "", this.variant = "outlined", this.size = "md", this.fullWidth = !1, this.showOptional = !1, this.enterKeyHint = "", this.spellCheck = "", this.autocapitalize = "", this.dirty = !1, this.touched = !1, this.revealed = !1, this.copied = !1, this.hydrationPolicy = "adopt-dom";
	}
}, X = class extends Y {
	static properties = {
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
		inputMode: { attribute: "inputmode" },
		theme: { reflect: !0 },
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
		showErrors: { state: !0 }
	};
	constructor() {
		super(), this.visuallyHiddenLabel = !1, this.inputId = "", this.placeholder = "", this.helperText = "", this.errorText = "", this.validationTrigger = "blur", this.required = !1, this.disabled = !1, this.readonly = !1, this.name = "", this.pattern = "", this.maxLengthMode = "block", this.autocomplete = "", this.inputMode = "", this.theme = "auto", this.showErrors = !1, this.searchable = !1, this.statusIcons = !1, this.escapeClears = !1, this.maskType = "", this.cleanPaste = !1, this.rejectFeedback = !1, this.counterThreshold = 0, this.unicodeForm = "", this.ignoreWhitespace = !1, this.announceDelay = 1e3, this.localizedCounter = !1, this.textDirection = "", this.normalizeDigits = !1;
	}
}, Z = class extends X {
	static properties = {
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
		announcement: { state: !0 },
		formDisabled: { state: !0 }
	};
	constructor() {
		super(), this.debounceMs = 0, this.throttleMs = 0, this.noThrottleTrailing = !1, this.coalesce = !1, this.perfMarks = !1, this.testMode = !1, this.testId = "", this.dependsOn = "", this.asyncDebounce = 300, this.messageDisplay = "first", this.purpose = "", this.detectAutofill = !1, this.announceAutofill = !1, this.autofilled = !1, this.inlineHint = "", this.multiline = !1, this.rows = 3, this.autoGrow = !1, this.noShrink = !1, this.resize = "none", this.resizeStep = 16, this.wrap = "soft", this.wrapColumn = 0, this.tabBehavior = "focus", this.tabSize = 2, this.insertSpaces = !0, this.enterBehavior = "newline", this.sizeToPlaceholder = !1, this.formDisabled = !1, this.announcement = "";
	}
}, _t = t`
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
`, vt = t`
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
`, yt = t`${_t}${vt}`, Q = /* @__PURE__ */ e({ WarTextBox: () => $ });
d("text-box", "en", f);
var bt = { setGlobalMessages(e) {
	J.messages = { ...e };
} }, $ = class extends Z {
	static formAssociated = !0;
	static properties = {
		...Y.properties,
		...X.properties,
		...Z.properties
	};
	static styles = [l.styles, yt];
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
			load: () => import("./warui-timing2.mjs")
		},
		testing: {
			props: {
				testMode: !1,
				testId: ""
			},
			load: () => import("./warui-testing.mjs")
		}
	});
	constructor() {
		super(), this.addEventListener("focusin", () => {
			this.focused = !0;
		}), this.addEventListener("focusout", () => {
			this.focused = !1;
		}), this.addEventListener("invalid", () => {
			this.showErrors = !0;
		});
	}
};
u("text-box", $);
export { j as a, D as c, A as i, bt as n, k as o, Q as r, w as s, $ as t };
