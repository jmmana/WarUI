// packages/components/dist/base/dev-warn.js
var e = !1;
function t(t) {
	e = t;
}
var n = {
	silentWarnings: !1,
	instantTransitions: !1
};
function r() {
	return e;
}
function i(t, r, i = e) {
	i && !n.silentWarnings && console.warn(`[${t}] ${r}`);
}
export { t as i, i as n, r, n as t };
