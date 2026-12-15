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
function u(e, t, i, o) {
	let l = r(e), u = l.gesture;
	if (!u) return !1;
	let d = t - u.x, f = i - u.y;
	if (u.mode === "pending") {
		if (Math.hypot(d, f) < a(e, u.type).slop) return !1;
		if (Math.abs(d) > Math.abs(f)) {
			let t = l.direction === "rtl" ? -d : d;
			if (e.swipeDirection === "down" || t < 0) return l.gesture = null, !1;
			u.mode = "horizontal";
		} else {
			if (e.swipeDirection === "inline-end" || u.origin === "body" && !c(e, u, f)) return l.gesture = null, !1;
			u.mode = "vertical";
		}
		let t = e.renderRoot.querySelector(".root");
		if (t?.setAttribute("data-dragging", ""), u.mode === "horizontal") t?.setAttribute("data-swipe-x", "");
		else {
			let t = s(e);
			l.surface?.style.setProperty("height", `${t}px`), l.surface?.style.setProperty("--war-sheet-offset", `${t - u.from}px`);
		}
		l.emit("drag-start", {
			height: u.from,
			velocity: 0,
			target: e.snapPoint
		});
	}
	if (u.mode === "horizontal") {
		let e = l.direction === "rtl" ? -1 : 1, t = Math.max(0, d * e);
		u.height = t, l.surface?.style.setProperty("--war-sheet-x", `${t * e}px`);
	} else {
		let t = l.resolved.filter((e) => !e.disabled), r = l.canDragDismiss ? 0 : t[0]?.height ?? 0, i = s(e), a = u.from - f;
		u.height = l.reducedMotion ? Math.min(i, Math.max(r, a)) : n(a, r, i, e.resistance, e.resistanceCap), l.surface?.style.setProperty("--war-sheet-offset", `${i - u.height}px`);
		let o = t[0]?.height ?? 0;
		o && e.renderRoot.querySelector(".scrim")?.style.setProperty("--war-sheet-scrim-progress", String(Math.min(1, u.height / o)));
	}
	return u.samples.push({
		time: o,
		height: u.height
	}), u.samples.length > 32 && u.samples.shift(), !0;
}
function d(n, i, a) {
	let o = r(n), s = o.gesture;
	if (o.gesture = null, !s || s.mode === "pending") return;
	if (a) {
		o.rest(!0);
		return;
	}
	let c = t(s.samples, i, n.velocityWindow);
	if (s.mode === "horizontal") {
		let e = o.surface?.offsetWidth || o.hostSize.width, t = s.height > e * n.dismissThreshold || c >= n.velocityThreshold;
		o.emit("drag-end", {
			height: o.lastHeight,
			velocity: c,
			target: t ? null : n.snapPoint
		}), t && n.dismissible ? o.request(!1, "drag", "user") : o.rest(!0);
		return;
	}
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
		o.request(!1, "drag", "user");
		return;
	}
	let u = o.resolved.find((e) => e.id === l);
	o.rest(!0), u && u.id !== n.snapPoint && o.proposeSnap(u);
}
export { d as endGesture, u as moveGesture, l as startGesture };
