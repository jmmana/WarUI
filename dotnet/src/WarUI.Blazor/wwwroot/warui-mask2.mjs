import { a as e, t } from "./warui-text-box-logic.mjs";
import { a as n, c as r, f as i, i as a, l as o, o as s, r as c, s as l, u } from "./warui-text-box-extras.mjs";
// packages/components/dist/components/text-box/features/mask.js
var d = (e) => e.text;
function f(e, n) {
	let r = e.masks ? o(n, e.masks) : e.mask;
	return t(n, r, { tokens: e.maskTokens });
}
function p(t) {
	return e(t.mask, 0, "_", t.maskTokens);
}
function m(e, r, s, l, u) {
	let d = l.slice(0, r.selectionStart ?? l.length);
	e.maskType === "number" && (s = a(s, u)), e.maskType === "iban" && (s = n(s));
	let f = e.maskType === "date" ? c(u).mask : e.masks ? o(s, e.masks) : e.mask;
	if (!f) return {
		next: s,
		caret: e.maskType === "iban" ? n(d).length : void 0
	};
	let p = Array.from(t(d, f, { tokens: e.maskTokens }).raw).length, m = t(i(s), f, {
		caretRaw: p,
		tokens: e.maskTokens
	});
	return {
		next: m.display,
		caret: m.caret,
		rejected: m.rejected,
		masked: !0
	};
}
function h(e, t) {
	let n = d(e);
	return e.maskType === "number" ? r(n, t) : e.maskType === "date" ? l(n, t) : e.maskType === "iban" ? n.replace(/\s/g, "") : e.mask ? f(e, n).raw : n;
}
function g(e, t) {
	let n = d(e);
	return n ? e.maskType === "iban" ? u(n) : e.maskType === "date" ? !!l(n, t) : !e.mask && !e.masks || f(e, n).complete : !0;
}
function _(e, t) {
	let n = d(e);
	return e.parseOnFocus?.(n) ?? (e.maskType === "number" && n ? r(n, t).replace(".", s("0.5", t).charAt(1)) : void 0);
}
function v(e, t) {
	if (e.formatOnBlur) return e.formatOnBlur(d(e));
	if (e.maskType === "number") return s(r(d(e), t), t);
}
export { v as blurText, g as complete, _ as focusText, p as hint, h as raw, m as shape };
