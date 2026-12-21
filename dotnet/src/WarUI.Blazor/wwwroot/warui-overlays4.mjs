import "./warui-lit.mjs";
import { Gm as e } from "./warui-dist.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r, r as i, t as a } from "./warui-progress-util.mjs";
// packages/components/dist/components/progress-bar/features/overlays.js
function o(n) {
	let o = n, { min: s, max: c } = o.range, l = 0;
	return r(n.segments).map((n, r) => {
		let u = Math.max(0, a(n.value, 0)) / (c - s) * 100, d = l;
		l += u;
		let f = [
			n.label,
			o.number(n.value),
			n.description
		].filter(Boolean).join(": ");
		return t`<span
      class="part"
      part="segment"
      role="img"
      tabindex="0"
      aria-label=${f}
      title=${f}
      ${i({
			"inset-inline-start": `${Math.min(100, d)}%`,
			"inline-size": `${Math.min(100 - Math.min(100, d), u)}%`,
			"background-color": e(n.color, r)
		})}
    ></span>`;
	});
}
function s(n) {
	let a = n;
	return t`
    ${r(n.zones).map((n, r) => t`<span
          class="zone"
          title=${n.label ?? ""}
          ${i({
		"inset-inline-start": a.at(n.from),
		"inline-size": `${100 - a.ratioOf(n.from) * 100}%`,
		"background-color": e(n.color, r)
	})}
        ></span>`)}
  `;
}
function c(e) {
	let r = e;
	return t`
    ${e.rangeStart === null || e.rangeEnd === null ? n : t`<span
            class="range"
            ${i({
		"inset-inline-start": r.at(e.rangeStart),
		"inline-size": `${Math.max(0, r.ratioOf(e.rangeEnd) - r.ratioOf(e.rangeStart)) * 100}%`
	})}
          ></span>`}
  `;
}
function l(e) {
	let a = e, { now: o } = a.range;
	return t`
    ${r(e.markers).map((e) => {
		let n = `${e.label ?? ""} ${a.number(e.value)}`;
		return t`<span
        class="marker"
        role="img"
        tabindex="0"
        title=${n}
        aria-label=${n}
        ?data-reached=${o >= e.value}
        ${i({ "inset-inline-start": a.at(e.value) })}
      ></span>`;
	})}
    ${["target", "limit"].map((r) => {
		let o = e[r];
		return o === null ? n : t`<span
            class=${r}
            ${i({ "inset-inline-start": a.at(o) })}
          ></span>`;
	})}
  `;
}
function u(t) {
	return e(t);
}
export { l as after, s as before, c as range, u as resolveFillColor, o as segments };
