// packages/components/dist/components/copy-button/features/adorn.js
function e(e) {
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function t(t, n) {
	let r = e(t);
	if (!r) return () => {};
	let i = !1, a = !1, o = () => n(i || a), s = [
		["pointerenter", () => {
			i = !0, o();
		}],
		["pointerleave", () => {
			i = !1, o();
		}],
		["focusin", () => {
			a = !0, o();
		}],
		["focusout", (e) => {
			let t = e.relatedTarget;
			a = t instanceof Node && r.contains(t), o();
		}]
	];
	for (let [e, t] of s) r.addEventListener(e, t);
	return () => {
		for (let [e, t] of s) r.removeEventListener(e, t);
	};
}
var n = 8;
function r(e, t) {
	let n = t.style.paddingInlineEnd, r = () => {
		let n = Math.ceil(e.getBoundingClientRect().width);
		t.style.paddingInlineEnd = `${n + 8}px`;
	};
	r();
	let i = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(r);
	return i?.observe(e), () => {
		i?.disconnect(), t.style.paddingInlineEnd = n;
	};
}
export { n as ADORNMENT_GAP, r as adaptFieldPadding, t as watchParentActivity };
