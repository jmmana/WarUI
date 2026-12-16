// packages/components/dist/components/pie-chart/features/rotate.js
var e = /* @__PURE__ */ new WeakMap();
function t(e, t) {
	let n = e.renderRoot.querySelector("svg").getBoundingClientRect();
	return Math.atan2(t.clientX - n.x - n.width / 2, n.y + n.height / 2 - t.clientY) * 180 / Math.PI;
}
function n(e, t) {
	e.rotation = Math.round((t % 360 + 360) % 360), e.emit("rotate", { rotation: e.rotation });
}
function r(n, r) {
	n.rotatable && e.set(n, {
		start: t(n, r),
		from: n.rotation,
		moved: !1
	});
}
function i(r, i) {
	let a = e.get(r);
	if (!a || !(i.buttons & 1)) return;
	let o = t(r, i) - a.start;
	Math.abs(o) > 3 && (a.moved = !0), a.moved && n(r, a.from + o);
}
function a(t, n) {
	n.type === "click" && e.get(t)?.moved && n.stopPropagation(), n.type === "click" && e.set(t, null);
}
function o(e, t) {
	!e.rotatable || t.key !== "[" && t.key !== "]" || (t.preventDefault(), n(e, e.rotation + (t.key === "]" ? 15 : -15)));
}
function s(e, t) {
	t.style.touchAction = e.rotatable ? "none" : "";
}
export { s as apply, r as down, o as keys, i as move, n as rotate, a as up };
