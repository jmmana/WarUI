import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { t as n } from "./warui-style-map.mjs";
// packages/components/dist/components/numeric-text-box/features/range.js
function r(r) {
	let { min: i, max: a, value: o } = r;
	if (!(r.rangeBar || r.rangeBarEditable) || typeof i != "number" || typeof a != "number" || a <= i) return t;
	let s = Math.min(1, Math.max(0, ((o ?? i) - i) / (a - i)));
	return r.rangeBarEditable ? e`<input
      type="range"
      part="range"
      class="range"
      tabindex="-1"
      aria-hidden="true"
      min=${i}
      max=${a}
      step=${r.step || 1}
      .value=${String(o ?? i)}
      ?disabled=${r.disabled || r.readonly}
      @input=${(e) => r.setValue(Number(e.currentTarget.value))}
    />` : e`<div part="range-bar" class="bar" aria-hidden="true">
    <div
      class="fill"
      style=${n({ inlineSize: `${s * 100}%` })}
    ></div>
  </div>`;
}
export { r as render };
