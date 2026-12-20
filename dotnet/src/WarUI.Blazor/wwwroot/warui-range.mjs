import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { l as n, n as r, r as i, s as a } from "./warui-month-year-picker-range-points.mjs";
import { i as o } from "./warui-month-year-picker-model-fiscal.mjs";
// packages/components/dist/components/month-year-picker/features/range-host.js
var s = (e) => e;
// packages/components/dist/components/month-year-picker/features/range-panel.js
function c(e, t, n, r, i, o, s) {
	let { startIdx: c, endIdx: l, idx: u, disabled: f } = d(n, e, t, o), h = "";
	if (c !== null && l !== null) u === c && u === l ? h = "single" : u === c ? h = "start" : u === l ? h = "end" : u > c && u < l && (h = "in-range");
	else if (c !== null && l === null) u === c ? h = "start" : !t._draftRange && e.allowOpenEnd && u > c && (h = "in-range");
	else if (c === null && l !== null) {
		let n = i ? a(i, e.granularity) : -1e400;
		u === l ? h = "end" : !t._draftRange && e.allowOpenStart && u < l && u >= n && (h = "in-range");
	}
	let g = !1;
	if (s?.start && s.end) {
		let t = a(s.start, e.granularity), n = a(s.end, e.granularity);
		g = u >= t && u <= n;
	}
	let { classes: _, key: v, reverseHint: y, isEndpoint: b } = p(t, e, u, h, n, g);
	return m(_, v, h, g, y, b, f, e, t, n, r);
}
function l(t, n, r, i, a) {
	return e`
  <div class="myp-header" part="header">
    <button
      type="button"
      class="myp-nav-btn"
      data-nav="prev"
      data-panel-nav=${String(n)}
      aria-label="Previous"
      ?disabled=${i}
      @click=${() => t._handlePanelNav(n, -1)}
    >
      &lsaquo;
    </button>
    <span class="myp-header-title">${r}</span>
    <button
      type="button"
      class="myp-nav-btn"
      data-nav="next"
      data-panel-nav=${String(n)}
      aria-label="Next"
      ?disabled=${a}
      @click=${() => t._handlePanelNav(n, 1)}
    >
      &rsaquo;
    </button>
  </div>
  `;
}
function u(t, n) {
	let { self: r, isYear: i, panelStart: a, perPage: o, title: s, points: u, activeRange: d, previewRange: p } = h(t, n), { minPoint: m } = r._rangeBoundsPoints(), { prevDisabled: g, nextDisabled: _, cols: v } = f(i, r, a, o);
	return e`
    <div class="myp-panel" data-panel=${String(n)}>
      ${l(r, n, s, g, _)}
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        data-cols=${String(v)}
        data-drag=${t.dragSelection ? "true" : "false"}
        @keydown=${(e) => r._handleRangeGridKeyDown(e, n)}
        @mouseleave=${() => {
		r._dragging || r._setHoverPoint(null);
	}}
      >
        ${u.map(({ label: e, pt: n }) => c(t, r, n, e, m, d, p))}
      </div>
    </div>
  `;
}
function d(e, t, n, r) {
	let i = a(e, t.granularity), o = n._isRangePointDisabled(e);
	return {
		startIdx: r?.start ? a(r.start, t.granularity) : null,
		endIdx: r?.end ? a(r.end, t.granularity) : null,
		idx: i,
		disabled: o
	};
}
function f(e, t, n, r) {
	let i = e ? 4 : t._gridColumns();
	return {
		prevDisabled: e ? !t._canNavigateToYearRange(n - r, n - 1) : !t._canNavigateToYear(n - 1),
		nextDisabled: e ? !t._canNavigateToYearRange(n + r, n + r * 2 - 1) : !t._canNavigateToYear(n + 1),
		cols: i
	};
}
function p(e, t, n, r, o, s) {
	let c = !!(e._draftRange?.start && e._draftRange.end === null && t.reverseSelection === "reject" && n < a(e._draftRange.start, t.granularity)), l = r === "start" || r === "end" || r === "single", u = i(o, t.granularity);
	return {
		classes: s ? `myp-cell ${t.previewClass}` : "myp-cell",
		key: u,
		reverseHint: c,
		isEndpoint: l
	};
}
function m(n, r, i, a, o, s, c, l, u, d, f) {
	return e`
            <button
              type="button"
              class=${n}
              part="cell"
              role="gridcell"
              data-range-key=${r}
              data-range-state=${i || t}
              data-range-preview=${a ? "true" : "false"}
              data-reverse-hint=${o ? "true" : "false"}
              aria-selected=${s ? "true" : "false"}
              aria-disabled=${c ? "true" : "false"}
              @click=${() => {
		l.dragSelection || u._handleRangeCellPick(d);
	}}
              @mouseenter=${() => u._handleRangePointerEnter(d)}
              @focus=${() => {
		u._focusedRangePoint = d, u._setHoverPoint(d);
	}}
              @pointerdown=${() => u._handleRangePointerDown(d)}
              @pointerenter=${() => u._handleRangePointerEnter(d)}
              @pointerup=${() => u._handleRangePointerUp(d)}
            >
              <span class="myp-cell-label">${f}</span>
            </button>
          `;
}
function h(e, t) {
	let n = s(e), r = e.granularity === "year", i = Math.max(1, e.yearsPerPage), a = r ? t === 0 ? n._pageStartYear : n._rightPageStartYear : t === 0 ? e.viewYear : n._rightPanelYear, c = r ? `${a}–${a + i - 1}` : String(a), l = n._draftRange ?? n._activeRange(), u = e.rangeHoverPreview && n._draftRange?.start && n._draftRange.end === null && n._hoverPoint ? n._computePreviewRange(n._draftRange.start, n._hoverPoint) : null;
	return {
		self: n,
		isYear: r,
		panelStart: a,
		perPage: i,
		title: c,
		points: r ? Array.from({ length: i }, (e, t) => ({
			label: String(a + t),
			pt: {
				year: a + t,
				month: 1
			}
		})) : o.map((e, t) => ({
			label: e,
			pt: {
				year: a,
				month: t + 1
			}
		})),
		activeRange: l,
		previewRange: u
	};
}
// packages/components/dist/components/month-year-picker/features/range.js
function g(n) {
	let { refDate: r, self: i, effectivePanels: a, spanText: o, limitState: s } = v(n);
	return e`
    ${_(n, r, i)}
    ${y(n, i)}
    <div
      class="myp-panels"
      data-panels=${String(a)}
      @pointerup=${(e) => {
		i._dragging && e.target === e.currentTarget && i._handleRangePointerUp(null);
	}}
    >
      ${u(n, 0)}
      ${a === 2 ? u(n, 1) : t}
    </div>
    ${n.showSpanLength && o ? e`
            <div class="myp-range-bar">
              <span class="myp-span-indicator" data-limit-state=${s}>
                ${o}
              </span>
            </div>
          ` : t}
    <div class="sr-only" role="status" aria-live="polite">
      ${i._liveAnnouncement}
    </div>
  `;
}
function _(r, i, a) {
	return r.presets && r.presets.length > 0 ? e`
            <div class="myp-presets" role="group" aria-label="Range presets">
              ${r.presets.map((t) => {
		let o = t.resolve(i), s = n(a._activeRange(), o, r.granularity);
		return e`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-preset-id=${t.id}
                    aria-pressed=${s ? "true" : "false"}
                    @click=${() => r.applyPreset(t.id)}
                  >
                    ${t.label}
                  </button>
                `;
	})}
            </div>
          ` : t;
}
function v(e) {
	let t = s(e), n = t._draftRange ?? t._activeRange(), i = (e.rangeHoverPreview && t._draftRange?.start && t._draftRange.end === null && t._hoverPoint ? t._computePreviewRange(t._draftRange.start, t._hoverPoint) : null) ?? n, a = i ? r(i, e.granularity) : null, o = "ok";
	a !== null && (e.minSpan !== null && a < e.minSpan ? o = "under-min" : e.maxSpan !== null && a > e.maxSpan && (o = "over-max"));
	let c = a === null ? "" : e.formatSpanLength ? e.formatSpanLength(a, e.granularity, o) : `${a} ${e.granularity === "year" ? a === 1 ? "year" : "years" : a === 1 ? "month" : "months"}`;
	return {
		refDate: e.presetReferenceDate ?? t._now(),
		self: t,
		effectivePanels: e.panels === 2 && (!e.responsivePanels || t.hostWidth === 0 || t.hostWidth >= 560) ? 2 : 1,
		spanText: c,
		limitState: o
	};
}
function y(n, r) {
	return n.showInputs ? e`
            <div class="myp-range-inputs">
              <input
                type="text"
                class="myp-range-input"
                data-range-input="start"
                aria-label="Range start"
                aria-invalid=${r._rangeStartError ? "true" : "false"}
                placeholder=${n.inputFormat}
                .value=${r._rangeStartInput}
                @input=${(e) => {
		r._rangeStartInput = e.target.value, r._rangeStartError = "";
	}}
                @blur=${() => r._handleRangeInputCommit("start")}
                @keydown=${(e) => {
		e.key === "Enter" && r._handleRangeInputCommit("start");
	}}
              />
              <span>–</span>
              <input
                type="text"
                class="myp-range-input"
                data-range-input="end"
                aria-label="Range end"
                aria-invalid=${r._rangeEndError ? "true" : "false"}
                placeholder=${n.inputFormat}
                .value=${r._rangeEndInput}
                @input=${(e) => {
		r._rangeEndInput = e.target.value, r._rangeEndError = "";
	}}
                @blur=${() => r._handleRangeInputCommit("end")}
                @keydown=${(e) => {
		e.key === "Enter" && r._handleRangeInputCommit("end");
	}}
              />
            </div>
          ` : t;
}
export { g as render };
