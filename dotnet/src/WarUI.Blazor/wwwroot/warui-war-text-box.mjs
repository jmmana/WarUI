import { t as e } from "./warui-rolldown-runtime.mjs";
import { n as t, o as n, u as r } from "./warui-lit.mjs";
import { t as i } from "./warui-if-defined.mjs";
import { n as a, t as o } from "./warui-registration.mjs";
import { t as s } from "./warui-localize-controller.mjs";
// packages/components/dist/components/text-box/text-box-extras.js
function c(e, t, n) {
	return e.filter(({ when: e }) => !e || e === "always" || e === "filled" && t || e === "empty" && !t || e === "focused" && n).sort((e, t) => (e.order ?? 0) - (t.order ?? 0));
}
function l(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = t;
		for (; /\p{Nd}/u.test(String.fromCodePoint(n - 1));) n--;
		return String((t - n) % 10);
	});
}
function u(e, t) {
	let n = e.replace(/\r\n?/g, "\n").replace(/[^\P{C}\t\n‍]/gu, "");
	return t ? n : n.replace(/\s*[\n\t]\s*/g, " ").trim();
}
function d(e) {
	let t = new Intl.DateTimeFormat(e, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		calendar: "gregory",
		numberingSystem: "latn"
	}).formatToParts(new Date(2e3, 10, 22)), n = [], r = "";
	for (let e of t) e.type === "literal" ? r += e.value.replace(/‏/g, "") : (n.push(e.type), r += e.type === "year" ? "9999" : "99");
	return {
		mask: r,
		order: n
	};
}
function f(e, t) {
	let n = e.match(/\d+/g) ?? [], { order: r } = d(t), i = (e) => n[r.indexOf(e)] ?? "", [a, o, s] = [
		i("year"),
		i("month"),
		i("day")
	];
	if (a.length !== 4 || !o || !s) return "";
	let c = new Date(Date.UTC(Number(a), Number(o) - 1, Number(s))), l = `${a}-${o.padStart(2, "0")}-${s.padStart(2, "0")}`;
	return c.toISOString().startsWith(l) ? l : "";
}
var p = {
	AT: 20,
	BE: 16,
	BR: 29,
	CH: 21,
	DE: 22,
	DK: 18,
	ES: 24,
	FI: 18,
	FR: 27,
	GB: 22,
	IE: 22,
	IT: 27,
	NL: 18,
	NO: 15,
	PL: 28,
	PT: 25,
	SE: 24
};
function m(e) {
	let t = e.toUpperCase().replace(/[^A-Z0-9]/g, ""), n = p[t.slice(0, 2)] ?? 34;
	return (t.slice(0, n).match(/.{1,4}/g) ?? []).join(" ");
}
function h(e) {
	let t = e.replace(/\s/g, "").toUpperCase(), n = p[t.slice(0, 2)];
	if (n ? t.length !== n : t.length < 15) return !1;
	let r = 0;
	for (let e of t.slice(4) + t.slice(0, 4)) for (let t of String(parseInt(e, 36))) r = (r * 10 + Number(t)) % 97;
	return r === 1;
}
function g(e) {
	let t = new Intl.NumberFormat(e, { useGrouping: !0 }).formatToParts(11111.5);
	return {
		group: t.find((e) => e.type === "group")?.value ?? "",
		decimal: t.find((e) => e.type === "decimal")?.value ?? "."
	};
}
function _(e, t) {
	let { decimal: n } = g(t), r = !1;
	return Array.from(l(e)).filter((e, t) => /\d/.test(e) ? !0 : e === "-" ? t === 0 : e !== n || r ? !1 : r = !0).join("");
}
function v(e, t) {
	let { group: n, decimal: r } = g(t);
	return _(n ? e.split(n).join("") : e, t).replace(r, ".");
}
function y(e, t) {
	let n = Number(e);
	return e && Number.isFinite(n) ? new Intl.NumberFormat(t, {
		maximumFractionDigits: 20,
		useGrouping: !0
	}).format(n) : e;
}
function b(e, t) {
	let n = (e.match(/[\p{L}\p{Nd}]/gu) ?? []).length, r = (e) => (e.match(/[9a*]/g) ?? []).length;
	return t.find((e) => r(e) >= n) ?? t.at(-1) ?? "";
}
function ee(e) {
	let t = e.shadowRoot, n = t?.querySelector("input, textarea");
	if (!t || !n) return ["the field is not rendered."];
	let r = [];
	n.getAttribute("aria-label") || t.querySelector("label")?.textContent?.trim() || r.push(n.getAttribute("placeholder") ? "only a placeholder names the field." : "the field has no accessible name.");
	for (let e of t.querySelectorAll("button")) e.getAttribute("aria-label") || r.push("an action button has no accessible name.");
	for (let e of (n.getAttribute("aria-describedby") ?? "").split(" ")) e && !t.getElementById(e) && r.push(`aria-describedby points to a missing "${e}".`);
	return r;
}
// packages/components/dist/components/text-box/text-box-logic.js
var te = {
	9: /\p{Nd}/u,
	a: /\p{L}/u,
	"*": /[\p{L}\p{Nd}]/u
}, x = /* @__PURE__ */ new Map();
function S(e, t) {
	let n = t ? void 0 : x.get(e);
	if (n) return n;
	let r = {
		...te,
		...t
	}, i = [], a = 0, o;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n === "[" ? o = ++a : n === "]" ? o = void 0 : n === "\\" && t + 1 < e.length ? i.push({
			literal: e[++t],
			optional: o
		}) : r[n] ? i.push({
			token: r[n],
			optional: o
		}) : i.push({
			literal: n,
			optional: o
		});
	}
	return t || x.set(e, i), i;
}
function C(e, t, n = {}) {
	let r = S(t, n.tokens), i = 0, a = "", o = "", s = 0, c = n.caretRaw === 0 ? 0 : -1, l = 0;
	for (let t of e) {
		let e = i, u = "";
		for (; e < r.length && r[e]?.literal !== void 0;) u += r[e]?.literal, e++;
		let d = r[e];
		for (; d?.optional && d.token && !d.token.test(t);) {
			let t = d.optional, n = e;
			for (; r[n]?.optional === t;) n++;
			for (u = ""; r[n] && r[n]?.literal !== void 0;) u += r[n++]?.literal;
			e = n, d = r[e];
		}
		d?.token ? u && t === u[l] ? l++ : d.token.test(t) ? (a += u + t, o += t, l = 0, i = e + 1, n.caretRaw === Array.from(o).length && (c = a.length)) : s++ : s++;
	}
	return {
		display: a,
		raw: o,
		complete: !r.slice(i).some((e) => e.token && !e.optional),
		rejected: s,
		caret: c < 0 ? a.length : c
	};
}
function w(e, t, n = "_", r) {
	let i = 0, a = "";
	for (let o of S(e, r)) o.optional || (o.token && i++, i <= t && o.token || (a += o.token ? n : o.literal ?? ""));
	return a;
}
function T(e, t) {
	let n;
	try {
		n = RegExp(`^(?:${t})$`, "u");
	} catch {
		return e;
	}
	return Array.from(e).filter((e) => n.test(e)).join("");
}
function E(e, t) {
	return t === "upper" ? e.toLocaleUpperCase() : t === "lower" ? e.toLocaleLowerCase() : e;
}
function D(e, t) {
	return t === "word" ? Array.from(new Intl.Segmenter(void 0, { granularity: "word" }).segment(e)).filter((e) => e.isWordLike).length : t === "byte" ? new TextEncoder().encode(e).length : t === "utf16" ? e.length : t === "codepoint" ? Array.from(e).length : Array.from(new Intl.Segmenter().segment(e)).length;
}
function ne(e) {
	return e.replace(/\r\n?/g, "\n");
}
function O(e, t) {
	return t === void 0 ? "ok" : e > t ? "over" : e >= t * .9 ? "warning" : "ok";
}
// packages/components/dist/components/text-box/text-box-multiline.js
function k(e, t) {
	return t > 0 ? e.split("\n").flatMap((e) => {
		let n = [], r = e;
		for (; r.length > t;) {
			let e = r.lastIndexOf(" ", t), i = e > 0 ? e : t;
			n.push(r.slice(0, i)), r = r.slice(e > 0 ? i + 1 : i);
		}
		return [...n, r];
	}).join("\n") : e;
}
function A(e) {
	return e.split("\n").length;
}
function j(e, t) {
	return A(e.slice(0, t));
}
function M(e, t, n, r, i = !1) {
	let a = e.slice(t, n).includes("\n");
	if (!i && !a) return {
		text: e.slice(0, t) + r + e.slice(n),
		start: t + r.length,
		end: t + r.length
	};
	let o = e.lastIndexOf("\n", t - 1) + 1, s = e.slice(o, n).split("\n"), c = r === "	" ? 1 : r.length, l = s.map((e) => i ? e.replace(RegExp(`^(\t| {1,${c}})`), "") : r + e), u = l.join("\n"), d = (l[0]?.length ?? 0) - (s[0]?.length ?? 0);
	return {
		text: e.slice(0, o) + u + e.slice(n),
		start: Math.max(o, t + d),
		end: o + u.length
	};
}
function re(e) {
	let t = getComputedStyle(e);
	return t.lineHeight.endsWith("px") ? parseFloat(t.lineHeight) : (parseFloat(t.fontSize) || 16) * 1.5;
}
function ie(e, t) {
	let n = re(e), r = parseFloat(e.style.height) || 0, i = !e.value && t.sizeToPlaceholder;
	i && (e.value = e.placeholder), e.style.height = "auto";
	let a = e.scrollHeight;
	i && (e.value = "");
	let o = t.minRows * n, s = t.maxRows ? t.maxRows * n : 1e400, c = Math.min(Math.max(a, o), Math.max(s, o));
	t.autoShrink || (c = Math.max(c, r)), e.style.height = `${c}px`;
	let l = a > c + 1;
	return e.style.overflowY = l ? "auto" : "hidden", {
		lines: A(e.value),
		rows: Math.max(1, Math.round(a / n)),
		height: c,
		overflowing: l
	};
}
// packages/components/dist/components/text-box/text-box-styles.js
var ae = r`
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
  textarea[data-resize='vertical'] {
    resize: vertical;
  }
  textarea[data-resize='horizontal'] {
    resize: horizontal;
  }
  textarea[data-resize='both'] {
    resize: both;
  }
  textarea[data-wrap='anywhere'] {
    word-break: break-all;
  }
  textarea[data-wrap='off'] {
    white-space: pre;
    overflow-x: auto;
  }
  .grip {
    align-self: flex-end;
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
  .counter {
    text-align: end;
    font-variant-numeric: var(
      --war-textbox-counter-font-variant-numeric,
      tabular-nums
    );
  }
  .counter[data-state='warning'] {
    color: var(--war-color-warning, Mark);
  }
  .counter[data-state='over'] {
    color: var(--war-color-danger, Mark);
    font-weight: 600;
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
  .note[data-severity='warning'] {
    color: var(--war-textbox-warning-color, var(--war-color-warning, Mark));
  }
  .note[data-severity='success'] {
    color: var(
      --war-textbox-success-color,
      var(--war-color-success, CanvasText)
    );
  }
  .note[data-severity='info'] {
    color: var(--war-textbox-info-color, var(--war-color-on-surface-muted));
  }
  :host([data-validation-state='warning']) .field {
    border-color: var(
      --war-textbox-warning-border-color,
      var(--war-color-warning, Mark)
    );
  }
  :host([data-validation-state='success']) .field {
    border-color: var(
      --war-textbox-valid-border-color,
      var(--war-color-success, GrayText)
    );
  }
  .error ul {
    margin: 0;
    padding-inline-start: 1.2em;
  }
  input:-webkit-autofill {
    animation: war-autofill-start 1ms;
    box-shadow: 0 0 0 100vmax var(--war-textbox-autofill-bg, Field) inset;
  }
  input:not(:-webkit-autofill) {
    animation: war-autofill-end 1ms;
  }
  @keyframes war-autofill-start {
    from {
      opacity: 1;
    }
  }
  @keyframes war-autofill-end {
    from {
      opacity: 1;
    }
  }
  :host([data-autofilled]) .field {
    background: var(--war-textbox-autofill-bg, Field);
    border-inline-start-width: 4px;
  }
`, N = /* @__PURE__ */ new Map();
function oe(e, t) {
	N.set(e, { ...t });
}
function se(e) {
	return N.get(e) ?? {};
}
function P(e) {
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
function F(e, t) {
	let [n, r] = [P(e), P(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
// packages/components/dist/components/text-box/text-box-layout.js
var I = [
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
function L(e) {
	let t = e;
	for (let [n, r, i, a] of I) {
		if (e.hasAttribute(n) || t[i] !== a) continue;
		let o = e.closest(`[${r}]`)?.getAttribute(r);
		o && e.setAttribute(n, o);
	}
}
function R(e, t) {
	return t && (e === "left" || e === "inline") ? "top" : e;
}
function z(e) {
	let t = e.closest("[data-war-align-labels]");
	if (!t) return;
	let n = [...t.querySelectorAll("war-text-box")], r = Math.max(0, ...n.map((e) => e.shadowRoot?.querySelector("label")?.scrollWidth ?? 0));
	if (r) for (let e of n) e.shadowRoot?.querySelector(".root")?.style.setProperty("--war-textbox-label-width", `${r}px`);
}
// packages/components/dist/components/text-box/text-box-emit.js
var B = class {
	sendDebounced;
	sendThrottled;
	debounceTimer;
	throttleTimer;
	debounced;
	throttled;
	lastDebounced;
	lastThrottled = 0;
	constructor(e, t) {
		this.sendDebounced = e, this.sendThrottled = t;
	}
	get pending() {
		return this.debounced !== void 0 || this.throttled !== void 0;
	}
	push(e, t, n, r) {
		if (t > 0 && (this.debounced = e, clearTimeout(this.debounceTimer), this.debounceTimer = setTimeout(() => this.flushDebounced(), t)), !(n > 0)) return;
		let i = this.lastThrottled + n - Date.now();
		i <= 0 && this.throttleTimer === void 0 ? (this.lastThrottled = Date.now(), this.sendThrottled(e)) : r && (this.throttled = e, this.throttleTimer ??= setTimeout(() => this.flushThrottled(), i));
	}
	flushDebounced() {
		clearTimeout(this.debounceTimer);
		let e = this.debounced;
		this.debounced = void 0, e !== void 0 && e !== this.lastDebounced && (this.lastDebounced = e, this.sendDebounced(e));
	}
	flushThrottled() {
		clearTimeout(this.throttleTimer), this.throttleTimer = void 0;
		let e = this.throttled;
		this.throttled = void 0, e !== void 0 && (this.lastThrottled = Date.now(), this.sendThrottled(e));
	}
	flush() {
		this.flushDebounced(), this.flushThrottled();
	}
	cancel() {
		clearTimeout(this.debounceTimer), clearTimeout(this.throttleTimer), this.throttleTimer = void 0, this.debounced = void 0, this.throttled = void 0;
	}
}, V = [
	"error",
	"warning",
	"info",
	"success"
];
function H(e, t, n) {
	return e.map((e) => ({
		severity: e.severity ?? "error",
		message: e.check(t, n)
	})).filter((e) => e.message).sort((e, t) => V.indexOf(e.severity) - V.indexOf(t.severity));
}
var U = class {
	changed;
	error = "";
	pending = !1;
	value;
	timer;
	controller;
	constructor(e) {
		this.changed = e;
	}
	update(e, t, n, r) {
		let i = t && r && e ? e : void 0;
		i !== this.value && (this.cancel(), this.value = i, this.error = "", i !== void 0 && (this.pending = !0, this.timer = setTimeout(() => {
			let e = this.controller = new AbortController(), n = (t) => {
				e.signal.aborted || (this.error = t, this.pending = !1, this.changed());
			};
			t(i, e.signal).then(n, () => n("Could not validate."));
		}, Math.max(0, n))));
	}
	cancel() {
		clearTimeout(this.timer), this.controller?.abort(), this.pending = !1, this.value = void 0;
	}
};
function W(e) {
	return [...e.querySelectorAll("war-text-box")].filter((e) => !e.validity.valid).map((e) => ({
		field: e,
		label: e.label,
		message: e.validationMessage
	}));
}
// packages/components/dist/components/text-box/text-box-assist.js
var G = {
	autocapitalize: "none",
	spellcheck: "false"
}, K = {
	email: {
		autocomplete: "email",
		inputmode: "email",
		...G
	},
	username: {
		autocomplete: "username",
		...G
	},
	"current-password": {
		autocomplete: "current-password",
		...G
	},
	"new-password": {
		autocomplete: "new-password",
		...G
	},
	"one-time-code": {
		autocomplete: "one-time-code",
		inputmode: "numeric",
		enterkeyhint: "done",
		...G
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
		...G
	},
	search: {
		autocomplete: "off",
		enterkeyhint: "search",
		inputmode: "search"
	}
};
function ce(e) {
	return [
		e.section && `section-${e.section}`,
		e.address,
		e.contact,
		e.field,
		e.webauthn && "webauthn"
	].filter(Boolean).join(" ");
}
function le(e) {
	let t = [], n = e.autocomplete;
	return e.type === "password" && !n.includes("password") && t.push("Password fields need autocomplete=\"current-password\" or \"new-password\"."), n && n !== "off" && !e.name && t.push("Autofill needs a name attribute."), e.suggestions && n && n !== "off" && t.push("Suggestions and browser autofill will compete; use \"off\"."), t;
}
// packages/components/dist/components/text-box/war-text-box.js
var ue = /* @__PURE__ */ e({ WarTextBox: () => $ }), q = {}, J = { setGlobalMessages(e) {
	q = { ...e };
} }, Y = [
	"text",
	"password",
	"email",
	"url",
	"tel",
	"search"
], de = {
	valueMissing: "textBoxValueMissing",
	typeMismatch: "textBoxTypeMismatch",
	patternMismatch: "textBoxPatternMismatch",
	tooShort: "textBoxTooShort",
	tooLong: "textBoxTooLong"
}, fe = 0, X = /* @__PURE__ */ new Set();
function Z(e) {
	globalThis.process?.env?.NODE_ENV !== "production" && console.warn(`WarTextBox: ${e}`);
}
function Q(e) {
	return Array.from(new Intl.Segmenter().segment(e), (e) => e.segment);
}
var $ = class extends a {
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
	static styles = [a.styles, ae];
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
	tabEscaped = !1;
	writeFrame = 0;
	delegated = [];
	suggestionRun;
	asyncRun = new U(() => {
		this.sync(), this.requestUpdate();
	});
	emitter = new B((e) => this.emit("debounced-value-change", { value: e }), (e) => this.emit("throttled-value-change", { value: e }));
	dependency = (e) => {
		let t = e.target;
		t !== this && t.name && this.dependsOn.split(" ").includes(t.name) && (this.sync(), this.requestUpdate());
	};
	listening;
	localize = new s(this);
	internals = typeof this.attachInternals == "function" ? this.attachInternals() : void 0;
	uid = `war-text-box-${++fe}`;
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
		super.connectedCallback(), L(this), this.listening = this.getRootNode(), this.listening.addEventListener("war-input", this.dependency), typeof ResizeObserver == "function" && (this.observer = new ResizeObserver(([e]) => {
			let t = e?.contentRect.width ?? 0;
			this.narrow = t > 0 && t < this.placementBreakpoint;
		}), this.observer.observe(this));
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.listening?.removeEventListener("war-input", this.dependency), this.emitter.cancel(), this.asyncRun.cancel(), this.suggestionRun?.abort(), cancelAnimationFrame(this.writeFrame), this.writeFrame = 0, cancelAnimationFrame(this.frame), this.frame = 0, clearTimeout(this.announceTimer), super.disconnectedCallback();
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
		let e = se(this.theme);
		this.themed = Object.keys(e);
		for (let [t, n] of Object.entries(e)) this.style.setProperty(t, n);
	}
	applyAssist() {
		let e = this.inputElement;
		if (!e) return;
		let t = K[this.purpose], n = (t, n, r) => {
			!n && r && e.setAttribute(t, r);
		};
		t && (n("autocomplete", this.autocomplete, t.autocomplete), n("inputmode", this.inputMode, t.inputmode), n("enterkeyhint", this.enterKeyHint, t.enterkeyhint), n("autocapitalize", this.autocapitalize, t.autocapitalize), n("spellcheck", this.spellCheck, t.spellcheck));
		for (let t of this.delegated) e.removeAttribute(t);
		let r = this.ariaDelegate ?? {};
		this.delegated = Object.keys(r);
		for (let [t, n] of Object.entries(r)) e.setAttribute(t, n);
		if (r.role === "combobox" && !this.autocomplete && !t && e.setAttribute("autocomplete", "off"), this.testMode && this.style.setProperty("--war-motion-scale", "0"), this.testId) for (let e of this.renderRoot.querySelectorAll("[part]")) e.setAttribute("data-testid", `${this.testId}-${e.getAttribute("part").split(" ").pop()}`);
	}
	applyPartClasses() {
		for (let [e, t] of Object.entries(this.partClasses ?? {})) this.renderRoot.querySelector(`[part~="${e}"]`)?.classList.add(...t.split(" ").filter(Boolean));
	}
	get value() {
		return this.text;
	}
	set value(e) {
		this.controlled === void 0 ? this.assigned = e !== void 0 : (this.controlled ? e === void 0 : e !== void 0) && !this.warnedSwitch && (this.warnedSwitch = !0, Z("switched between controlled and uncontrolled mode. Pass value from the first render, or never.")), e !== void 0 && (this.hostValue = String(e ?? ""), this.multiline && (this.hostValue = ne(this.hostValue)), this.hostSet = !0, this.committed = this.hostValue, !this.coalesce || !this.inputElement ? this.write(this.hostValue) : (this.text = this.hostValue, this.writeFrame ||= requestAnimationFrame(() => {
			this.writeFrame = 0, this.write(this.text);
		})));
	}
	get shownText() {
		return this.text;
	}
	get maskHint() {
		return this.mask ? w(this.mask, 0, "_", this.maskTokens) : void 0;
	}
	get inputElement() {
		return this.renderRoot?.querySelector("input, textarea") ?? null;
	}
	get form() {
		return this.internals?.form ?? null;
	}
	get validity() {
		let e = this.inputElement?.validity, t = this.minLength === void 0 && this.maxLength === void 0 ? this.text.length : Q(this.text).length, n = this.maxWords !== void 0 && D(this.text, "word") > this.maxWords, r = {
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
		return H(this.rules ?? [], this.text, (e) => this.other(e));
	}
	get errors() {
		let e = this.messagesBySeverity.filter((e) => e.severity === "error").map((e) => e.message);
		return [
			this.validate?.(this.text),
			...e,
			this.asyncRun.error
		].filter((e) => !!e);
	}
	get pending() {
		return this.asyncRun.pending;
	}
	get validationState() {
		return this.validity.valid ? this.pending ? "pending" : this.messagesBySeverity[0]?.severity ?? "none" : "error";
	}
	get customMessage() {
		return this.errors[0] ?? "";
	}
	other(e) {
		return (this.form ?? this.getRootNode()).querySelector(`[name="${e}"]`)?.value ?? "";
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
			length: Q(this.text).length
		}, r = this.messageFormatter?.(t, n) ?? this.messages?.[t] ?? q[t];
		return r === void 0 ? t === "customError" ? this.customMessage : this.localize.message(de[t], n) : r.replace(/\{(label|min|max|length)\}/g, (e, t) => String(n[t]));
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
			Z("setRangeText does nothing on a readonly or disabled field.");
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
		this.controlled && !t.emit ? Z("setValue is ignored on a controlled field; update value instead.") : (this.write(e), t.emit ? (this.emit("input", { value: e }), this.emit("value-change", { value: e }), this.revertUnlessAccepted()) : this.committed = e);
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
		return this.revealed && this.type === "password" ? "text" : Y.includes(this.type) ? this.type : "text";
	}
	selectable() {
		return this.inputType !== "email" || (Z("selection is not supported by type=\"email\"."), !1);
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
			let n = Q(e.value);
			n.length > t && (e.value = n.slice(0, t).join(""));
		}
		let n = this.shape(e), r = n !== this.text;
		r && (this.dirty = !0), r && !this.composing && this.text !== "\0" && (this.history.push(this.text), this.history.length > 100 && this.history.shift(), this.future = []), this.text = n, this.sync(), this.requestUpdate(), this.scheduleMeasure(), this.emit("input", { value: n }), !this.composing && r && (this.emit("value-change", { value: n }), this.revertUnlessAccepted(), this.testMode ? (this.debounceMs && this.emit("debounced-value-change", { value: n }), this.throttleMs && this.emit("throttled-value-change", { value: n })) : this.emitter.push(n, this.debounceMs, this.throttleMs, !this.noThrottleTrailing), this.suggest(n), this.perfMarks && performance.mark("war-text-box:input"));
	}
	get hasPending() {
		return this.emitter.pending;
	}
	flushPending() {
		this.emitter.flush();
	}
	cancelPending() {
		this.emitter.cancel();
	}
	async suggest(e) {
		if (!this.suggestionProvider) return;
		this.suggestionRun?.abort();
		let t = this.suggestionRun = new AbortController();
		try {
			let n = await this.suggestionProvider(e, t.signal);
			t.signal.aborted || (this.suggestions = n);
		} catch {
			t.signal.aborted || (this.suggestions = []);
		}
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
		this.hintRest && this.setValue(this.inlineHint, { emit: !0 });
	}
	get hintRest() {
		return this.text && this.inlineHint.startsWith(this.text) ? this.inlineHint.slice(this.text.length) : "";
	}
	autofillStart = (e) => {
		if (!this.detectAutofill) return;
		let t = e.animationName === "war-autofill-start";
		if (!t && e.animationName !== "war-autofill-end" || (this.autofilled = t, this.toggleAttribute("data-autofilled", t), !t)) return;
		let n = this.inputElement;
		n && n.value !== this.text && this.edit(n), this.showErrors = !0, this.emit("autofill", { value: this.text });
	};
	shape(e) {
		let t = e.value, n = t;
		if (!this.composing) {
			n = E(n, this.textCase), this.allowedChars && (n = T(n, this.allowedChars)), this.trim === "input" && (n = n.trim()), this.normalizeDigits && (n = l(n)), this.unicodeForm && (n = n.normalize(this.unicodeForm)), this.maskType === "number" && (n = _(n, this.localize.locale)), this.maskType === "iban" && (n = m(n));
			let r = this.maskType === "date" ? d(this.localize.locale).mask : this.masks ? b(n, this.masks) : this.mask;
			if (r) {
				let i = Array.from(C(t.slice(0, e.selectionStart ?? t.length), r, { tokens: this.maskTokens }).raw).length, a = C(l(n), r, {
					caretRaw: i,
					tokens: this.maskTokens
				});
				return a.rejected && this.reject(a.rejected), n = a.display, n !== t && (e.value = n, this.inputType !== "email" && e.setSelectionRange(a.caret, a.caret)), n;
			}
		}
		if (n !== t) {
			n.length < t.length && this.trim !== "input" && this.reject(t.length - n.length);
			let r = Math.min(e.selectionStart ?? n.length, n.length);
			this.maskType === "iban" && (r = m(t.slice(0, e.selectionStart ?? t.length)).length), e.value = n, this.inputType !== "email" && e.setSelectionRange(r, r);
		}
		return n;
	}
	reject(e) {
		this.emit("reject", { rejected: e }), this.rejectFeedback && (this.announcement = this.localize.message("textBoxRejected"));
	}
	get formValue() {
		return this.multiline && this.wrapColumn ? this.getWrappedValue() : this.unmask ? this.rawValue : this.text;
	}
	getWrappedValue() {
		return k(this.text, this.wrapColumn);
	}
	getLineCount() {
		return A(this.text);
	}
	getCaretLine() {
		return j(this.text, this.getSelection().start);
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
		let e = this.inputElement;
		if (!e || !this.multiline || !this.autoGrow) return;
		let t = ie(e, {
			minRows: this.minRows ?? this.rows,
			maxRows: this.maxRows,
			autoShrink: !this.noShrink,
			sizeToPlaceholder: this.sizeToPlaceholder
		}), n = this.metrics;
		this.metrics = t, t.height !== n?.height && this.emit("height-change", { height: t.height }), t.overflowing !== !!n?.overflowing && this.emit("overflow-change", { overflowing: t.overflowing }), t.lines !== (n?.lines ?? 1) && this.emit("line-count-change", { lines: t.lines });
	}
	scheduleMeasure() {
		!this.frame && this.multiline && this.autoGrow && (this.frame = requestAnimationFrame(() => {
			this.frame = 0, this.measure();
		}));
	}
	resizeKey(e) {
		let t = getComputedStyle(this).direction === "rtl" ? -1 : 1, n = this.resizeStep, r = this.getSize(), i = this.resize === "vertical" || this.resize === "both", a = this.resize === "horizontal" || this.resize === "both";
		if (i && e.key === "ArrowDown") r.height += n;
		else if (i && e.key === "ArrowUp") r.height -= n;
		else if (a && e.key === "ArrowRight") r.width += n * t;
		else if (a && e.key === "ArrowLeft") r.width -= n * t;
		else if (e.key === "Home") return this.resetSize();
		else return;
		e.preventDefault(), this.setSize({
			...i && { height: r.height },
			...a && { width: r.width }
		}), this.emit("size-change", this.getSize());
	}
	get rawValue() {
		return this.maskType === "number" ? v(this.text, this.localize.locale) : this.maskType === "date" ? f(this.text, this.localize.locale) : this.maskType === "iban" ? this.text.replace(/\s/g, "") : this.mask ? this.masked(this.text).raw : this.text;
	}
	masked(e, t) {
		return C(e, this.masks ? b(e, this.masks) : this.mask, {
			caretRaw: t,
			tokens: this.maskTokens
		});
	}
	get length() {
		return D(this.counted(this.text), this.countMode);
	}
	get remaining() {
		let e = this.countMode === "word" ? this.maxWords : this.maxLength;
		return e === void 0 ? void 0 : e - this.length;
	}
	counted(e) {
		return this.ignoreWhitespace ? e.replace(/\s/g, "") : e;
	}
	truncate(e = this.maxLength ?? 1e400) {
		let t = Q(this.text);
		t.length > e && this.setValue(t.slice(0, e).join(""), { emit: !0 });
	}
	get maskComplete() {
		return this.text ? this.maskType === "iban" ? h(this.text) : this.maskType === "date" ? !!f(this.text, this.localize.locale) : !this.mask && !this.masks || this.masked(this.text).complete : !0;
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
	multilineKey(e) {
		let t = e.currentTarget;
		if (e.key === "Escape" && (this.tabEscaped = !0), e.key === "Tab" && this.tabBehavior === "insert") {
			if (this.tabEscaped || this.readonly || this.blocked) {
				this.tabEscaped = !1;
				return;
			}
			e.preventDefault();
			let n = M(t.value, t.selectionStart ?? 0, t.selectionEnd ?? 0, this.insertSpaces ? " ".repeat(this.tabSize) : "	", e.shiftKey);
			t.value = n.text, t.setSelectionRange(n.start, n.end), this.edit(t);
		} else e.key !== "Escape" && (this.tabEscaped = !1), e.key === "Enter" && (e.ctrlKey || e.metaKey || this.enterBehavior === "send" && !e.shiftKey) && (e.preventDefault(), e.repeat || this.blocked || (this.commit(), this.emit("submit", { value: this.text }), this.form?.requestSubmit()));
	}
	handleKey = (e) => {
		if (e.isComposing || this.composing) return;
		if (this.beforeKey?.(e)) {
			e.preventDefault();
			return;
		}
		let t = e.currentTarget;
		if (this.hintRest && (e.key === "Tab" || e.key === "ArrowRight") && !e.shiftKey && t.selectionStart === this.text.length) e.preventDefault(), this.acceptHint();
		else {
			if (this.rewrites && (e.ctrlKey || e.metaKey)) {
				let t = e.key.toLowerCase();
				if (t === "z" || t === "y") {
					e.preventDefault(), this.step(t === "y" || e.shiftKey);
					return;
				}
			}
			if (this.escapeClears && e.key === "Escape" && this.text) e.preventDefault(), this.clearAction();
			else {
				if (this.multiline) return this.multilineKey(e);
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
		let e = this.parseOnFocus?.(this.text) ?? (this.maskType === "number" && this.text ? v(this.text, this.localize.locale).replace(".", y("0.5", this.localize.locale).charAt(1)) : void 0);
		e !== void 0 && e !== this.text && this.write(e);
	};
	handlePaste = (e) => {
		if (!this.cleanPaste && !this.pasteTransform || this.readonly || this.blocked) return;
		e.preventDefault();
		let t = e.currentTarget, n = e.clipboardData?.getData("text/plain") ?? "";
		this.cleanPaste && (n = u(n, this.multiline)), this.pasteTransform && (n = this.pasteTransform(n)), t.setRangeText(n, t.selectionStart ?? t.value.length, t.selectionEnd ?? t.value.length, "end"), this.edit(t);
	};
	focusFromArea = (e) => {
		e.composedPath().some((e) => e instanceof Element && e.matches("input, textarea, button, a, select, war-button")) || this.focus();
	};
	handleBlur = () => {
		this.touched = !0, this.formatOnBlur ? this.write(this.formatOnBlur(this.text)) : this.maskType === "number" && this.write(y(v(this.text, this.localize.locale), this.localize.locale)), this.commit(), this.validationTrigger === "blur" && (this.showErrors = !0);
	};
	willUpdate(e) {
		this.controlled === void 0 && (this.controlled = this.assigned, this.assigned && this.defaultValue !== void 0 && Z("received both value and defaultValue; value wins."), this.assigned || (this.text ||= this.defaultValue ?? ""), this.committed = this.text, this.adoptServerText()), e.has("type") && !Y.includes(this.type) && Z(`unsupported type "${this.type}", using "text".`), e.has("theme") && this.applyTheme(), e.has("theme") && this.theme !== "auto" ? this.setAttribute("data-war-theme", this.theme) : e.get("theme") && this.theme === "auto" && this.removeAttribute("data-war-theme");
		let t = this.localize.locale.split("-")[0] ?? "en";
		!["en", "es"].includes(t) && !X.has(t) && (X.add(t), Z(`no messages for locale "${t}", using "en".`));
	}
	adoptServerText() {
		let e = this.inputElement;
		e && this.hydrationPolicy !== "prefer-state" && e.value !== e.defaultValue && e.value !== this.text && (this.text = e.value, this.adopted = e.value, this.dirty = !0);
	}
	referencedText(e) {
		let t = this.getRootNode();
		return (e ?? "").split(/\s+/).filter(Boolean).map((e) => {
			let n = t.getElementById(e);
			return n || Z(`no element with id "${e}".`), n?.textContent?.trim() ?? "";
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
		})), this.asyncRun.update(this.text, this.asyncValidator, this.testMode ? 0 : this.asyncDebounce, !this.errorText && !this.validate?.(this.text)), this.reflectStates(this.showsInvalid), this.announceLength(), this.applyPartClasses(), e.has("unstyled") && this.shadowRoot && (this.shadowRoot.adoptedStyleSheets = this.unstyled ? [] : this.constructor.elementStyles.map((e) => e.styleSheet)), z(this), this.applyAssist(), this.multiline && (e.has("autoGrow") || e.has("maxRows") ? this.measure() : this.scheduleMeasure());
		let t = this.showsInvalid;
		t !== this.reportedInvalid && (this.reportedInvalid = t, this.emit("validation-change", {
			invalid: t,
			message: t ? this.validationMessage : ""
		}));
	}
	action(e, t, r, a, o) {
		return n`<button
      type="button"
      class="action"
      part=${`action action-${e}`}
      aria-label=${t}
      aria-pressed=${i(o === void 0 ? void 0 : String(o))}
      ?disabled=${this.blocked}
      @mousedown=${(e) => e.preventDefault()}
      @click=${a}
    >
      <span aria-hidden="true">${r}</span>
    </button>`;
	}
	clearAction() {
		let e = new CustomEvent("war-clear", {
			bubbles: !0,
			composed: !0,
			cancelable: !0
		});
		this.dispatchEvent(e) && (this.clear(), this.focus());
	}
	async copyAction() {
		try {
			await navigator.clipboard.writeText(this.text), this.copied = !0, this.emit("copy", { value: this.text }), setTimeout(() => {
				this.copied = !1;
			}, 1500);
		} catch {
			Z("the clipboard is not available.");
		}
	}
	renderCounter(e) {
		let t = this.length, r = this.countMode === "word" ? this.maxWords : this.maxLength, i = O(t, r), a = r !== void 0 && t < r * this.counterThreshold, o = (e) => this.localizedCounter ? new Intl.NumberFormat(this.localize.locale).format(e) : String(e), s = this.counterFormatter?.(t, r) ?? (r === void 0 ? o(t) : this.counter === "remaining" ? o(r - t) : `${o(t)} / ${o(r)}`);
		return n`<div
      id=${`${e}-counter`}
      class="counter"
      part="counter"
      data-state=${i}
      ?hidden=${a}
    >
      <bdi>${s}</bdi>
    </div>`;
	}
	announceLength() {
		let e = this.length;
		if (e === this.lengthSeen) return;
		let t = this.lengthSeen === void 0;
		if (this.lengthSeen = e, t) return;
		let n = this.remaining, r = this.countMode === "word" ? this.maxWords : this.maxLength;
		this.emit("length-change", {
			length: e,
			remaining: n,
			max: r
		}), clearTimeout(this.announceTimer), this.counter && n !== void 0 && r !== void 0 && (O(e, r) === "ok" ? this.announcement = "" : this.announceTimer = setTimeout(() => {
			let e = this.localize.locale, t = Math.abs(n), r = new Intl.PluralRules(e).select(t) === "one", i = n < 0 ? r ? "textBoxOverOne" : "textBoxOverOther" : r ? "textBoxRemainingOne" : "textBoxRemainingOther";
			this.announcement = this.localize.message(i, { count: new Intl.NumberFormat(e).format(t) });
		}, this.testMode ? 0 : this.announceDelay));
	}
	firstUpdated() {
		this.adopted !== void 0 && (this.emit("input", { value: this.adopted }), this.adopted = void 0), this.autofocus && this.inputElement?.focus();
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
	renderArea(e, r, a, o, s) {
		return n`<textarea
        id=${e}
        part="input"
        rows=${this.autoGrow ? this.minRows ?? this.rows : this.rows}
        wrap=${this.wrap === "off" ? "off" : "soft"}
        data-wrap=${this.wrap}
        cols=${i(this.cols)}
        data-resize=${this.resize}
        .value=${this.composing ? this.inputElement?.value ?? "" : this.text}
        placeholder=${i(this.placeholder || void 0)}
        enterkeyhint=${i(this.enterKeyHint || (this.enterBehavior === "send" ? "send" : void 0))}
        spellcheck=${i(this.spellCheck || void 0)}
        autocapitalize=${i(this.autocapitalize || void 0)}
        autocomplete=${i(this.autocomplete || void 0)}
        inputmode=${i(this.inputMode || void 0)}
        ?autofocus=${this.autofocus}
        ?required=${this.required}
        ?disabled=${this.blocked}
        ?readonly=${this.readonly}
        aria-label=${i(r || void 0)}
        aria-invalid=${i(a ? "true" : void 0)}
        aria-errormessage=${i(o ? `${e}-error` : void 0)}
        aria-describedby=${i(s || void 0)}
        @animationstart=${this.autofillStart}
        @input=${this.handleInput}
        @focus=${this.handleFocus}
        @paste=${this.handlePaste}
        dir=${i(this.textDirection || void 0)}
        @keydown=${this.handleKey}
        @blur=${this.handleBlur}
        @compositionstart=${() => {
			this.composing = !0;
		}}
        @compositionend=${this.compositionEnd}
      ></textarea
      >${this.resize === "none" ? t : n`<button
              type="button"
              class="action grip"
              part="resize-handle"
              aria-label=${`${this.label || "Field"}: resize with arrow keys, Home resets`}
              @keydown=${(e) => this.resizeKey(e)}
            >
              <span aria-hidden="true">⇲</span>
            </button>`}`;
	}
	render() {
		let e = this.inputId || this.uid, r = this.referencedText(this.hostLabelledBy) || this.hostLabel, a = this.referencedText(this.hostDescribedBy);
		r || this.label || this.warnedName || (this.warnedName = !0, Z("needs a label or aria-label; a placeholder is not a name."));
		let o = this.showsInvalid, s = o ? this.validationMessage : "", l = [
			s && `${e}-error`,
			this.helperText && `${e}-helper`,
			a && `${e}-external`
		].filter(Boolean).join(" "), u = this.labelPlacement === "hidden" || this.visuallyHiddenLabel, d = R(this.labelPlacement, this.narrow), f = d === "floating" && (this.focused || !!this.text), p = this.statusIcons ? o ? "⚠" : this.touched && this.text && this.validity.valid ? "✓" : "" : "";
		return n`<div
      class="root"
      data-placement=${d}
      ?data-floated=${f}
      style=${i(this.labelWidth ? `--war-textbox-label-width:${this.labelWidth}` : void 0)}
    >
      ${this.label ? n`<div class="label-row">
                <label
                  class=${u ? "hidden" : ""}
                  id=${`${e}-label`}
                  part="label"
                  for=${e}
                  >${this.label}${this.required ? n`<span aria-hidden="true"> *</span>` : this.showOptional ? n`<span class="optional">
                            ${this.localize.message("textBoxOptional")}</span
                          >` : t}</label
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
                      </button>` : t}
              </div>
              ${this.hintOpen ? n`<div class="hint-text" part="info-text" role="note">${this.infoHint}</div>` : t}` : t}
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
          ${this.prefixText ? n`<bdi class="affix" part="prefix-text">${this.prefixText}</bdi>` : t}
          <slot name="prefix"></slot>
          ${this.multiline ? this.renderArea(e, r, o, s, l) : this.renderInput(e, r, o, s, l)}
          ${this.loading ? n`<span class="spinner" part="spinner" role="status" aria-label=${this.localize.message("textBoxLoading")}></span>` : t}
          ${this.clearable && this.text && !this.readonly && !this.blocked ? this.action("clear", this.localize.message("textBoxClear"), "×", () => this.clearAction()) : t}
          ${this.revealable && this.type === "password" ? this.action("reveal", this.localize.message(this.revealed ? "textBoxHide" : "textBoxShow"), this.revealed ? "◉" : "○", () => {
			this.revealed = !this.revealed;
		}, this.revealed) : t}
          ${this.copyable ? this.action("copy", this.localize.message(this.copied ? "textBoxCopied" : "textBoxCopy"), "⧉", () => void this.copyAction()) : t}
          ${this.suffixText ? n`<bdi class="affix" part="suffix-text">${this.suffixText}</bdi>` : t}
          ${this.searchable ? this.action("search", this.localize.message("textBoxSearch"), "⌕", () => this.emit("search", { value: this.text })) : t}
          ${c(this.actions ?? [], !!this.text, this.focused).map((e) => this.action(e.name, e.label, e.glyph, () => this.emit("action", {
			name: e.name,
			value: this.text
		})))}
          ${p ? n`<span class="status" part="status-icon" aria-hidden="true">${p}</span>` : t}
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
              </ul>` : s ? n`<span aria-hidden="true">⚠ </span>${s}` : t}
      </div>
      ${this.messagesBySeverity.filter((e) => e.severity !== "error").map((e) => n`<div
              class="note"
              part=${`message message-${e.severity}`}
              data-severity=${e.severity}
              role="status"
            >
              ${e.message}
            </div>`)}
      ${this.pending ? n`<div class="note" part="pending" role="status">Checking…</div>` : t}
      ${this.hintRest ? n`<div class="note" part="inline-hint" aria-hidden="true">${this.text}<b>${this.hintRest}</b> ⇥</div>` : t}
      ${this.autofilled && this.announceAutofill ? n`<span class="hidden" role="status">${this.label} filled automatically</span>` : t}
      ${this.suggestions ? n`<datalist id=${`${e}-list`}>${this.suggestions.map((e) => n`<option value=${e}></option>`)}</datalist>` : t}
      ${this.counter ? this.renderCounter(e) : t}
      ${this.helperText ? n`<div id=${`${e}-helper`} class="helper" part="helper">
              ${this.helperText}
            </div>` : t}
      ${a ? n`<span id=${`${e}-external`} class="hidden">${a}</span>` : t}
    </div>`;
	}
};
o("text-box", $);
export { f as _, le as a, oe as c, D as d, T as f, m as g, d as h, ce as i, F as l, ee as m, J as n, K as o, E as p, ue as r, W as s, $ as t, k as u, h as v, l as y };
