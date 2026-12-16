// packages/components/dist/functions/dom/parse-part-tokens.js
var e = (e) => (e ?? "").split(/\s+/u).filter(Boolean);
// packages/components/dist/functions/dom/apply-part-classes.js
function t(t, r, i) {
	for (let a of Object.keys(n)) {
		let o = t.querySelector(n[a]);
		o && (o.classList.remove(...e(i?.[a])), o.classList.add(...e(r?.[a])));
	}
}
// packages/components/dist/components/button/button-parts.js
var n = {
	root: "[part=\"base\"]",
	label: "[part=\"label\"]",
	startIcon: "[part=\"start\"]",
	endIcon: "[part=\"end\"]",
	spinner: "[part=\"spinner\"]"
};
// packages/components/dist/components/button/features/classes.js
function r(e) {
	let n;
	return { updated() {
		e.shadowRoot && (t(e.shadowRoot, e.classes, n), n = e.classes);
	} };
}
export { r as createController };
