import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/date-time-picker/features/compare.js
var n = (e) => e;
function r(r, i) {
	let a = n(r);
	if (i === "comparison") {
		let n = a.comparisonRange;
		return !n || r.comparisonInputLayout === "hidden" ? t : e`<div
      part="comparison-text"
      data-layout=${r.comparisonInputLayout ?? "inline"}
    >
      <span part="comparison-label"
        >${r.comparisonLabel ?? "Compared with"}</span
      >
      ${n.start}${r.comparisonSeparator ?? " – "}${n.end}
    </div>`;
	}
	if (r.selection !== "range") return t;
	let o = a.getComparisonRange(), s = r.compareMode ?? "previous-period";
	return e`${r.showCompareToggle || r.compareEnabled ? e`<div part="compare">
          <label
            ><input
              type="checkbox"
              part="compare-toggle"
              .checked=${!!r.compareEnabled}
              @change=${(e) => {
		r.compareEnabled = e.target.checked, a.emitCombined("toggle");
	}}
            />
            Compare</label
          >
          ${r.compareEnabled ? e`<select
                    part="compare-mode"
                    aria-label="Comparison mode"
                    @change=${(e) => {
		r.compareMode = e.target.value, a.emitCombined("mode");
	}}
                  >
                    ${[
		"previous-period",
		"previous-year",
		"weekday-aligned",
		"week-aligned-year",
		"custom"
	].map((t) => e`<option value=${t} ?selected=${t === s}>
                          ${t}
                        </option>`)}
                  </select>
                  ${s === "custom" ? e`<input
                          part="compare-input"
                          aria-label="Comparison range"
                          .value=${r.compareValue ? `${a.formatDay(r.compareValue.start)}${r.rangeSeparator ?? " – "}${a.formatDay(r.compareValue.end)}` : ""}
                          @change=${(e) => {
		a.handleCommitCompareText(e.target.value);
	}}
                        />` : t}
                  <span part="compare-legend">
                    <i part="legend-primary"></i> Selected
                    <i part="legend-comparison"></i>
                    ${o ? `${a.formatDay(o.start)} – ${a.formatDay(o.end)}` : "Comparison"}
                  </span>
                  <span part="compare-summary"
                    >${a.getComparisonSummary() ?? ""}</span
                  >` : t}
        </div>` : t}${r.multipleRanges || r.ranges?.length ? e`<ul part="range-list" aria-label="Ranges">
          ${(r.ranges ?? []).map((t, n) => e`<li part="range-item" data-index=${n}>
                <span
                  >${t.label ?? `${a.formatDay(t.start)} – ${a.formatDay(t.end)}`}</span
                >
                <button
                  type="button"
                  part="range-up"
                  aria-label="Move up"
                  ?disabled=${n === 0}
                  @click=${() => a.moveRange(n, n - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  part="range-remove"
                  aria-label=${`Remove range ${n + 1}`}
                  @click=${() => a.removeRange(n)}
                >
                  ×
                </button>
              </li>`)}
        </ul>` : t}${r.combinedApply ? e`<div part="combined-actions">
          <button
            type="button"
            part="combined-apply"
            @click=${() => a.applyCombined()}
          >
            Apply
          </button>
          <button
            type="button"
            part="combined-cancel"
            @click=${() => a.cancelCombined()}
          >
            Cancel
          </button>
        </div>` : t}`;
}
export { r as render };
