// packages/core/dist/i18n/formatters.js
function e(e) {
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
var t = e((e, t) => new Intl.NumberFormat(e, t)), n = e((e, t) => new Intl.DateTimeFormat(e, t)), r = e((e, t) => new Intl.RelativeTimeFormat(e, t)), i = e((e, t) => new Intl.PluralRules(e, t));
function a(e, n, r = {}) {
	return t(n, r).format(e);
}
function o(e, t, n, r = {}) {
	return a(e, n, {
		...r,
		style: "currency",
		currency: t
	});
}
function s(e, t, n, r = {}) {
	let i = Number.isFinite(e) && e > 0 ? Math.trunc(e) : 0, o = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.trunc(t) : void 0, s = r.compact ? "compact" : "standard";
	return o !== void 0 && i > o ? `${a(o, n, { notation: s })}+` : a(i, n, { notation: s });
}
function c(e, t, r = { dateStyle: "medium" }) {
	return n(t, r).format(e);
}
function l(e, t, n, i = {}) {
	return r(n, i).format(e, t);
}
// packages/core/dist/i18n/locale.js
function u(e, t, n = []) {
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
var d = /* @__PURE__ */ new Set([
	"Arab",
	"Hebr",
	"Thaa",
	"Nkoo",
	"Adlm",
	"Rohg",
	"Syrc",
	"Samr",
	"Mand"
]), f = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u;
function p(e) {
	for (let t of e) {
		if (f.test(t) && /\p{L}/u.test(t)) return "rtl";
		if (/\p{L}/u.test(t)) return "ltr";
	}
}
function m(e, t, n) {
	for (let e of [t, n]) {
		let t = e?.trim().toLowerCase();
		if (t === "ltr" || t === "rtl") return t;
		if (t === "auto") break;
	}
	let r = new Intl.Locale(u(e)).maximize().script;
	return r && d.has(r) ? "rtl" : "ltr";
}
// packages/core/dist/i18n/registry.js
var h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map();
function _(e) {
	let t = g.get(e);
	return t === void 0 && (t = new Intl.Locale(u(e)).language, g.set(e, t)), t;
}
function v(e, t, n) {
	let r = _(t), i = h.get(r);
	i || h.set(r, i = /* @__PURE__ */ new Map());
	for (let [e, t] of Object.entries(n)) i.set(e, t);
}
function y(e, t) {
	return h.get(_(t))?.get(e);
}
export { m as a, o as c, l as d, i as f, p as i, c as l, v as n, u as o, y as r, s, _ as t, a as u };
