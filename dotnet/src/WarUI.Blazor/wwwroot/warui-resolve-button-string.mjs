import { a as e, o as t, s as n, t as r } from "./warui-button-strings.mjs";
// packages/components/dist/functions/intl/format-interpolation.js
function i(e, t) {
	return e.replace(/\{(\w+)\}/g, (e, n) => n in t ? String(t[n]) : e);
}
// packages/components/dist/functions/intl/get-plural-form.js
function a(e, t, n) {
	return typeof e == "string" ? e : e[new Intl.PluralRules(n || void 0).select(t)] ?? e.other;
}
// packages/components/dist/functions/intl/get-scoped-provider.js
function o(t) {
	for (let n = t?.parentElement; n; n = n.parentElement) {
		let t = e.get(n);
		if (t) return t;
	}
}
// packages/components/dist/functions/intl/resolve-button-string.js
function s(e) {
	let s = e.params ?? {}, c = typeof s.count == "number" ? s.count : 1;
	if (t.debugKeys) return e.key;
	let l = e.labels?.[e.key];
	if (l !== void 0) return i(a(l, c, e.locale), s);
	let u = e.provider ?? o(e.host) ?? t.globalProvider, d = e.locale ?? u?.locale, f = u?.t(e.key, s, d);
	if (f === void 0) {
		if (e.noDefault) return;
		f = i(a(r[e.key], c, d), s);
	}
	return t.pseudo ? n(f, t.pseudo) : f;
}
export { s as t };
