import { t as e } from "./warui-anchor-constants.mjs";
// packages/components/dist/components/anchor/features/scroll.js
function t(e) {
	return e.motion === "reduce" || e.behavior === "instant" || e.motion !== "full" && !!e.view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
function n(e, t) {
	let n = [], r = t.parentElement;
	for (; r && r !== e.ownerDocument.documentElement;) r.scrollHeight > r.clientHeight && /auto|scroll/.test(getComputedStyle(r).overflowY) && n.push(r), r = r.parentElement;
	return n;
}
function r(e, t, n) {
	let r = n?.clientHeight ?? e.view?.innerHeight ?? 0, i = t.getBoundingClientRect(), a = n?.scrollTop ?? e.view?.scrollY ?? 0, o = i.top - (n?.getBoundingClientRect().top ?? 0), s = e.scrollOffset + e.fixedOffset;
	return e.block === "center" ? a + o - (r - i.height) / 2 : e.block === "end" ? a + o - (r - i.height) : a + o - s;
}
function i(n, r, i) {
	let a = n.view, o = (e) => {
		r ? r.scrollTop = e : a?.scrollTo?.(a.scrollX, e);
	}, s = r?.scrollTop ?? a?.scrollY ?? 0;
	return a?.cancelAnimationFrame?.(n.frame), t(n) || !n.duration || !a?.requestAnimationFrame ? (o(i), Promise.resolve()) : new Promise((t) => {
		let c = performance.now(), l = r ?? a, u = !1, d = () => {
			n.interruptible && (u = !0);
		};
		l.addEventListener("wheel", d, { passive: !0 }), l.addEventListener("touchstart", d, { passive: !0 });
		let f = (r) => {
			let p = Math.min(1, Math.max(0, (r - c) / n.duration));
			u || o(s + (i - s) * e[n.easing](p)), p < 1 && !u ? n.frame = a.requestAnimationFrame(f) : (l.removeEventListener("wheel", d), l.removeEventListener("touchstart", d), t());
		};
		n.frame = a.requestAnimationFrame(f);
	});
}
async function a(e, t) {
	let a = e.scroller;
	if (e.scrollAncestors) for (let r of n(e, t).reverse()) r !== a && (r.scrollTop += t.getBoundingClientRect().top - r.getBoundingClientRect().top);
	await i(e, a, r(e, t, a)), clearTimeout(e.lockTimer), e.lockTimer = setTimeout(() => {
		e.lockedUntil = "";
	}, e.throttle + 100);
}
export { i as applyGlide, a as applyTargetScroll };
