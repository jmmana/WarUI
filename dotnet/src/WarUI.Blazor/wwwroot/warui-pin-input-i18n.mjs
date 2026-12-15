import { n as e, r as t } from "./warui-catalog.mjs";
// packages/components/dist/components/pin-input/pin-input-i18n.js
var n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
function i(e, i) {
	let a = [], o = { ...n.get(e) };
	for (let [e, n] of Object.entries(i)) t(n).length ? a.push(e) : o[e] = n;
	n.set(e, o);
	for (let e of r) e();
	return a;
}
function a(e) {
	return r.add(e), () => r.delete(e);
}
function o(t, r, i = {}, a) {
	let o = a?.[t] ?? n.get(r)?.[t] ?? n.get(r.split("-")[0] ?? "")?.[t];
	return o === void 0 ? void 0 : e(o, r, i);
}
var s = {
	a: "á",
	e: "é",
	i: "í",
	o: "ó",
	u: "ú"
};
function c(e) {
	return `[${e.replace(/[aeiou]/g, (e) => s[e] ?? e)}${"~".repeat(Math.ceil(e.length * .3))}]`;
}
function l(e, t, n) {
	if (!n || !/^\d$/.test(e)) return e;
	try {
		return new Intl.NumberFormat(t, { numberingSystem: n }).format(Number(e));
	} catch {
		return e;
	}
}
function u(e, t, n = {}) {
	try {
		return new Intl.NumberFormat(t, n).format(e);
	} catch {
		return String(e);
	}
}
function d(e, t, n = {}) {
	let { calendar: r, timeZone: i } = n;
	try {
		return new Intl.DateTimeFormat(t, {
			timeStyle: "short",
			...r ? {
				calendar: r,
				dateStyle: "short"
			} : {},
			...i ? { timeZone: i } : {}
		}).format(e);
	} catch {
		return e.toISOString().slice(11, 16);
	}
}
function f(e, t) {
	let n = new Intl.Collator(t);
	return [...e].sort((e, t) => n.compare(e, t));
}
export { o as a, f as c, a as i, d as n, c as o, l as r, i as s, u as t };
