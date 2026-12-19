import { c as e, f as t, i as n, l as r, t as i, u as a } from "./warui-backdrop-plurals.mjs";
// packages/components/dist/components/backdrop/features/formatting.js
function o(e, t, r, a, o) {
	let c = e.messages?.[r], l = c === void 0 ? o(r, a) : n(c, a ?? {}, t, (n) => s(e, t, n));
	return e.pseudo && (l = l === r ? `[!${r}!]` : i(l)), l;
}
function s(e, t, n, i = !1) {
	return r(n, {
		locale: t,
		numberingSystem: e.numberingSystem,
		compact: e.numberFormat === "compact",
		percent: i
	});
}
function c(t, n, r) {
	let i = e(t.eta, {
		locale: n,
		calendar: t.calendar,
		timeZone: t.timeZone,
		relative: t.etaMode === "relative"
	});
	return i ? r("backdropEta", { when: i }) : "";
}
function l(e, t) {
	return e.amount === void 0 || !Number.isFinite(e.amount) ? "" : a(e.amount, {
		locale: t,
		currency: e.currency,
		unit: e.unit,
		unitSystem: e.unitSystem,
		numberingSystem: e.numberingSystem
	});
}
function u(e, n, r) {
	return e.maxLabel ? t(r, e.maxLabel, n) : r;
}
export { c as formatEta, o as formatMessage, s as formatNumber, l as formatQuantity, u as shorten };
