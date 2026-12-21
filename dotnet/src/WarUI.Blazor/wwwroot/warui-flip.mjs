import { n as e } from "./warui-war-badge.mjs";
// packages/components/dist/components/badge/features/flip.js
var t = (e) => e;
function n(e) {
	let n = t(e), i = e.ownerDocument.defaultView;
	if (!(n.placed && n.autoFlip && i)) {
		n.unbindFlip?.();
		return;
	}
	if (n.unbindFlip) return;
	let a = 0, o = () => {
		a ||= i.requestAnimationFrame(() => {
			a = 0, r(e);
		});
	};
	i.addEventListener("scroll", o, {
		capture: !0,
		passive: !0
	}), i.addEventListener("resize", o, { passive: !0 });
	let s = () => {
		i.removeEventListener("scroll", o, { capture: !0 }), i.removeEventListener("resize", o), a && i.cancelAnimationFrame(a), n.unbindFlip = void 0, n.disposables.delete(s);
	};
	n.unbindFlip = s, n.disposables.add(s);
}
function r(n) {
	let r = t(n), i = !1, a = !1, o = n.ownerDocument.defaultView, s = n.offsetParent ?? n.parentElement;
	if (r.placed && r.autoFlip && r.placement && o && s) {
		let t = n.ownerDocument.documentElement;
		({x: i, y: a} = e(s.getBoundingClientRect(), n.getBoundingClientRect(), {
			width: t.clientWidth || o.innerWidth,
			height: t.clientHeight || o.innerHeight
		}, r.placement, r.direction === "rtl"));
	}
	n.toggleAttribute("data-flip-x", i), n.toggleAttribute("data-flip-y", a);
}
function i(e) {
	n(e), r(e);
}
export { r as measureFlip, i as syncFlip };
