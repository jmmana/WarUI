import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { u as n } from "./warui-slider-model.mjs";
// packages/components/dist/components/range-slider/features/ticks.js
function r(r) {
	let i = r;
	if (!i.visible || i.orientation === "vertical") return t;
	let { min: a, max: o } = i.shownBounds, s = i.stopList, c;
	try {
		c = s.length ? s.map((e) => ({
			rawValue: e.index,
			major: !0,
			showLabel: !0,
			label: e.label
		})) : n({
			ticks: i.ticks,
			minorTicks: 0,
			min: a,
			max: o,
			step: i.rules.step,
			scale: i.scale,
			scaleExponent: i.scaleExponent,
			scaleFn: i.scaleFn,
			axis: i.axis,
			type: i.type,
			locale: i.language,
			timeZone: i.timeZone || "UTC",
			trackWidth: i.width,
			formatTick: (e) => i.formatValue(e),
			tickFormat: i.tickFormat
		});
	} catch (e) {
		return i.fail(e), t;
	}
	return c.length ? e`<div class="ticks" aria-hidden="true">
    ${c.map((n) => e`<span class="tick" part="tick" style=${i.spot(n.rawValue)}>
          ${n.showLabel ? e`<span
                  >${s.length || !i.tickFormat ? n.label : i.custom(i.tickFormat, n.rawValue)}</span
                >` : t}
        </span>`)}
  </div>` : t;
}
export { r as render };
