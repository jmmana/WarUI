import { a as e, o as t, r as n } from "./warui-sheet-geometry.mjs";
// packages/components/dist/components/bottom-sheet/features/gestures.js
var r = (e) => e, i = "input,select,textarea,[contenteditable],[data-war-no-drag]";
function a(e, t) {
	return {
		enabled: !0,
		slop: t === "mouse" ? 3 : 8,
		...e.inputProfiles[t]
	};
}
function o(e, t, n) {
	let i = r(e).body;
	for (let e of t.path) {
		let t = e.scrollHeight - e.clientHeight;
		if (t > 0) {
			let r = getComputedStyle(e);
			if ((/auto|scroll/.test(r.overflowY) || e === i) && (n ? e.scrollTop > 0 : e.scrollTop < t - 1)) return !0;
		}
		if (e === i) break;
	}
	return !1;
}
function s(e) {
	let t = r(e);
	return Math.max(...t.resolved.filter((e) => !e.disabled).map((e) => e.height), t.lastHeight);
}
function c(e, t, n) {
	let i = n > 0;
	return o(e, t, i) ? !1 : i ? e.scrollHandoff : e.expandOnScroll && r(e).lastHeight < s(e);
}
function l(e, t, n, o, s, c) {
	let l = r(e);
	if (l.gesture || !e.swipeable || !l.target || e.takeover || !a(e, n).enabled) return !1;
	let u = c.filter((e) => e instanceof HTMLElement), d = u.some((e) => e.matches(".handle,header") || e.hasAttribute("data-war-drag"));
	if (!d && u.some((e) => e.matches(i))) return !1;
	let f = l.body;
	return !d && (!f || !u.includes(f)) || !d && !e.scrollHandoff && !e.expandOnScroll ? !1 : (l.gesture = {
		pointer: t,
		type: n,
		x: o,
		y: s,
		from: l.lastHeight,
		height: l.lastHeight,
		mode: "pending",
		origin: d ? "handle" : "body",
		path: u,
		samples: []
	}, !0);
}
function u(e, t, n, r, i) {
	if (n.mode === "pending") {
		if (Math.hypot(r, i) < a(e, n.type).slop) return !1;
		if (Math.abs(r) > Math.abs(i)) {
			let i = t.direction === "rtl" ? -r : r;
			if (e.swipeDirection === "down" || i < 0) return t.gesture = null, !1;
			n.mode = "horizontal";
		} else {
			if (e.swipeDirection === "inline-end" || n.origin === "body" && !c(e, n, i)) return t.gesture = null, !1;
			n.mode = "vertical";
		}
		let o = e.renderRoot.querySelector(".root");
		if (o?.setAttribute("data-dragging", ""), n.mode === "horizontal") o?.setAttribute("data-swipe-x", "");
		else {
			let r = s(e);
			t.surface?.style.setProperty("height", `${r}px`), t.surface?.style.setProperty("--war-sheet-offset", `${r - n.from}px`);
		}
		t.emit("drag-start", {
			height: n.from,
			velocity: 0,
			target: e.snapPoint
		});
	}
	return !0;
}
function d(e, t, i, a) {
	let o = r(e), c = o.gesture;
	if (!c) return !1;
	let l = t - c.x, d = i - c.y;
	if (!u(e, o, c, l, d)) return !1;
	if (c.mode === "horizontal") {
		let e = o.direction === "rtl" ? -1 : 1, t = Math.max(0, l * e);
		c.height = t, o.surface?.style.setProperty("--war-sheet-x", `${t * e}px`);
	} else {
		let t = o.resolved.filter((e) => !e.disabled), r = o.canDragDismiss ? 0 : t[0]?.height ?? 0, i = s(e), a = c.from - d;
		c.height = o.reducedMotion ? Math.min(i, Math.max(r, a)) : n(a, r, i, e.resistance, e.resistanceCap), o.surface?.style.setProperty("--war-sheet-offset", `${i - c.height}px`);
		let l = t[0]?.height ?? 0;
		l && e.renderRoot.querySelector(".scrim")?.style.setProperty("--war-sheet-scrim-progress", String(Math.min(1, c.height / l)));
	}
	return c.samples.push({
		time: a,
		height: c.height
	}), c.samples.length > 32 && c.samples.shift(), !0;
}
function f(e, t, n, r) {
	if (n.mode === "horizontal") {
		let i = t.surface?.offsetWidth || t.hostSize.width, a = n.height > i * e.dismissThreshold || r >= e.velocityThreshold;
		return t.emit("drag-end", {
			height: t.lastHeight,
			velocity: r,
			target: a ? null : e.snapPoint
		}), a && e.dismissible ? t.handleValue(!1, "drag", "user") : t.applyRest(!0), !0;
	}
	return !1;
}
function p(n, i, a) {
	let o = r(n), s = o.gesture;
	if (o.gesture = null, !s || s.mode === "pending") return;
	if (a) {
		o.applyRest(!0);
		return;
	}
	let c = t(s.samples, i, n.velocityWindow);
	if (f(n, o, s, c)) return;
	let l = e({
		detents: o.resolved,
		start: n.snapPoint,
		height: s.height,
		velocity: c,
		velocityThreshold: n.velocityThreshold,
		distanceThreshold: n.distanceThreshold,
		maxSkip: n.maxSkip,
		dismissThreshold: n.dismissThreshold,
		dismissible: o.canDragDismiss
	});
	if (o.emit("drag-end", {
		height: s.height,
		velocity: c,
		target: l
	}), n.renderRoot.querySelector(".root")?.removeAttribute("data-dragging"), o.surface?.offsetWidth, l === null) {
		o.handleValue(!1, "drag", "user");
		return;
	}
	let u = o.resolved.find((e) => e.id === l);
	o.applyRest(!0), u && u.id !== n.snapPoint && o.applyProposeSnap(u);
}
export { d as applyGestureMove, d as moveGesture, p as endGesture, p as handleGestureEnd, l as startGesture };
