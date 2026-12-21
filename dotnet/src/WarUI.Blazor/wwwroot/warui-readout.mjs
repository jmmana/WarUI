import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, o as r } from "./warui-rating-normalize.mjs";
// packages/components/dist/components/rating/rating-readout.js
function i(e, t, n) {
	try {
		let r = typeof e == "function" ? e(t, n) : typeof e == "string" ? e.replaceAll("{value}", String(t)).replaceAll("{max}", String(n)) : "";
		return typeof r == "string" ? r.trim() : "";
	} catch {
		return "";
	}
}
// packages/components/dist/components/rating/features/readout.js
function a(a, o, s) {
	let c = a;
	if (!c.showLabel) return t;
	let l = n(r(c.tooltips), o), u = i(c.labelFormat, o, s), d = l ? e`<bdi dir="auto">${l}</bdi>` : u ? e`<bdi dir="ltr">${u}</bdi>` : e`<bdi dir="ltr"
          >${c.message("ratingScore", {
		value: c.num(o),
		max: c.num(s)
	})}</bdi
        >`;
	return e`<span class="label" part="label" aria-hidden="true"
    >${d}</span
  >`;
}
export { a as render };
