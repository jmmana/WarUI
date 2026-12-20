import { i as e, o as t, r as n } from "./warui-alert-shared-state.mjs";
import { r, t as i } from "./warui-scheduler.mjs";
// packages/components/dist/components/alert/features/timing.js
function a(e) {
	let n = t(e), r = n.hover && e.pauseOnHover || n.focus && e.pauseOnFocus;
	r !== e.paused && (r && n.timer ? (n.remaining -= Date.now() - n.startedAt, clearTimeout(n.timer), n.timer = void 0) : !r && n.armed && !n.timer && o(e), e.paused = r);
}
function o(e) {
	let n = t(e);
	n.startedAt = Date.now(), n.timer = setTimeout(() => {
		n.timer = void 0, e.dismiss();
	}, n.remaining);
}
function s(e) {
	let n = t(e);
	clearTimeout(n.timer), n.timer = void 0;
	let r = e.autoClose ? e.effectiveDuration() : 0;
	r <= 0 ? n.armed = !1 : (n.armed = !0, n.remaining = r, n.startedAt = Date.now(), a(e), e.paused || o(e));
}
function c(e, n, r) {
	let i = t(e), a = e.open && !e.waiting && r;
	a && (!i.armed || n.has("duration") || n.has("autoClose") || n.has("durationBySeverity")) ? s(e) : !a && i.armed && (clearTimeout(i.timer), i.timer = void 0, i.armed = !1);
}
function l(e) {
	let n = t(e);
	n.hover = e.matches(":hover"), n.focus = e.matches(":focus-within"), a(e);
	let r = (t, r) => () => {
		n[t] = r, a(e);
	}, i = [
		["pointerenter", r("hover", !0)],
		["pointerleave", r("hover", !1)],
		["focusin", r("focus", !0)],
		["focusout", r("focus", !1)]
	];
	return {
		hostConnected() {
			for (let [t, n] of i) e.addEventListener(t, n);
		},
		hostDisconnected() {
			for (let [t, n] of i) e.removeEventListener(t, n);
		}
	};
}
function u(r) {
	let i = t(r);
	i.queueName !== r.queue && (i.queueName && (n.get(i.queueName)?.delete(r), e(i.queueName)), i.queueName = r.queue, r.queue && (n.has(r.queue) || n.set(r.queue, /* @__PURE__ */ new Set()), n.get(r.queue)?.add(r))), r.queue && e(r.queue);
}
function d(r) {
	let i = t(r);
	i.queueName &&= (n.get(i.queueName)?.delete(r), e(i.queueName), "");
}
var f = /* @__PURE__ */ new WeakSet();
function p(e, t) {
	let n = !f.has(e);
	if (f.add(e), (t.has("open") || n) && e.open) {
		let t = e;
		t.rateLimited = !r(e, e.maxConcurrentOpen, () => {
			t.rateLimited = !1;
		});
	}
	t.has("open") && !e.open && i(e);
}
function m(e, t, n) {
	e.maxConcurrentOpen > 0 && n && (t.has("open") || t.has("maxConcurrentOpen") || t.has("rateLimited")) && setTimeout(() => i(e), e.transitionDuration);
}
function h(e) {
	i(e);
}
export { m as applyHoldSlot, d as applyLeave, h as applyRelease, p as applyRequestSlot, l as createController, c as syncAutoClose, u as syncQueue };
