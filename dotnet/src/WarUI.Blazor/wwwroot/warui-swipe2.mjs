import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/virtual-scroller/features/swipe.js
var n = (e) => e;
function r(e, t) {
	let r = n(e), i = r.swipe, a = t.clientX - i.x, o = t.clientY - i.y;
	i.dx = a, i.locked === null && Math.hypot(a, o) > 8 && (i.locked = Math.atan2(Math.abs(a), Math.abs(o)) * 180 / Math.PI >= r.swipeAngle, i.locked || (r.swipe = null)), r.swipe?.locked && r.requestUpdate();
}
function i(e) {
	let t = n(e), r = t.swipe;
	if (t.swipe = null, !r.locked) return;
	t.suppressClick = !0, setTimeout(() => t.suppressClick = !1, 0);
	let i = r.dx > 0 ? t.swipeActions?.leading : t.swipeActions?.trailing;
	if (!i?.length) return;
	let a = t.keyOf(r.index);
	Math.abs(r.dx) >= t.swipeThreshold * 2 ? (t.swipeOpen = void 0, t.send("swipeaction", {
		action: i[0].id,
		key: a
	})) : Math.abs(r.dx) >= t.swipeThreshold && (t.swipeOpen = a), t.requestUpdate();
}
function a(r, i) {
	let a = n(r), o = a.swipeActions;
	if (!o) return t;
	let s = a.keyOf(i);
	if (a.swipeOpen !== s && !(a.swipe?.locked && a.swipe.index === i)) return t;
	let c = (n, r) => n?.length ? e`<span class="swipeactions" part="swipe-actions" data-edge=${r}
          >${n.map((t) => e`<button
                type="button"
                data-action=${t.id}
                @click=${() => a.runSwipeAction(t.id)}
              >
                ${t.label ?? t.id}
              </button>`)}</span
        >` : t;
	return e`${c(o.leading, "start")}${c(o.trailing, "end")}`;
}
export { i as endSwipe, r as moveSwipe, a as renderSwipe };
