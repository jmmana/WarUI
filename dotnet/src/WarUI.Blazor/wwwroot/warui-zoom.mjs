// packages/components/dist/components/carousel/features/zoom.js
var e = (e) => e;
function t(t, n, r, i) {
	let a = n.getBoundingClientRect();
	i && a.width && (n.style.setProperty("--war-zoom-x", `${(i.clientX - a.left) / a.width * 100}%`), n.style.setProperty("--war-zoom-y", `${(i.clientY - a.top) / a.height * 100}%`));
	let o = Math.min(4, Math.max(1, r));
	n.style.setProperty("--war-zoom", String(o)), n.toggleAttribute("data-war-zoomed", o > 1), e(t).send("zoom", {
		index: t.slides.indexOf(n),
		scale: o
	});
}
var n = (t) => {
	let [n, r] = [...e(t).zoom.values()];
	return n && r ? Math.hypot(n.x - r.x, n.y - r.y) : 0;
};
function r(t, r) {
	let i = e(t);
	i.zoom.set(r.pointerId, {
		x: r.clientX,
		y: r.clientY
	}), i.zoom.size === 2 && (i.pinchStart = n(t));
}
function i(r, i) {
	let a = e(r);
	a.zoom.set(i.pointerId, {
		x: i.clientX,
		y: i.clientY
	});
	let o = a.slides[a.activeIndex - (a.virtualize ? a.virtualFrom : 0)];
	if (!o || !a.pinchStart) return;
	let s = (Number(o.style.getPropertyValue("--war-zoom")) || 1) * (n(r) / a.pinchStart);
	a.pinchStart = n(r), t(r, o, s);
}
export { i as pinch, t as setZoom, r as trackPinch };
