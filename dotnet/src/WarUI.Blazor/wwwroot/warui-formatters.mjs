// ../gemini-lote3/packages/core/dist/i18n/formatters.js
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
export { l as a, a as i, o as n, i as o, c as r, s as t };
