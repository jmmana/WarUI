import { a as e, d as t, f as n, i as r, o as i, s as a } from "./warui-backdrop-i18n.mjs";
// packages/components/dist/components/backdrop/features/formatting.js
function o(e, n, r, i, o) {
	let c = e.messages?.[r], l = c === void 0 ? o(r, i) : a(c, i ?? {}, n, (t) => s(e, n, t));
	return e.pseudo && (l = l === r ? `[!${r}!]` : t(l)), l;
}
function s(t, n, r, i = !1) {
	return e(r, {
		locale: n,
		numberingSystem: t.numberingSystem,
		compact: t.numberFormat === "compact",
		percent: i
	});
}
function c(e, t, n) {
	let i = r(e.eta, {
		locale: t,
		calendar: e.calendar,
		timeZone: e.timeZone,
		relative: e.etaMode === "relative"
	});
	return i ? n("backdropEta", { when: i }) : "";
}
function l(e, t) {
	return e.amount === void 0 || !Number.isFinite(e.amount) ? "" : i(e.amount, {
		locale: t,
		currency: e.currency,
		unit: e.unit,
		unitSystem: e.unitSystem,
		numberingSystem: e.numberingSystem
	});
}
function u(e, t, r) {
	return e.maxLabel ? n(r, e.maxLabel, t) : r;
}
export { c as formatEta, o as formatMessage, s as formatNumber, l as formatQuantity, u as shorten };
