import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/range-slider/features/tools.js
function n(n) {
	let r = n, i = r.collator ? [...r.presets ?? []].sort((e, t) => new Intl.Collator(r.language, { numeric: !0 }).compare(e.label, t.label)) : r.presets ?? [], a = (n, i, a = {}) => e`<button
      type="button"
      part=${a.part ?? "button"}
      aria-pressed=${a.pressed === void 0 ? t : String(a.pressed)}
      aria-label=${a.name ?? t}
      ?disabled=${r.disabled || r.disabledByForm}
      @click=${i}
    >
      ${n}
    </button>`, o = r.externalOf(r.points).join(), s = r.count && r.points.length ? r.text("rangeSliderResults", { count: r.count(r.points[0], r.points.at(-1)) }) : "", c = r.pointsOf(r.defaultValue).join();
	return e`
    ${r.inputs ? e`<div class="tools">
            ${r.points.map((n, i) => e`<input
                  part="input"
                  aria-label=${r.thumbName(i)}
                  type=${r.type === "date" ? "date" : r.type === "time" ? "time" : "text"}
                  inputmode=${r.type === "number" && !r.stopList.length ? "decimal" : t}
                  .value=${String(r.externalOf(r.points)[i] ?? "")}
                  ?disabled=${r.disabled}
                  ?readonly=${r.readOnly}
                  @change=${(e) => r.onEntry(e, i)}
                />`)}
          </div>` : t}
    ${r.keyboardAlternatives ? e`<div class="tools">
            ${r.points.map((n, i) => [
		a("−", () => r.nudge(i, -1), { name: r.text("rangeSliderDecrease", { name: r.thumbName(i) }) }),
		e`<span>${r.thumbText(i)}</span>`,
		a("+", () => r.nudge(i, 1), { name: r.text("rangeSliderIncrease", { name: r.thumbName(i) }) }),
		r.allowRemove && r.points.length > 2 ? a(r.text("rangeSliderRemove"), () => r.removeThumb(i)) : t
	])}
          </div>` : t}
    ${i.length ? e`<div class="tools" part="presets">
            ${i.map((e) => a(e.label, () => {
		r.touch(), r.applyValue(e.value, "preset");
	}, { pressed: r.externalOf(r.pointsOf(e.value)).join() === o }))}
          </div>` : t}
    ${r.chip && r.points.join() !== c ? e`<div class="tools">
            <button
              type="button"
              class="chip"
              part="chip"
              aria-label=${`${r.text("rangeSliderRemove")}: ${r.describe()}`}
              @click=${() => r.reset()}
            >
              ${r.chipTemplate ? r.chipTemplate(r.describe()) : `${r.label || r.text("rangeSliderFilter")}: ${r.describe()}`}
              ✕
            </button>
          </div>` : t}
    ${s ? e`<div part="results">${s}</div>` : t}
    ${r.brush ? e`<div class="tools">
            ${a("Zoom to selection", () => {
		let e = r.externalOf(r.points);
		r.zoomTo(e[0] ?? null, e.at(-1) ?? null);
	})}
            ${a("Zoom out", () => r.zoomOut())}
          </div>` : t}
    ${r.resetButton || r.clearButton || r.apply ? e`<div class="tools" part="actions">
            ${r.resetButton ? a(r.text("rangeSliderReset"), () => r.reset()) : t}
            ${r.clearButton ? a(r.text("rangeSliderClear"), () => r.clear()) : t}
            ${r.apply ? a(r.busy ? r.text("rangeSliderLoading") : r.text("rangeSliderApply"), () => void r.submit()) : t}
          </div>` : t}
  `;
}
export { n as render };
