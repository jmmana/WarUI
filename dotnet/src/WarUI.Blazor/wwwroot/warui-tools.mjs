import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/range-slider/features/tools.js
function n(n, r, i, a = {}) {
	return e`<button
    type="button"
    part=${a.part ?? "button"}
    aria-pressed=${a.pressed === void 0 ? t : String(a.pressed)}
    aria-label=${a.name ?? t}
    ?disabled=${n.disabled || n.disabledByForm}
    @click=${i}
  >
    ${r}
  </button>`;
}
function r(n) {
	return n.inputs ? e`<div class="tools">
    ${n.points.map((r, i) => e`<input
          part="input"
          aria-label=${n.thumbName(i)}
          type=${n.type === "date" ? "date" : n.type === "time" ? "time" : "text"}
          inputmode=${n.type === "number" && !n.stopList.length ? "decimal" : t}
          .value=${String(n.externalOf(n.points)[i] ?? "")}
          ?disabled=${n.disabled}
          ?readonly=${n.readOnly}
          @change=${(e) => n.onEntry(e, i)}
        />`)}
  </div>` : t;
}
function i(r) {
	return r.keyboardAlternatives ? e`<div class="tools">
    ${r.points.map((i, a) => [
		n(r, "−", () => r.nudge(a, -1), { name: r.text("rangeSliderDecrease", { name: r.thumbName(a) }) }),
		e`<span>${r.thumbText(a)}</span>`,
		n(r, "+", () => r.nudge(a, 1), { name: r.text("rangeSliderIncrease", { name: r.thumbName(a) }) }),
		r.allowRemove && r.points.length > 2 ? n(r, r.text("rangeSliderRemove"), () => r.removeThumb(a)) : t
	])}
  </div>` : t;
}
function a(r) {
	let i = r.collator ? [...r.presets ?? []].sort((e, t) => new Intl.Collator(r.language, { numeric: !0 }).compare(e.label, t.label)) : r.presets ?? [];
	if (!i.length) return t;
	let a = r.externalOf(r.points).join();
	return e`<div class="tools" part="presets">
    ${i.map((e) => n(r, e.label, () => {
		r.touch(), r.applyValue(e.value, "preset");
	}, { pressed: r.externalOf(r.pointsOf(e.value)).join() === a }))}
  </div>`;
}
function o(n) {
	let r = n.pointsOf(n.defaultValue).join();
	return !n.chip || n.points.join() === r ? t : e`<div class="tools">
    <button
      type="button"
      class="chip"
      part="chip"
      aria-label=${`${n.text("rangeSliderRemove")}: ${n.describe()}`}
      @click=${() => n.reset()}
    >
      ${n.chipTemplate ? n.chipTemplate(n.describe()) : `${n.label || n.text("rangeSliderFilter")}: ${n.describe()}`}
      ✕
    </button>
  </div>`;
}
function s(r) {
	return r.brush ? e`<div class="tools">
    ${n(r, "Zoom to selection", () => {
		let e = r.externalOf(r.points);
		r.zoomTo(e[0] ?? null, e.at(-1) ?? null);
	})}
    ${n(r, "Zoom out", () => r.zoomOut())}
  </div>` : t;
}
function c(r) {
	return r.resetButton || r.clearButton || r.apply ? e`<div class="tools" part="actions">
    ${r.resetButton ? n(r, r.text("rangeSliderReset"), () => r.reset()) : t}
    ${r.clearButton ? n(r, r.text("rangeSliderClear"), () => r.clear()) : t}
    ${r.apply ? n(r, r.busy ? r.text("rangeSliderLoading") : r.text("rangeSliderApply"), () => void r.submit()) : t}
  </div>` : t;
}
function l(n) {
	let l = n, u = l.count && l.points.length ? l.text("rangeSliderResults", { count: l.count(l.points[0], l.points.at(-1)) }) : "";
	return e`
    ${r(l)}
    ${i(l)}
    ${a(l)}
    ${o(l)}
    ${u ? e`<div part="results">${u}</div>` : t}
    ${s(l)}
    ${c(l)}
  `;
}
export { l as render };
