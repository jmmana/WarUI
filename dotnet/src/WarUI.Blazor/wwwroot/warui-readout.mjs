import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { a as n, c as r, r as i } from "./warui-rating-value.mjs";
// packages/components/dist/components/rating/features/readout.js
function a(a, o, s) {
	let c = a;
	if (!c.showLabel) return t;
	let l = r(n(c.tooltips), o), u = i(c.labelFormat, o, s), d = l ? e`<bdi dir="auto">${l}</bdi>` : u ? e`<bdi dir="ltr">${u}</bdi>` : e`<bdi dir="ltr"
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
