import { i as e, n as t } from "./warui-features.mjs";
import { t as n } from "./warui-apply-base-listeners.mjs";
import { t as r } from "./warui-emit-button-event.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { t as o } from "./warui-get-button-state.mjs";
import { t as s } from "./warui-is-button-blocked.mjs";
import { t as c } from "./warui-emit-ignored.mjs";
import { t as l } from "./warui-is-thenable.mjs";
import { applyFeedbackSoon as u, emitStateChange as d } from "./warui-state.mjs";
import { t as f } from "./warui-create-press-event.mjs";
// packages/components/dist/functions/events/is-rate-limited.js
function p(e, t) {
	return t > 0 && e !== void 0 && Date.now() - e < t;
}
// packages/components/dist/components/button/button-click-pointer.js
var m = /* @__PURE__ */ new WeakMap();
function h(e, t) {
	a(e).pressing = t, e.onPressChange?.(t), e.requestUpdate();
}
function g(e, n, r) {
	let i = a(e);
	if (i.pressing) return !0;
	i.pointerType = n, i.swallowClick = i.outside = !1;
	let o = f(n, r);
	if (t(e, "pressEvents")?.emitPressEvent(e, "start", o), o.defaultPrevented) return i.swallowClick = !0, !1;
	let s = r;
	return m.set(e, {
		x: s?.clientX ?? 0,
		y: s?.clientY ?? 0
	}), h(e, !0), t(e, "ripple")?.createRipple(e, n === "keyboard" ? void 0 : s), t(e, "longPressMs")?.handleLongPressStart(e, r), t(e, "holdToConfirmMs")?.handleHoldStart(e), !0;
}
function _(e, n, r) {
	let i = a(e);
	if (!i.pressing) return;
	t(e, "longPressMs")?.handleLongPressEnd(e), n || (i.swallowClick = !0);
	let o = t(e, "pressEvents"), s = f(i.pointerType ?? "virtual", r);
	o?.emitPressEvent(e, n ? "up" : "cancel", s), t(e, "holdToConfirmMs")?.handleHoldEnd(e), o?.emitPressEvent(e, "end", s), h(e, !1);
}
function v(e, t) {
	let n = m.get(e);
	a(e).pressing && t.pointerType === "touch" && Math.hypot(t.clientX - (n?.x ?? 0), t.clientY - (n?.y ?? 0)) > e.touchSlop && _(e, !1, t);
}
function y(e, t) {
	if (s(e)) {
		t.preventDefault();
		return;
	}
	if (t.button > 0) return;
	let n = t.pointerType;
	g(e, n === "touch" || n === "pen" ? n : "mouse", t);
}
async function b(e) {
	return await e.updateComplete, s(e) || !g(e, "virtual") ? !1 : (_(e, !0), A(e));
}
// packages/components/dist/components/button/button-click-keyboard.js
function x(e) {
	let n = t(e, "popupId");
	n && e.popupId && !e.expanded ? n.openPopup(e, "first") : e.click();
}
function S(e, n) {
	let r = a(e), i = s(e);
	if (n.key === "Escape") {
		_(e, !1, n), t(e, "confirmMode")?.closeArmedConfirm(e, "escape");
		return;
	}
	let o = t(e, "popupId");
	o && e.popupId && !i && (n.key === "ArrowDown" || n.key === "ArrowUp") ? (n.preventDefault(), o.openPopup(e, n.key === "ArrowDown" ? "first" : "last")) : (n.key === "Enter" || n.key === " ") && (n.key === "Enter" && n.currentTarget.matches("a[href]") ? r.pointerType = "keyboard" : (n.preventDefault(), i || n.isComposing || (!n.repeat || e.allowKeyRepeat && n.key === "Enter") && g(e, "keyboard", n) && (n.key !== "Enter" || e.holdToConfirmMs > 0 || (_(e, !0, n), x(e)))));
}
function C(e, t) {
	(t.key === " " || t.key === "Enter") && (t.preventDefault(), a(e).pressing && (_(e, !0, t), x(e)));
}
// packages/components/dist/components/button/features/click.js
function w(e) {
	let t = a(e);
	return t.swallowClick ? (t.swallowClick = !1, !0) : p(t.lastAccepted, e.doubleClickGuard) ? (c(e, "double-click"), !0) : p(t.lastAccepted, e.throttleMs) ? (c(e, "throttle"), !0) : t.checking || t.asking ? (c(e, "pending"), !0) : !1;
}
function T(e, n, r) {
	if (w(e)) return "rejected";
	let i = a(e), o = () => {
		i.lastAccepted = Date.now(), t(e, "haptic")?.applyHaptic(e);
	}, s = () => {
		o(), r();
	};
	if (e.holdToConfirmMs > 0) return t(e, "holdToConfirmMs")?.setHoldApproval(e, s), "rejected";
	let c = t(e, "confirmMode");
	return c?.handleTwoStepClick(e) ? "rejected" : t(e, "onBeforeActivate")?.resolveBeforeActivate(e, n, () => {
		c?.openConfirm(e, s) || s();
	}) || (c?.openConfirm(e, s) ? "deferred" : (o(), "now"));
}
function E(e, n) {
	let i = a(e), s = o(e);
	e.pendingPolicy === "restart" && i.activation?.abort();
	let c = new AbortController();
	i.activation = c;
	let f = i.pointerType ?? "virtual", p = t(e, "copyText"), m = e.copyText !== void 0 && p ? p.handleCopy(e, e.copyText) : e.onActivate?.({
		pointerType: f,
		signal: c.signal,
		nativeEvent: n,
		value: e.value
	});
	t(e, "perfMarks")?.emitActivationMark(e), r(e, "activate", {
		pointerType: f,
		value: e.value
	}), i.pointerType = "virtual";
	let h = () => t(e, "cooldownMs")?.applyCooldown(e);
	if (!l(m) || !e.autoLoading) {
		h();
		return;
	}
	if (!d(e, "loading", "promise")) return;
	s.isPending = !0;
	let g = (n, a) => {
		c.signal.aborted || i.activation !== c || (e.onSettled?.(...a ? [n] : []), a && r(e, "settled", { error: n }), e.loading ? s.isPending = !1 : (a || t(e, "announceLoaded")?.emitLoadedAnnouncement(e), u(e, a ? "error" : "success", "promise", n), h()));
	};
	m.then(() => g(void 0, !1), (e) => g(e, !0));
}
function D(e, n) {
	let r = a(e), i = r.pointerType, o = () => {
		r.pointerType = i, E(e, n);
	}, s = t(e, "deferAction");
	s ? s.handleDeferredActivation(e, o) : o();
}
function O(e, n) {
	if (a(e).lastOutcome = !0, !r(e, "click", { type: e.type }, { cancelable: !0 })) {
		n.preventDefault();
		return;
	}
	t(e, "pressed")?.togglePressed(e, n);
	let i = () => D(e, n), o = t(e, "debounceMs");
	o ? o.handleDebouncedActivation(e, i) : i(), e.href || e.as === "a" ? t(e, "navigate")?.handleLinkRouting(e, n) : t(e, "type")?.handleFormAction(e);
}
function k(e, n) {
	let r = () => {
		n.preventDefault(), n.stopImmediatePropagation();
	};
	s(e) || e.readOnly ? (o(e).isPending && c(e, "pending"), r()) : t(e, "submitGuard")?.isSubmitBlocked(e) ? r() : T(e, n, () => {
		s(e) || (O(e, n), t(e, "href")?.openDeferredLink(e));
	}) === "now" ? O(e, n) : r();
}
async function A(e) {
	await e.updateComplete;
	let t = a(e);
	return t.lastOutcome = !1, e.click(), !!t.lastOutcome;
}
function j(r) {
	return e(r, "state"), {
		hostDisconnected() {
			let e = a(r);
			e.activation?.abort(), e.activation = void 0, e.pressing = e.swallowClick = !1, o(r).isPending = !1;
		},
		updated() {
			let e = i(r);
			if (!e) return;
			n(r, "click", {
				click: (e) => k(r, e),
				keydown: (e) => S(r, e),
				keyup: (e) => C(r, e),
				pointerdown: (e) => y(r, e),
				pointerup: (e) => _(r, !0, e),
				pointercancel: (e) => _(r, !1, e),
				pointerleave: (e) => {
					a(r).pressing && (a(r).outside = !0, _(r, !1, e));
				},
				pointermove: (e) => v(r, e),
				blur: (e) => {
					_(r, !1, e), r.disarmOnBlur && t(r, "confirmMode")?.closeArmedConfirm(r, "blur");
				}
			});
			let o = !!a(r).pressing;
			e.toggleAttribute("data-pressed", o), e.classList.toggle(r.pressedClassName || "is-pressed", o);
		}
	};
}
export { j as createController, O as handleAcceptedClick, A as handleActivateRequest, E as handleActivation, D as handleActivationAfterPaint, k as handleClick, S as handleKeydown, C as handleKeyup, y as handlePointerDown, v as handlePointerMove, _ as handlePressEnd, b as handlePressRequest, g as handlePressStart, w as isClickGuarded, T as resolveClickVerdict, h as setPressing };
