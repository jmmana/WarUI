import { n as e } from "./warui-resizable-box-model.mjs";
// packages/components/dist/components/resizable-box/features/drag.js
var t = /* @__PURE__ */ new WeakMap(), n = (e) => e.preventDefault();
function r(e) {
	let n = t.get(e);
	return n || (n = {
		pendingMove: void 0,
		moveFrame: 0,
		escape: (t) => d(e, t)
	}, t.set(e, n)), n;
}
function i(e, t, n) {
	return {
		dw: e.includes("e") ? t : e.includes("w") ? -t : 0,
		dh: e.includes("s") ? n : e.includes("n") ? -n : 0
	};
}
function a(e, t, i, a) {
	if (!(e.disabled || t.button > 0) && e.send("resize-start", {
		handle: i,
		...e.getSize()
	}, !0)) {
		try {
			a.setPointerCapture(t.pointerId);
		} catch {}
		e.drag = {
			handle: i,
			startX: t.clientX,
			startY: t.clientY,
			from: e.getSize(),
			shift: { ...e.shift },
			pointerId: t.pointerId,
			source: t.pointerType === "touch" ? "touch" : "pointer"
		}, e.resizing = !0, e.ownerDocument.addEventListener("selectstart", n), e.ownerDocument.addEventListener("keydown", r(e).escape, !0), e.requestUpdate(), t.preventDefault();
	}
}
function o(e, t) {
	if (!e.drag || t.pointerId !== e.drag.pointerId) return;
	let n = r(e);
	n.pendingMove = t;
	let i = e.ownerDocument.defaultView;
	i?.requestAnimationFrame ? n.moveFrame ||= i.requestAnimationFrame(() => {
		n.moveFrame = 0, s(e);
	}) : s(e);
}
function s(e) {
	let t = r(e), n = t.pendingMove;
	t.pendingMove = void 0, t.moveFrame &&= (e.ownerDocument.defaultView?.cancelAnimationFrame(t.moveFrame), 0), n && c(e, n);
}
function c(t, n) {
	let r = t.drag;
	if (!r || n.pointerId !== r.pointerId) return;
	let a = t.direction === "rtl", o = n.clientX - r.startX, s = n.clientY - r.startY, { dw: c, dh: l } = i(r.handle, o, s), u = c && !l ? "width" : l && !c ? "height" : Math.abs(c) >= Math.abs(l) ? "width" : "height", d = {
		...t.getBounds(),
		stepSize: t.step > 1 ? t.step : 0
	}, f = e(r.from.width + c, r.from.height + l, d, u), p = r.handle.includes(a ? "e" : "w") ? r.from.width - f.width : 0, m = r.handle.includes("n") ? r.from.height - f.height : 0;
	t.shift = {
		x: r.shift.x + p * (a ? -1 : 1),
		y: r.shift.y + m
	}, t.commit(f, r.source, {
		x: o,
		y: s
	}, !1, r.handle);
}
function l(e, t) {
	e.drag && t.pointerId === e.drag.pointerId && (s(e), u(e, !0));
}
function u(e, t) {
	let i = r(e);
	i.pendingMove = void 0;
	let a = e.drag;
	e.drag = null, e.ownerDocument.removeEventListener("selectstart", n), e.ownerDocument.removeEventListener("keydown", i.escape, !0), a && (e.resizing = !1, t && (e.persist(), e.send("resize-end", {
		...e.getSize(),
		source: a.source,
		handle: a.handle
	})), e.requestUpdate());
}
function d(e, t) {
	if (t.key !== "Escape" || !e.drag) return;
	let n = e.drag;
	e.chosen = { ...n.from }, e.shift = { ...n.shift }, e.sync(), e.send("resize-cancel", {
		...n.from,
		handle: n.handle
	}), u(e, !1), e.send("resize-end", {
		...n.from,
		source: n.source,
		handle: n.handle,
		cancelled: !0
	});
}
function f(e, t, n) {
	if (e.disabled) return;
	let r = (t.shiftKey ? e.largeStep : e.step) || 1, i = {
		ArrowRight: [1, 0],
		ArrowLeft: [-1, 0],
		ArrowDown: [0, 1],
		ArrowUp: [0, -1]
	}, a = n.includes("e") || n.includes("w");
	if (t.key === "Home" || t.key === "End") {
		let n = e.getBounds(), r = e.getSize();
		t.preventDefault();
		let i = t.key === "Home" ? a ? n.minWidth : n.minHeight : a ? n.maxWidth : n.maxHeight;
		Number.isFinite(i) && p(e, a ? i : r.width, a ? r.height : i, a ? "width" : "height");
		return;
	}
	let o = i[t.key];
	if (!o) return;
	t.preventDefault();
	let s = e.getSize(), [c, l] = o, u = n.includes("n") || n.includes("s"), d = s.width, f = s.height;
	a && c && (d += (n.includes("w") ? -c : c) * r), u && l && (f += (n.includes("n") ? -l : l) * r), (d !== s.width || f !== s.height) && p(e, d, f, d === s.width ? "height" : "width");
}
function p(t, n, r, i) {
	let a = t.getSize(), o = e(n, r, t.getBounds(), i);
	t.commit(o, "keyboard", {
		x: o.width - a.width,
		y: o.height - a.height
	}, !0), clearTimeout(t.announceTimer), t.announceTimer = setTimeout(() => {
		let e = t.getSize();
		t.speak(t.text("resiAnnounce", {
			width: t.format(Math.round(e.width)),
			height: t.format(Math.round(e.height))
		}));
	}, 150);
}
export { l as handleDragEnd, o as handleDragMove, a as handleDragStart, u as handleDragStop, f as handleKey };
