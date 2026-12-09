import { t as e } from "./warui-messages.generated.mjs";
// packages/core/dist/i18n/formatters.js
function t(e) {
	let t = /* @__PURE__ */ new Map();
	return (n, r) => {
		let i = Object.entries(r).sort(([e], [t]) => e.localeCompare(t)), a = JSON.stringify([n, i]), o = t.get(a);
		if (o !== void 0) return o;
		let s = e(n, r);
		if (t.size >= 64) {
			let e = t.keys().next().value;
			e !== void 0 && t.delete(e);
		}
		return t.set(a, s), s;
	};
}
var n = t((e, t) => new Intl.NumberFormat(e, t)), r = t((e, t) => new Intl.DateTimeFormat(e, t)), i = t((e, t) => new Intl.RelativeTimeFormat(e, t)), a = t((e, t) => new Intl.PluralRules(e, t));
function o(e, t, r = {}) {
	return n(t, r).format(e);
}
function s(e, t, n, r = {}) {
	return o(e, n, {
		...r,
		style: "currency",
		currency: t
	});
}
function c(e, t, n, r = {}) {
	let i = Number.isFinite(e) && e > 0 ? Math.trunc(e) : 0, a = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.trunc(t) : void 0, s = r.compact ? "compact" : "standard";
	return a !== void 0 && i > a ? `${o(a, n, { notation: s })}+` : o(i, n, { notation: s });
}
function l(e, t, n = { dateStyle: "medium" }) {
	return r(t, n).format(e);
}
function u(e, t, n, r = {}) {
	return i(n, r).format(e, t);
}
// packages/core/dist/i18n/locale.js
function d(e, t, n = []) {
	for (let r of [
		e,
		t,
		...n
	]) {
		let e = r?.trim();
		if (e) try {
			let [t] = Intl.getCanonicalLocales(e);
			if (t) return t;
		} catch (e) {
			if (!(e instanceof RangeError)) throw e;
		}
	}
	return "en";
}
var f = /* @__PURE__ */ new Set([
	"Arab",
	"Hebr",
	"Thaa",
	"Nkoo",
	"Adlm",
	"Rohg",
	"Syrc",
	"Samr",
	"Mand"
]), p = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u;
function m(e) {
	for (let t of e) {
		if (p.test(t) && /\p{L}/u.test(t)) return "rtl";
		if (/\p{L}/u.test(t)) return "ltr";
	}
}
function h(e, t, n) {
	for (let e of [t, n]) {
		let t = e?.trim().toLowerCase();
		if (t === "ltr" || t === "rtl") return t;
		if (t === "auto") break;
	}
	let r = new Intl.Locale(d(e)).maximize().script;
	return r && f.has(r) ? "rtl" : "ltr";
}
// packages/core/dist/i18n/catalog.js
var g = {
	...e,
	close: "Close",
	copy: "Copy",
	copied: "Copied",
	copyFailed: "Copy failed",
	backToTop: "Back to top",
	moreActions: "More actions",
	clearSelection: "Clear selection",
	selectionCleared: "Selection cleared",
	selectionMin: "Select at least {n}",
	selectionMax: "You can select up to {n}",
	selectionRequired: "Select an option",
	readOnly: "Read only",
	actionFailed: "{label} failed",
	actionBusy: "{label} in progress",
	confirmQuestion: "Are you sure?",
	confirmYes: "Confirm",
	confirmNo: "Cancel",
	undoAction: "Undo",
	undoDone: "{label} done",
	opensNewTab: "opens in a new tab",
	backToBottom: "Back to bottom",
	readingProgress: "{percent}% read",
	copyDenied: "Permission to use the clipboard was denied",
	copyUnsupported: "Copying is not supported here",
	copyEmpty: "Nothing to copy",
	copyManual: "Select the text and copy it",
	loading: "Loading",
	remove: "Remove",
	more: "+{n} more",
	empty: "No results",
	externalLink: "external link",
	statusActive: "active",
	statusSuccess: "success",
	statusPending: "pending",
	statusWarning: "warning",
	statusFailed: "failed",
	statusError: "error",
	statusInfo: "info",
	statusInactive: "inactive",
	pinCode: "Verification code",
	pinDigit: "Digit {n} of {total}",
	pinCharacter: "Character {n} of {total}",
	pinReveal: "Show code",
	pinIncomplete: "Enter all {total} characters.",
	moved: "Moved",
	switchOn: "On",
	switchOff: "Off",
	switchMixed: "Mixed",
	switchReset: "Reset to {state}",
	switchRequired: "This switch must be on",
	switchInvalid: "This switch is invalid",
	switchConfirm: "Are you sure?",
	switchConfirmYes: "Confirm",
	switchConfirmNo: "Cancel",
	switchGroup: "Group: {label}",
	items: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# item",
			other: "# items"
		}
	},
	selected: {
		type: "plural",
		argument: "count",
		variants: {
			one: "# item selected",
			other: "# items selected"
		}
	},
	pagerLabel: "Pagination",
	pagerPrevious: "Previous page",
	pagerNext: "Next page",
	pagerPage: "Page {page} of {count}",
	pagerPageOnly: "Page {page}",
	pagerEmpty: "No pages",
	pagerRowsPerPage: "Rows per page",
	pagerAll: "All",
	countdownRemaining: "{time} remaining",
	countdownElapsed: "{time} elapsed",
	countdownFinished: "Countdown finished",
	passwordField: "Password",
	passwordShow: "Show password",
	passwordHide: "Hide password",
	passwordClear: "Clear password",
	passwordCapsLock: "Caps Lock is on"
};
function _(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function v(e, t, n, r) {
	if (typeof e == "string") return e.replace(/\{([\w-]+)\}|#/g, (e, i) => i ? String(_(t, i) ?? e) : r === void 0 ? e : o(r, n));
	let i = _(t, e.argument);
	if (e.type === "select") return v(_(e.variants, String(i)) ?? e.variants.other, t, n, r);
	let s = typeof i == "number" ? i : 0;
	return v(_(e.variants, `=${s}`) ?? _(e.variants, a(n, {}).select(s)) ?? e.variants.other, t, n, s);
}
function y(e, t, n = {}) {
	return v(e, n, d(t));
}
var b = /* @__PURE__ */ new Set([
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
]);
function x(e) {
	if (typeof e == "string") return e.split("{").length - 1 == e.split("}").length - 1 ? [] : ["Unbalanced braces"];
	if (typeof e != "object" || !e) return ["A message must be a string or a plural/select object"];
	let { type: t, argument: n, variants: r } = e;
	if (t !== "plural" && t !== "select") return ["Unknown message type"];
	let i = [];
	if (typeof n == "string" && n || i.push("Missing argument name"), typeof r != "object" || !r) return [...i, "Missing variants"];
	Object.hasOwn(r, "other") || i.push("Missing \"other\" variant");
	for (let [e, n] of Object.entries(r)) t === "plural" && !b.has(e) && !/^=\d+$/.test(e) && i.push(`Unknown plural category "${e}"`), i.push(...x(n));
	return i;
}
function S(e) {
	return new Intl.Locale(e).language;
}
var C = class {
	loaders;
	development;
	loaded = /* @__PURE__ */ new Map([["en", g]]);
	pending = /* @__PURE__ */ new Map();
	overrides = /* @__PURE__ */ new Map();
	constructor(e = { es: async () => (await import("./warui-es.mjs")).spanish }, t = !1) {
		this.loaders = e, this.development = t;
	}
	async load(e) {
		let t = S(d(e));
		if (this.loaded.has(t)) return;
		let n = _(this.loaders, t);
		if (!n) return;
		let r = this.pending.get(t);
		r || (r = Promise.resolve().then(n), this.pending.set(t, r));
		try {
			this.loaded.set(t, await r);
		} finally {
			this.pending.get(t) === r && this.pending.delete(t);
		}
	}
	register(e, t) {
		let n = S(d(e)), r = { ...this.overrides.get(n) }, i = {};
		for (let [e, n] of Object.entries(t)) {
			let t = x(n);
			t.length ? i[e] = t : r[e] = n;
		}
		return this.overrides.set(n, r), i;
	}
	has(e, t) {
		let n = S(d(t)), r = this.overrides.get(n), i = this.loaded.get(n);
		return r !== void 0 && _(r, e) !== void 0 || i !== void 0 && _(i, e) !== void 0;
	}
	format(e, t, n = {}) {
		let r = d(t), i = S(r), a = this.loaded.get(i), o = this.overrides.get(i), s = (o && _(o, e)) ?? (a && _(a, e));
		if (s !== void 0) return v(s, n, r);
		this.development && console.warn(`Missing WarUI message "${e}" for ${r}`);
		let c = _(g, e);
		return c === void 0 ? e : v(c, n, "en");
	}
};
export { h as a, s as c, u as d, m as i, l, y as n, d as o, x as r, c as s, C as t, o as u };
