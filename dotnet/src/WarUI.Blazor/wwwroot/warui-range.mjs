import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n } from "./warui-month-year-picker-model.mjs";
import { d as r, i, l as a, n as o } from "./warui-month-year-picker-range.mjs";
// packages/components/dist/components/month-year-picker/features/range.js
var s = (e) => e;
function c(r, o) {
	let c = s(r), l = r.granularity === "year", u = Math.max(1, r.yearsPerPage), d = l ? o === 0 ? c._pageStartYear : c._rightPageStartYear : o === 0 ? r.viewYear : c._rightPanelYear, f = l ? `${d}–${d + u - 1}` : String(d), p = c._draftRange ?? c._activeRange(), m = r.rangeHoverPreview && c._draftRange?.start && c._draftRange.end === null && c._hoverPoint ? c._computePreviewRange(c._draftRange.start, c._hoverPoint) : null, h = l ? Array.from({ length: u }, (e, t) => ({
		label: String(d + t),
		pt: {
			year: d + t,
			month: 1
		}
	})) : n.map((e, t) => ({
		label: e,
		pt: {
			year: d,
			month: t + 1
		}
	})), { minPoint: g } = c._rangeBoundsPoints(), _ = l ? 4 : c._gridColumns(), v = l ? !c._canNavigateToYearRange(d - u, d - 1) : !c._canNavigateToYear(d - 1), y = l ? !c._canNavigateToYearRange(d + u, d + u * 2 - 1) : !c._canNavigateToYear(d + 1);
	return e`
    <div class="myp-panel" data-panel=${String(o)}>
      <div class="myp-header" part="header">
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="prev"
          data-panel-nav=${String(o)}
          aria-label="Previous"
          ?disabled=${v}
          @click=${() => c._handlePanelNav(o, -1)}
        >
          &lsaquo;
        </button>
        <span class="myp-header-title">${f}</span>
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="next"
          data-panel-nav=${String(o)}
          aria-label="Next"
          ?disabled=${y}
          @click=${() => c._handlePanelNav(o, 1)}
        >
          &rsaquo;
        </button>
      </div>
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        data-cols=${String(_)}
        data-drag=${r.dragSelection ? "true" : "false"}
        @keydown=${(e) => c._handleRangeGridKeyDown(e, o)}
        @mouseleave=${() => {
		c._dragging || c._setHoverPoint(null);
	}}
      >
        ${h.map(({ label: n, pt: o }) => {
		let s = a(o, r.granularity), l = c._isRangePointDisabled(o), u = p?.start ? a(p.start, r.granularity) : null, d = p?.end ? a(p.end, r.granularity) : null, f = "";
		if (u !== null && d !== null) s === u && s === d ? f = "single" : s === u ? f = "start" : s === d ? f = "end" : s > u && s < d && (f = "in-range");
		else if (u !== null && d === null) s === u ? f = "start" : !c._draftRange && r.allowOpenEnd && s > u && (f = "in-range");
		else if (u === null && d !== null) {
			let e = g ? a(g, r.granularity) : -1e400;
			s === d ? f = "end" : !c._draftRange && r.allowOpenStart && s < d && s >= e && (f = "in-range");
		}
		let h = !1;
		if (m?.start && m.end) {
			let e = a(m.start, r.granularity), t = a(m.end, r.granularity);
			h = s >= e && s <= t;
		}
		let _ = !!(c._draftRange?.start && c._draftRange.end === null && r.reverseSelection === "reject" && s < a(c._draftRange.start, r.granularity)), v = f === "start" || f === "end" || f === "single", y = i(o, r.granularity), b = h ? `myp-cell ${r.previewClass}` : "myp-cell";
		return e`
            <button
              type="button"
              class=${b}
              part="cell"
              role="gridcell"
              data-range-key=${y}
              data-range-state=${f || t}
              data-range-preview=${h ? "true" : "false"}
              data-reverse-hint=${_ ? "true" : "false"}
              aria-selected=${v ? "true" : "false"}
              aria-disabled=${l ? "true" : "false"}
              @click=${() => {
			r.dragSelection || c._handleRangeCellPick(o);
		}}
              @mouseenter=${() => c._handleRangePointerEnter(o)}
              @focus=${() => {
			c._focusedRangePoint = o, c._setHoverPoint(o);
		}}
              @pointerdown=${() => c._handleRangePointerDown(o)}
              @pointerenter=${() => c._handleRangePointerEnter(o)}
              @pointerup=${() => c._handleRangePointerUp(o)}
            >
              <span class="myp-cell-label">${n}</span>
            </button>
          `;
	})}
      </div>
    </div>
  `;
}
function l(n) {
	let i = s(n), a = i._draftRange ?? i._activeRange(), l = (n.rangeHoverPreview && i._draftRange?.start && i._draftRange.end === null && i._hoverPoint ? i._computePreviewRange(i._draftRange.start, i._hoverPoint) : null) ?? a, u = l ? o(l, n.granularity) : null, d = "ok";
	u !== null && (n.minSpan !== null && u < n.minSpan ? d = "under-min" : n.maxSpan !== null && u > n.maxSpan && (d = "over-max"));
	let f = u === null ? "" : n.formatSpanLength ? n.formatSpanLength(u, n.granularity, d) : `${u} ${n.granularity === "year" ? u === 1 ? "year" : "years" : u === 1 ? "month" : "months"}`, p = n.presetReferenceDate ?? i._now(), m = n.panels === 2 && (!n.responsivePanels || i.hostWidth === 0 || i.hostWidth >= 560) ? 2 : 1;
	return e`
    ${n.presets && n.presets.length > 0 ? e`
            <div class="myp-presets" role="group" aria-label="Range presets">
              ${n.presets.map((t) => {
		let a = t.resolve(p), o = r(i._activeRange(), a, n.granularity);
		return e`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-preset-id=${t.id}
                    aria-pressed=${o ? "true" : "false"}
                    @click=${() => n.applyPreset(t.id)}
                  >
                    ${t.label}
                  </button>
                `;
	})}
            </div>
          ` : t}
    ${n.showInputs ? e`
            <div class="myp-range-inputs">
              <input
                type="text"
                class="myp-range-input"
                data-range-input="start"
                aria-label="Range start"
                aria-invalid=${i._rangeStartError ? "true" : "false"}
                placeholder=${n.inputFormat}
                .value=${i._rangeStartInput}
                @input=${(e) => {
		i._rangeStartInput = e.target.value, i._rangeStartError = "";
	}}
                @blur=${() => i._handleRangeInputCommit("start")}
                @keydown=${(e) => {
		e.key === "Enter" && i._handleRangeInputCommit("start");
	}}
              />
              <span>–</span>
              <input
                type="text"
                class="myp-range-input"
                data-range-input="end"
                aria-label="Range end"
                aria-invalid=${i._rangeEndError ? "true" : "false"}
                placeholder=${n.inputFormat}
                .value=${i._rangeEndInput}
                @input=${(e) => {
		i._rangeEndInput = e.target.value, i._rangeEndError = "";
	}}
                @blur=${() => i._handleRangeInputCommit("end")}
                @keydown=${(e) => {
		e.key === "Enter" && i._handleRangeInputCommit("end");
	}}
              />
            </div>
          ` : t}
    <div
      class="myp-panels"
      data-panels=${String(m)}
      @pointerup=${(e) => {
		i._dragging && e.target === e.currentTarget && i._handleRangePointerUp(null);
	}}
    >
      ${c(n, 0)}
      ${m === 2 ? c(n, 1) : t}
    </div>
    ${n.showSpanLength && f ? e`
            <div class="myp-range-bar">
              <span class="myp-span-indicator" data-limit-state=${d}>
                ${f}
              </span>
            </div>
          ` : t}
    <div class="sr-only" role="status" aria-live="polite">
      ${i._liveAnnouncement}
    </div>
  `;
}
export { l as render };
