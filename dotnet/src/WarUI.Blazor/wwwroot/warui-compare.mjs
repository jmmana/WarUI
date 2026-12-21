import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/date-time-picker/features/compare.js
var n = (e) => e, r = [
	"previous-period",
	"previous-year",
	"weekday-aligned",
	"week-aligned-year",
	"custom"
];
function i(r) {
	let i = n(r).comparisonRange;
	return !i || r.comparisonInputLayout === "hidden" ? t : e`<div
    part="comparison-text"
    data-layout=${r.comparisonInputLayout ?? "inline"}
  >
    <span part="comparison-label"
      >${r.comparisonLabel ?? "Compared with"}</span
    >
    ${i.start}${r.comparisonSeparator ?? " – "}${i.end}
  </div>`;
}
function a(i) {
	let a = n(i), o = a.getComparisonRange(), s = i.compareMode ?? "previous-period";
	return e`<select
        part="compare-mode"
        aria-label="Comparison mode"
        @change=${(e) => {
		i.compareMode = e.target.value, a.emitCombined("mode");
	}}
      >
        ${r.map((t) => e`<option value=${t} ?selected=${t === s}>
              ${t}
            </option>`)}
      </select>
      ${s === "custom" ? e`<input
              part="compare-input"
              aria-label="Comparison range"
              .value=${i.compareValue ? `${a.formatDay(i.compareValue.start)}${i.rangeSeparator ?? " – "}${a.formatDay(i.compareValue.end)}` : ""}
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
      >`;
}
function o(r) {
	let i = n(r);
	return e`<div part="compare">
    <label
      ><input
        type="checkbox"
        part="compare-toggle"
        .checked=${!!r.compareEnabled}
        @change=${(e) => {
		r.compareEnabled = e.target.checked, i.emitCombined("toggle");
	}}
      />
      Compare</label
    >
    ${r.compareEnabled ? a(r) : t}
  </div>`;
}
function s(t) {
	let r = n(t);
	return e`<ul part="range-list" aria-label="Ranges">
    ${(t.ranges ?? []).map((t, n) => e`<li part="range-item" data-index=${n}>
          <span
            >${t.label ?? `${r.formatDay(t.start)} – ${r.formatDay(t.end)}`}</span
          >
          <button
            type="button"
            part="range-up"
            aria-label="Move up"
            ?disabled=${n === 0}
            @click=${() => r.moveRange(n, n - 1)}
          >
            ↑
          </button>
          <button
            type="button"
            part="range-remove"
            aria-label=${`Remove range ${n + 1}`}
            @click=${() => r.removeRange(n)}
          >
            ×
          </button>
        </li>`)}
  </ul>`;
}
function c(r, a) {
	let c = n(r);
	return a === "comparison" ? i(r) : r.selection === "range" ? e`${r.showCompareToggle || r.compareEnabled ? o(r) : t}${r.multipleRanges || r.ranges?.length ? s(r) : t}${r.combinedApply ? e`<div part="combined-actions">
          <button
            type="button"
            part="combined-apply"
            @click=${() => c.applyCombined()}
          >
            Apply
          </button>
          <button
            type="button"
            part="combined-cancel"
            @click=${() => c.cancelCombined()}
          >
            Cancel
          </button>
        </div>` : t}` : t;
}
export { c as render };
