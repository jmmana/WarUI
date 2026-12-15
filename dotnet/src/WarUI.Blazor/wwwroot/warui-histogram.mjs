import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
import { t as r } from "./warui-range-slider-model.mjs";
// packages/components/dist/components/range-slider/features/histogram.js
function i(i) {
	let a = i;
	if (!a.visible) return t;
	let { min: o, max: s } = a.shownBounds, c = a.histogram ?? [], l = "";
	if (!c.length && a.data?.length) {
		let e = r(a.data, a.bins, o, s, a.maxPoints);
		c = e.counts, a.data.length > c.length * 100 && (l = a.text("rangeSliderSummarised", {
			total: e.total,
			bins: c.length
		}));
	}
	if (!c.length) return t;
	let u = Math.max(...c, 1), d = a.points[0] ?? o, f = a.points.at(-1) ?? s;
	return e`<div class="histogram" part="histogram" aria-hidden="true">
      ${c.map((t, r) => {
		let i = o + (r + .5) / c.length * (s - o);
		return e`<span
          ?data-in=${i >= d && i <= f}
          style=${n({ "--h": `${t / u * 100}%` })}
        ></span>`;
	})}
    </div>
    ${l ? e`<small>${l}</small>` : t}`;
}
export { i as render };
