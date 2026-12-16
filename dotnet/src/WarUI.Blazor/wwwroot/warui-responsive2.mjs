import { r as e } from "./warui-icon-button-actions.mjs";
// packages/components/dist/components/icon-button/features/responsive.js
function t(t, n) {
	let r = t.ownerDocument.defaultView, i = e(n);
	if (!r?.matchMedia || !i.length) return t.removeAttribute("data-responsive-size"), t.removeAttribute("data-responsive-hidden"), () => void 0;
	let a = i.map((e) => ({
		r: e,
		mq: r.matchMedia(`(max-width: ${e.max}px)`)
	})), o = () => {
		let e = a.filter((e) => e.mq.matches).sort((e, t) => e.r.max - t.r.max)[0];
		t.toggleAttribute("data-responsive-hidden", e?.r.value === "hidden"), e && e.r.value !== "hidden" ? t.setAttribute("data-responsive-size", e.r.value) : t.removeAttribute("data-responsive-size");
	};
	for (let e of a) e.mq.addEventListener("change", o);
	return o(), () => {
		for (let e of a) e.mq.removeEventListener("change", o);
	};
}
export { t as watch };
