// packages/components/dist/components/scroll-area/features/gesture.js
var e = (e, t) => {
	try {
		e.setPointerCapture?.(t);
	} catch {}
};
function t(e, t) {
	let n = e;
	if (t.button > 0 || n.locked) return;
	let r = t.pointerType === "touch", i = n.dragToScroll && !r || r && n.momentum !== "native", a = n.pullToRefresh && !n.refreshing && n.getScrollState().atTop;
	(i || a) && (n.gesture = {
		id: t.pointerId,
		x: t.clientX,
		y: t.clientY,
		lastX: t.clientX,
		lastY: t.clientY,
		vx: 0,
		vy: 0,
		moved: !1,
		pull: a
	});
}
function n(t, n) {
	let r = t;
	r.autoScrollOnDrag && n.buttons && i(r, n);
	let a = r.gesture;
	if (!a || n.pointerId !== a.id) return;
	let o = n.clientY - a.y;
	if (!a.moved && Math.hypot(n.clientX - a.x, o) < r.dragThreshold) return;
	if (a.moved || e(n.currentTarget, n.pointerId), a.moved = !0, a.pull && o > 0) {
		n.preventDefault(), r.shift(Math.min(o, r.pullThreshold * 1.5)), r.pull = o >= r.pullThreshold ? r.text.release : r.text.pull;
		return;
	}
	a.vx = a.lastX - n.clientX, a.vy = a.lastY - n.clientY, a.lastX = n.clientX, a.lastY = n.clientY;
	let s = r.direction === "rtl" ? -1 : 1;
	r.scrollBy({
		left: a.vx * s,
		top: a.vy,
		behavior: "instant"
	});
}
function r(e, t) {
	let n = e, r = n.gesture;
	if (!r || t.pointerId !== r.id || (n.gesture = void 0, !r.moved)) return;
	if (r.pull && t.clientY - r.y > 0) {
		t.clientY - r.y >= n.pullThreshold ? (n.refreshing = !0, n.pull = n.text.refreshing, n.shift(n.pullThreshold / 2), n.emit("refresh", null)) : n.completeRefresh();
		return;
	}
	if (n.momentum === "none" || n.reducedMotion) return;
	let i = n.ownerDocument.defaultView, a = n.direction === "rtl" ? -1 : 1, { vx: o, vy: s } = r, c = () => {
		o *= n.friction, s *= n.friction, Math.abs(o) < .5 && Math.abs(s) < .5 || (n.scrollBy({
			left: o * a,
			top: s,
			behavior: "instant"
		}), n.inertia = i.requestAnimationFrame(c));
	};
	n.inertia = i.requestAnimationFrame(c);
}
function i(e, t) {
	let n = e.viewport.getBoundingClientRect(), r = e.autoScrollZone, i = e.autoScrollSpeed, a = (e, t, n) => e < t + r ? -i : e > n - r ? i : 0, o = e.orientation === "vertical" ? 0 : a(t.clientX, n.left, n.right) * (e.direction === "rtl" ? -1 : 1), s = e.orientation === "horizontal" ? 0 : a(t.clientY, n.top, n.bottom);
	o || s ? e.startAutoScroll(o, s) : e.stopAutoScroll();
}
function a(e, t) {
	let n = e;
	n.autoScrollOnDrag && i(n, t);
}
export { a as dragOver, t as pointerDown, n as pointerMove, r as pointerUp };
