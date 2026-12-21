// packages/components/dist/components/toggle-button/toggle-button-config.js
function e(e) {
	if (typeof e == "string" && e.trim()) try {
		return Intl.getCanonicalLocales(e.trim())[0];
	} catch {
		return;
	}
}
function t(e, t) {
	let n = e.closest("war-ui-config")?.getAttribute(t);
	if (n) return n;
	let r = globalThis.WarUIConfig?.[t];
	return typeof r == "string" && r ? r : void 0;
}
function n() {
	return globalThis.WarUITestMode === !0;
}
function r(t, n, r) {
	return e(t) ?? e(n) ?? e(r) ?? "en";
}
export { t as i, e as n, r, n as t };
