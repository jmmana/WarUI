// packages/components/dist/components/autocomplete/autocomplete-features.js
var e = {};
function t(t, n) {
	e[t] = n;
}
function n(t) {
	return e[t] !== void 0;
}
function r(t) {
	let n = e[t];
	if (!n) throw Error(`WarAutocomplete: the "${t}" feature is not loaded. Import '@warlockcode/warui/autocomplete' or './autocomplete-feature-${t}.js'.`);
	return n;
}
export { n, t as r, r as t };
