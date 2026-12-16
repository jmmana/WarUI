import { i as e, n as t } from "./warui-features.mjs";
import { t as n } from "./warui-apply-base-listeners.mjs";
import { t as r } from "./warui-emit-button-event.mjs";
import { t as i } from "./warui-get-button-base.mjs";
import { t as a } from "./warui-get-button-runtime.mjs";
import { t as o } from "./warui-get-button-state.mjs";
import { t as s } from "./warui-is-button-blocked.mjs";
import { t as c } from "./warui-create-press-event.mjs";
import { t as l } from "./warui-emit-ignored.mjs";
import { t as u } from "./warui-is-thenable.mjs";
import { applyFeedbackSoon as d, emitStateChange as f } from "./warui-state.mjs";
// packages/components/dist/functions/events/is-rate-limited.js
function p(e, t) {
	return t > 0 && e !== void 0 && Date.now() - e < t;
}
// packages/components/dist/components/button/features/click.js
var m = /* @__PURE__ */ new WeakMap();
function h(e, t) {
	a(e).pressing = t, e.onPressChange?.(t), e.requestUpdate();
}
function g(e, n, r) {
	let i = a(e);
	if (i.pressing) return !0;
	i.pointerType = n, i.swallowClick = i.outside = !1;
	let o = c(n, r);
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
	let o = t(e, "pressEvents"), s = c(i.pointerType ?? "virtual", r);
	o?.emitPressEvent(e, n ? "up" : "cancel", s), t(e, "holdToConfirmMs")?.handleHoldEnd(e), o?.emitPressEvent(e, "end", s), h(e, !1);
}
function v(e, t) {
	let n = m.get(e);
	a(e).pressing && t.pointerType === "touch" && Math.hypot(t.clientX - (n?.x ?? 0), t.clientY - (n?.y ?? 0)) > e.touchSlop && _(e, !1, t);
}
function y(e, n, r) {
	let i = a(e);
	if (i.swallowClick) return i.swallowClick = !1, "rejected";
	if (p(i.lastAccepted, e.doubleClickGuard)) return l(e, "double-click"), "rejected";
	if (p(i.lastAccepted, e.throttleMs)) return l(e, "throttle"), "rejected";
	if (i.checking || i.asking) return l(e, "pending"), "rejected";
	let o = () => {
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
function b(e, n) {
	let i = a(e), s = o(e);
	e.pendingPolicy === "restart" && i.activation?.abort();
	let c = new AbortController();
	i.activation = c;
	let l = i.pointerType ?? "virtual", p = t(e, "copyText"), m = e.copyText !== void 0 && p ? p.handleCopy(e, e.copyText) : e.onActivate?.({
		pointerType: l,
		signal: c.signal,
		nativeEvent: n,
		value: e.value
	});
	t(e, "perfMarks")?.emitActivationMark(e), r(e, "activate", {
		pointerType: l,
		value: e.value
	}), i.pointerType = "virtual";
	let h = () => t(e, "cooldownMs")?.applyCooldown(e);
	if (!u(m) || !e.autoLoading) {
		h();
		return;
	}
	if (!f(e, "loading", "promise")) return;
	s.isPending = !0;
	let g = (n, a) => {
		c.signal.aborted || i.activation !== c || (e.onSettled?.(...a ? [n] : []), a && r(e, "settled", { error: n }), e.loading ? s.isPending = !1 : (a || t(e, "announceLoaded")?.emitLoadedAnnouncement(e), d(e, a ? "error" : "success", "promise", n), h()));
	};
	m.then(() => g(void 0, !1), (e) => g(e, !0));
}
function x(e, n) {
	let r = a(e), i = r.pointerType, o = () => {
		r.pointerType = i, b(e, n);
	}, s = t(e, "deferAction");
	s ? s.handleDeferredActivation(e, o) : o();
}
function S(e, n) {
	if (a(e).lastOutcome = !0, !r(e, "click", { type: e.type }, { cancelable: !0 })) {
		n.preventDefault();
		return;
	}
	t(e, "pressed")?.togglePressed(e, n);
	let i = () => x(e, n), o = t(e, "debounceMs");
	o ? o.handleDebouncedActivation(e, i) : i(), e.href || e.as === "a" ? t(e, "navigate")?.handleLinkRouting(e, n) : t(e, "type")?.handleFormAction(e);
}
function C(e, n) {
	let r = () => {
		n.preventDefault(), n.stopImmediatePropagation();
	};
	s(e) || e.readOnly ? (o(e).isPending && l(e, "pending"), r()) : t(e, "submitGuard")?.isSubmitBlocked(e) ? r() : y(e, n, () => {
		s(e) || (S(e, n), t(e, "href")?.openDeferredLink(e));
	}) === "now" ? S(e, n) : r();
}
function w(e) {
	let n = t(e, "popupId");
	n && e.popupId && !e.expanded ? n.openPopup(e, "first") : e.click();
}
function T(e, n) {
	let r = a(e), i = s(e);
	if (n.key === "Escape") {
		_(e, !1, n), t(e, "confirmMode")?.closeArmedConfirm(e, "escape");
		return;
	}
	let o = t(e, "popupId");
	o && e.popupId && !i && (n.key === "ArrowDown" || n.key === "ArrowUp") ? (n.preventDefault(), o.openPopup(e, n.key === "ArrowDown" ? "first" : "last")) : (n.key === "Enter" || n.key === " ") && (n.key === "Enter" && n.currentTarget.matches("a[href]") ? r.pointerType = "keyboard" : (n.preventDefault(), i || n.isComposing || (!n.repeat || e.allowKeyRepeat && n.key === "Enter") && g(e, "keyboard", n) && (n.key !== "Enter" || e.holdToConfirmMs > 0 || (_(e, !0, n), w(e)))));
}
function E(e, t) {
	(t.key === " " || t.key === "Enter") && (t.preventDefault(), a(e).pressing && (_(e, !0, t), w(e)));
}
function D(e, t) {
	if (s(e)) {
		t.preventDefault();
		return;
	}
	if (t.button > 0) return;
	let n = t.pointerType;
	g(e, n === "touch" || n === "pen" ? n : "mouse", t);
}
async function O(e) {
	await e.updateComplete;
	let t = a(e);
	return t.lastOutcome = !1, e.click(), !!t.lastOutcome;
}
async function k(e) {
	return await e.updateComplete, s(e) || !g(e, "virtual") ? !1 : (_(e, !0), O(e));
}
function A(r) {
	return e(r, "state"), {
		hostDisconnected() {
			let e = a(r);
			e.activation?.abort(), e.activation = void 0, e.pressing = e.swallowClick = !1, o(r).isPending = !1;
		},
		updated() {
			let e = i(r);
			if (!e) return;
			n(r, "click", {
				click: (e) => C(r, e),
				keydown: (e) => T(r, e),
				keyup: (e) => E(r, e),
				pointerdown: (e) => D(r, e),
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
export { A as createController, S as handleAcceptedClick, O as handleActivateRequest, b as handleActivation, x as handleActivationAfterPaint, C as handleClick, T as handleKeydown, E as handleKeyup, D as handlePointerDown, v as handlePointerMove, _ as handlePressEnd, k as handlePressRequest, g as handlePressStart, y as resolveClickVerdict, h as setPressing };
