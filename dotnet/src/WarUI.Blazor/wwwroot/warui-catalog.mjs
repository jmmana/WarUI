import { i as e, o as t } from "./warui-formatters.mjs";
import { Cn as n, On as r, wn as i, xn as a } from "./warui-window.mjs";
// ../gemini-lote3/packages/core/dist/i18n/catalog.js
function o(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function s(n, r, i, a) {
	if (typeof n == "string") return n.replace(/\{([\w-]+)\}|#/g, (t, n) => n ? String(o(r, n) ?? t) : a === void 0 ? t : e(a, i));
	let c = o(r, n.argument);
	if (n.type === "select") return s(o(n.variants, String(c)) ?? n.variants.other, r, i, a);
	let l = typeof c == "number" ? c : 0;
	return s(o(n.variants, `=${l}`) ?? o(n.variants, t(i, {}).select(l)) ?? n.variants.other, r, i, l);
}
function c(e, t, n = {}) {
	return s(e, n, r(t));
}
var l = /* @__PURE__ */ new Set([
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
]);
function u(e) {
	if (typeof e == "string") return e.split("{").length - 1 == e.split("}").length - 1 ? [] : ["Unbalanced braces"];
	if (typeof e != "object" || !e) return ["A message must be a string or a plural/select object"];
	let { type: t, argument: n, variants: r } = e;
	if (t !== "plural" && t !== "select") return ["Unknown message type"];
	let i = [];
	if (typeof n == "string" && n || i.push("Missing argument name"), typeof r != "object" || !r) return [...i, "Missing variants"];
	Object.hasOwn(r, "other") || i.push("Missing \"other\" variant");
	for (let [e, n] of Object.entries(r)) t === "plural" && !l.has(e) && !/^=\d+$/.test(e) && i.push(`Unknown plural category "${e}"`), i.push(...u(n));
	return i;
}
var d = i, f = class {
	loaders;
	development;
	loaded = /* @__PURE__ */ new Map();
	pending = /* @__PURE__ */ new Map();
	overrides = /* @__PURE__ */ new Map();
	constructor(e = {}, t = !1) {
		this.loaders = e, this.development = t;
	}
	async load(e) {
		let t = a(e);
		if (this.loaded.has(t)) return;
		let n = o(this.loaders, t);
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
		let n = a(e), r = { ...this.overrides.get(n) }, i = {};
		for (let [e, n] of Object.entries(t)) {
			let t = u(n);
			t.length ? i[e] = t : r[e] = n;
		}
		return this.overrides.set(n, r), i;
	}
	has(e, t) {
		return this.find(e, a(t)) !== void 0;
	}
	format(e, t, n = {}) {
		let i = r(t), o = this.find(e, a(i));
		if (o !== void 0) return s(o, n, i);
		this.development && console.warn(`Missing WarUI message "${e}" for ${i}`);
		let c = this.find(e, "en");
		return c === void 0 ? e : s(c, n, "en");
	}
	find(e, t) {
		let r = this.overrides.get(t), i = this.loaded.get(t);
		return (r && o(r, e)) ?? (i && o(i, e)) ?? n(e, t) ?? (t === "en" ? o(d, e) : void 0);
	}
};
export { c as n, u as r, f as t };
