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
function c(n, c, l, u) {
	let d = n;
	if (c.button !== 0) return;
	d.modality = "pointer";
	let f = d.dragOptions;
	if (u === "move") {
		if (!i(c.pointerType || "mouse", f.pointerTypes)) return;
		let e = c.currentTarget;
		if (!r(c.target, e, {
			handle: f.handle,
			cancel: f.cancel
		})) return;
	}
	let p = u === "move" ? f.threshold ?? 0 : 0, m = !1, h = c.clientX, g = c.clientY, _ = c.currentTarget;
	if (p <= 0) {
		if (!d.begin(l, u, !1, h, g)) return;
		m = !0;
	}
	_.setPointerCapture?.(c.pointerId), d.renderRoot.querySelector(".grid");
	let v = (n) => {
		if (!m) {
			if (!a(n.clientX - h, n.clientY - g, p)) return;
			if (!d.begin(l, u, !1, h, g)) {
				y();
				return;
			}
			m = !0;
		}
		let r = d.drag;
		if (!r) return;
		let i = o(n.clientX - r.startX, n.clientY - r.startY, u === "move" ? f.axis ?? "none" : "none"), s = i.dx, c = i.dy, _ = d.view.geometry, v = t(_, r.origin), b = d.tileFor(r.id);
		if (r.mode === "move") {
			b?.style.setProperty("--_dx", `${s}px`), b?.style.setProperty("--_dy", `${c}px`);
			let t = e(_, v.left + s + _.columnWidths[0] / 2, v.top + c + _.rowHeight / 2);
			(t.x !== r.target.x || t.y !== r.target.y) && d.preview(t.x, t.y, r.origin.w, r.origin.h);
		} else {
			let t = e(_, v.left + v.width + s - 1, v.top + v.height + c - 1), n = t.x - r.origin.x + 1, i = t.y - r.origin.y + 1;
			(n !== r.target.w || i !== r.target.h) && d.preview(r.origin.x, r.origin.y, n, i);
		}
	}, y = () => {
		_.removeEventListener("pointermove", v), _.removeEventListener("pointerup", b), _.removeEventListener("pointercancel", x), _.removeEventListener("keydown", S);
	}, b = (e) => {
		if (y(), _.releasePointerCapture?.(e.pointerId), !m) return;
		let t = d.drag?.target, n = !f.canDrop || !t || u !== "move" || s(f.canDrop, {
			id: l.id,
			x: t.x,
			y: t.y
		}).valid;
		d.finish(n);
	}, x = (e) => {
		y(), _.releasePointerCapture?.(e.pointerId), m && d.finish(!1);
	}, S = (e) => {
		e.key === "Escape" && m && (y(), d.finish(!1));
	};
	_.addEventListener("keydown", S), _.addEventListener("pointermove", v), _.addEventListener("pointerup", b), _.addEventListener("pointercancel", x);
}
export { c as pointerDown };
