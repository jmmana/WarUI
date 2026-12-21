import { i as e, r as t } from "./warui-grid-geometry-pixels.mjs";
// packages/core/dist/dashboard/drag-policy-start.js
var n = "button, input, select, textarea, a[href], [contenteditable=\"true\"], [data-no-drag]";
function r(e, t, r = {}) {
	let i = r.cancel ? `${n}, ${r.cancel}` : n, a = e.closest(i);
	return a && a !== t ? !1 : !r.handle || !!e.closest(r.handle);
}
function i(e, t = [
	"mouse",
	"touch",
	"pen"
]) {
	return t.includes(e);
}
function a(e, t, n = 4) {
	return Math.hypot(e, t) >= n;
}
// packages/core/dist/dashboard/drag-policy-geometry.js
function o(e, t, n, r = e, i = t) {
	let a = n === "x" || n === "y" ? n : null;
	return n === "auto" && (a = Math.abs(r) >= Math.abs(i) ? "x" : "y"), a === "x" ? {
		dx: e,
		dy: 0,
		axis: a
	} : a === "y" ? {
		dx: 0,
		dy: t,
		axis: a
	} : {
		dx: e,
		dy: t,
		axis: null
	};
}
function s(e, t) {
	let n = !e || e(t) !== !1;
	return {
		valid: n,
		placeholderClass: n ? "valid" : "invalid",
		revert: !n
	};
}
// packages/components/dist/components/dashboard-layout/features/pointer.js
function c(e, t, n) {
	if (t.button !== 0) return !1;
	if (e.modality = "pointer", n !== "move") return !0;
	let a = e.dragOptions;
	return i(t.pointerType || "mouse", a.pointerTypes) ? r(t.target, t.currentTarget, {
		handle: a.handle,
		cancel: a.cancel
	}) : !1;
}
function l(n, r, i, a) {
	let o = n.view.geometry, s = t(o, r.origin), c = n.tileFor(r.id);
	c?.style.setProperty("--_dx", `${i}px`), c?.style.setProperty("--_dy", `${a}px`);
	let l = e(o, s.left + i + o.columnWidths[0] / 2, s.top + a + o.rowHeight / 2);
	(l.x !== r.target.x || l.y !== r.target.y) && n.preview(l.x, l.y, r.origin.w, r.origin.h);
}
function u(n, r, i, a) {
	let o = n.view.geometry, s = t(o, r.origin), c = e(o, s.left + s.width + i - 1, s.top + s.height + a - 1), l = c.x - r.origin.x + 1, u = c.y - r.origin.y + 1;
	(l !== r.target.w || u !== r.target.h) && n.preview(r.origin.x, r.origin.y, l, u);
}
function d(e, t, n) {
	let r = e.drag;
	if (!r) return;
	let i = o(t.clientX - r.startX, t.clientY - r.startY, n === "move" ? e.dragOptions.axis ?? "none" : "none");
	r.mode === "move" ? l(e, r, i.dx, i.dy) : u(e, r, i.dx, i.dy);
}
function f(e, t, n) {
	let r = e.dragOptions.canDrop, i = e.drag?.target;
	return !r || !i || n !== "move" || s(r, {
		id: t.id,
		x: i.x,
		y: i.y
	}).valid;
}
function p(e, t) {
	return e.addEventListener("keydown", t.esc), e.addEventListener("pointermove", t.move), e.addEventListener("pointerup", t.up), e.addEventListener("pointercancel", t.cancel), () => {
		e.removeEventListener("pointermove", t.move), e.removeEventListener("pointerup", t.up), e.removeEventListener("pointercancel", t.cancel), e.removeEventListener("keydown", t.esc);
	};
}
function m(e, t, n, r) {
	let i = e;
	if (!c(i, t, r)) return;
	let o = i.dragOptions, s = r === "move" ? o.threshold ?? 0 : 0, l = !1, u = t.clientX, m = t.clientY, h = t.currentTarget;
	if (s <= 0) {
		if (!i.begin(n, r, !1, u, m)) return;
		l = !0;
	}
	h.setPointerCapture?.(t.pointerId);
	let g = () => void 0, _ = (e) => {
		if (!l) {
			if (!a(e.clientX - u, e.clientY - m, s)) return;
			if (!i.begin(n, r, !1, u, m)) {
				g();
				return;
			}
			l = !0;
		}
		d(i, e, r);
	}, v = (e, t) => {
		g(), h.releasePointerCapture?.(e.pointerId), l && i.finish(t && f(i, n, r));
	};
	g = p(h, {
		move: _,
		up: (e) => v(e, !0),
		cancel: (e) => v(e, !1),
		esc: (e) => {
			e.key === "Escape" && l && (g(), i.finish(!1));
		}
	});
}
export { m as handlePointerDown, m as pointerDown };
