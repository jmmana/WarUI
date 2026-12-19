import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-slider-axis-compute.mjs";
// packages/components/dist/components/range-slider/features/ticks.js
function r(e) {
	let { min: t, max: r } = e.shownBounds, i = e.stopList;
	return i.length ? i.map((e) => ({
		rawValue: e.index,
		major: !0,
		showLabel: !0,
		label: e.label
	})) : n({
		ticks: e.ticks,
		minorTicks: 0,
		min: t,
		max: r,
		step: e.rules.step,
		scale: e.scale,
		scaleExponent: e.scaleExponent,
		scaleFn: e.scaleFn,
		axis: e.axis,
		type: e.type,
		locale: e.language,
		timeZone: e.timeZone || "UTC",
		trackWidth: e.width,
		formatTick: (t) => e.formatValue(t),
		tickFormat: e.tickFormat
	});
}
function i(n) {
	let i = n;
	if (!i.visible || i.orientation === "vertical") return t;
	let a = i.stopList, o;
	try {
		o = r(i);
	} catch (e) {
		return i.fail(e), t;
	}
	return o.length ? e`<div class="ticks" aria-hidden="true">
    ${o.map((n) => e`<span class="tick" part="tick" style=${i.spot(n.rawValue)}>
          ${n.showLabel ? e`<span
                  >${a.length || !i.tickFormat ? n.label : i.custom(i.tickFormat, n.rawValue)}</span
                >` : t}
        </span>`)}
  </div>` : t;
}
export { i as render };
