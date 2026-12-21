// packages/components/dist/components/grid-system/features/interaction.js
function e(e, t) {
	return e.cells().find((e) => e.contains(t));
}
function t(e, t) {
	let n = e.read(t, "tooltip");
	e.tip = n ? t : null, e.tipText = n ?? "", e.requestUpdate();
}
function n(n, r) {
	if (!n.tooltips) return;
	let i = e(n, r.target);
	i && t(n, i);
}
function r(e) {
	e.tip = null, e.tipText = "", e.requestUpdate();
}
function i(e) {
	return `${e.altKey ? "Alt+" : ""}${e.shiftKey ? "Shift+" : ""}${e.key}`;
}
function a(e, t, n, r) {
	let i = t.getBoundingClientRect(), a = e.direction === "rtl", [o, s] = {
		ArrowRight: [a ? -1 : 1, 0],
		ArrowLeft: [a ? 1 : -1, 0],
		ArrowDown: [0, 1],
		ArrowUp: [0, -1]
	}[r] ?? [0, 0], c, l = 1e400;
	for (let e of n) {
		if (e === t) continue;
		let n = e.getBoundingClientRect(), r = n.left + n.width / 2 - (i.left + i.width / 2), a = n.top + n.height / 2 - (i.top + i.height / 2), u = r * o + a * s;
		if (u <= 0) continue;
		let d = u + Math.abs(o ? a : r) * 2;
		d < l && (l = d, c = e);
	}
	return c;
}
function o(e, t, n) {
	let r = e.keyOf(t), i = e.getLayout().cells.find((e) => e.key === r), a = e.direction === "rtl";
	n === "ArrowRight" ? e.resizeCell(r, i.span + (a ? -1 : 1)) : n === "ArrowLeft" ? e.resizeCell(r, i.span + (a ? 1 : -1)) : n === "ArrowDown" ? e.resizeCell(r, i.span, i.rowSpan + 1) : n === "ArrowUp" && e.resizeCell(r, i.span, i.rowSpan - 1);
}
function s(e, t) {
	let n = e.cells().filter((e) => !e.hidden), r = n.findIndex((e) => e.contains(t.target));
	if (r < 0) return;
	let s = n[r], c = i(t);
	if (!e.keys[c]) return;
	t.preventDefault();
	let l = c.replace(/^(Alt\+|Shift\+)/, "");
	if (c.startsWith("Alt+") && e.reorderable) {
		let t = l === "ArrowRight" || l === "ArrowDown" ? 1 : -1, i = e.cells(), a = n[r + t];
		a && e.move(i.indexOf(s), i.indexOf(a)) && e.updateComplete.then(() => s.focus());
	} else {
		if (c.startsWith("Shift+") && e.resizableCells) return o(e, s, l);
		c === "Home" ? n[0]?.focus() : c === "End" ? n[n.length - 1]?.focus() : a(e, s, n, l)?.focus();
	}
}
function c(t, n) {
	let r = e(t, n.target);
	if (!r) return;
	let i = r.getBoundingClientRect();
	return (t.direction === "rtl" ? n.clientX - i.left : i.right - n.clientX) <= 12 ? r : void 0;
}
function l(e, t) {
	e.resizableCells && !t.buttons && (e.style.cursor = c(e, t) ? "ew-resize" : "");
}
function u(e, t, n) {
	let r = e.keyOf(n), i = e.direction === "rtl", a = n.getBoundingClientRect(), o = a.width / Math.max(1, e.getLayout().cells.find((e) => e.key === r).span);
	n.setAttribute("data-resizing", "");
	let s = (t) => {
		let n = i ? a.right - t.clientX : t.clientX - a.left;
		e.resizeCell(r, Math.max(1, Math.round(n / o)));
	}, c = () => {
		n.removeAttribute("data-resizing"), e.ownerDocument.removeEventListener("pointermove", s), e.ownerDocument.removeEventListener("pointerup", c);
	};
	e.ownerDocument.addEventListener("pointermove", s), e.ownerDocument.addEventListener("pointerup", c), t.preventDefault();
}
function d(e, t, n, r) {
	let i = {
		x: t.clientX,
		y: t.clientY
	}, a = !1, o = (e) => {
		Math.hypot(e.clientX - i.x, e.clientY - i.y) > 5 && (a = !0, n.setAttribute("data-dragging", ""));
	}, s = (t) => {
		if (e.ownerDocument.removeEventListener("pointermove", o), e.ownerDocument.removeEventListener("pointerup", s), n.removeAttribute("data-dragging"), !a) return;
		let i = r.find((e) => {
			let r = e.getBoundingClientRect();
			return e !== n && t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom;
		}), c = e.cells();
		i && e.move(c.indexOf(n), c.indexOf(i));
	};
	e.ownerDocument.addEventListener("pointermove", o), e.ownerDocument.addEventListener("pointerup", s);
}
function f(e, t) {
	if (t.button !== 0) return;
	if (e.resizableCells) {
		let n = c(e, t);
		if (n) return u(e, t, n);
	}
	if (!e.reorderable) return;
	let n = e.cells().filter((e) => !e.hidden), r = n.find((e) => e.contains(t.target));
	r && d(e, t, r, n);
}
function p(e, t) {
	switch (t.type) {
		case "keydown": return s(e, t);
		case "pointerdown": return f(e, t);
		case "pointermove": return l(e, t);
		case "focusin":
		case "mouseover": return n(e, t);
		case "focusout":
		case "mouseout": return r(e);
	}
}
export { p as handleEvent };
