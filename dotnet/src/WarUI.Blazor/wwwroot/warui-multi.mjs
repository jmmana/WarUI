import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n, n as r, r as i, u as a } from "./warui-month-year-picker-multi-lists.mjs";
import { i as o } from "./warui-month-year-picker-model-fiscal.mjs";
// packages/components/dist/components/month-year-picker/features/multi-host.js
var s = (e) => e;
// packages/components/dist/components/month-year-picker/features/multi-popup-grid.js
function c(n, r, i, c) {
	let l = s(n), u = a(i, n.granularity), d = r.selectedKeys.has(u), f = l._isMultiItemDateDisabled(i), p = r.lockedKeys.has(u), m = !d && !f && r.atMaxBlock, h = r.isYear ? String(i.year) : o[(i.month ?? 1) - 1] ?? "";
	return e`
    <button
      type="button"
      class="myp-cell"
      part="cell"
      role="gridcell"
      tabindex=${c === l._multiFocusedIdx ? "0" : "-1"}
      data-multi-key=${u}
      data-limit-disabled=${m ? "true" : "false"}
      data-locked=${p ? "true" : "false"}
      aria-selected=${d ? "true" : "false"}
      aria-disabled=${f || m ? "true" : "false"}
      @click=${(e) => l._handleMultiCellClick(i, e)}
    >
      <span class="myp-cell-label">${h}</span>
      ${d ? e`<span class="myp-cell-check" aria-hidden="true">✓</span>` : t}
    </button>
  `;
}
function l(t, n) {
	let r = s(t), i = n.isYear ? 4 : r._gridColumns();
	return e`
    <div
      class="myp-grid"
      part="grid"
      role="grid"
      aria-multiselectable="true"
      data-cols=${String(i)}
      @keydown=${(e) => r._handleMultiGridKeyDown(e)}
    >
      ${n.items.map((e, r) => c(t, n, e, r))}
    </div>
  `;
}
// packages/components/dist/components/month-year-picker/features/multi-popup-state.js
function u(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.year, (t.get(n.year) ?? 0) + 1);
	return Array.from(t.entries()).sort((e, t) => e[0] - t[0]);
}
function d(e, t) {
	let n = s(e), r = n._visibleMultiItems().filter((e) => !n._isMultiItemDateDisabled(e)), i = r.filter((n) => t.has(a(n, e.granularity))).length;
	return i === 0 ? "false" : i === r.length ? "true" : "mixed";
}
function f(e) {
	let t = s(e), n = t._workingMultiList(), r = new Set(n.map((t) => a(t, e.granularity)));
	return {
		items: t._visibleMultiItems(),
		selectedKeys: r,
		lockedKeys: t._lockedKeys(),
		atMaxBlock: e.maxSelections !== null && e.maxBehavior === "block" && n.length >= e.maxSelections,
		isYear: e.granularity === "year",
		perPage: Math.max(1, e.yearsPerPage),
		clearDisabled: n.length === 0 || e.minSelections !== null && e.minEnforcement === "prevent-deselect" && e.minSelections > 0,
		selectAllState: d(e, r),
		counterText: e.counterTemplate.replace("{count}", String(n.length)),
		yearEntries: u(n),
		working: n
	};
}
// packages/components/dist/components/month-year-picker/features/multi-popup.js
function p(n) {
	let r = s(n);
	return !n.multiPresets || n.multiPresets.length === 0 ? t : e`
    <div class="myp-presets" role="group" aria-label="Selection presets">
      ${n.multiPresets.map((t) => e`
          <button
            type="button"
            class="myp-preset-btn"
            data-multi-preset=${t.id}
            aria-pressed=${r._multiActivePresetId === t.id ? "true" : "false"}
            @click=${() => n.applyMultiPreset(t.id)}
          >
            ${t.label}
          </button>
        `)}
    </div>
  `;
}
function m(t, n) {
	let r = s(t), { isYear: i, perPage: a } = n, o = i ? `${r._pageStartYear}–${r._pageStartYear + a - 1}` : String(t.viewYear), c = (e) => {
		i ? r._pageStartYear += e * a : t.viewYear += e, r._emit("war-navigate", {
			viewYear: t.viewYear,
			pageStartYear: r._pageStartYear
		});
	};
	return e`
    <div class="myp-header" part="header">
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="prev"
        aria-label="Previous"
        @click=${() => c(-1)}
      >
        &lsaquo;
      </button>
      <span class="myp-header-title">${o}</span>
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="next"
        aria-label="Next"
        @click=${() => c(1)}
      >
        &rsaquo;
      </button>
    </div>
  `;
}
function h(n, r, i) {
	return !n.clearable || n.clearButtonPlacement !== r ? t : e`
    <button
      type="button"
      class="myp-preset-btn"
      data-action="clear-multi"
      ?disabled=${i}
      @click=${() => n.clearSelection()}
    >
      Clear all
    </button>
  `;
}
function g(n, r) {
	return n.showSelectAll || n.clearable && n.clearButtonPlacement === "header" ? e`
    <div class="myp-bulk-bar">
      ${n.showSelectAll ? e`
              <button
                type="button"
                class="myp-preset-btn"
                data-action="select-all"
                role="checkbox"
                aria-checked=${r.selectAllState}
                @click=${() => n.selectAll()}
              >
                Select all
              </button>
            ` : t}
      ${h(n, "header", r.clearDisabled)}
    </div>
  ` : t;
}
function _(n, i) {
	if (!n.showPeriodShortcuts || i.isYear) return t;
	let a = s(n), o = n.periodShortcuts ?? r(n.fiscalYearStartMonth);
	return e`
    <div class="myp-shortcuts-bar" role="group" aria-label="Period shortcuts">
      ${o.map((t) => e`
          <button
            type="button"
            class="myp-preset-btn"
            data-shortcut-id=${t.id}
            @click=${() => a._togglePeriodShortcut(t)}
          >
            ${t.label}
          </button>
        `)}
    </div>
  `;
}
function v(n, r) {
	if (!n.showYearSelectionBadges || r.yearEntries.length === 0) return t;
	let i = s(n), a = (e) => {
		n.viewYear = e, i._emit("war-navigate", {
			viewYear: n.viewYear,
			pageStartYear: i._pageStartYear
		});
	};
	return e`
    <div class="myp-year-badges" role="group" aria-label="Selected years">
      ${r.yearEntries.map(([t, n]) => e`
          <button
            type="button"
            class="myp-year-badge-btn"
            data-year-badge=${String(t)}
            @click=${() => a(t)}
          >
            ${t} (${n})
          </button>
        `)}
    </div>
  `;
}
function y(n) {
	return n.commitMode === "apply" ? e`
    <div>
      <button
        type="button"
        class="myp-preset-btn"
        data-action="cancel-draft"
        @click=${() => n.cancelDraft()}
      >
        Cancel
      </button>
      <button
        type="button"
        class="myp-preset-btn"
        data-action="apply-draft"
        @click=${() => n.applyDraft()}
      >
        Apply
      </button>
    </div>
  ` : t;
}
function b(n, r) {
	let i = n.clearable && n.clearButtonPlacement === "footer";
	return n.showCounter || n.commitMode === "apply" || i ? e`
    <div class="myp-footer">
      ${n.showCounter ? e`<span class="myp-counter">${r.counterText}</span>` : t}
      ${h(n, "footer", r.clearDisabled)}
      ${y(n)}
    </div>
  ` : t;
}
function x(t) {
	let n = f(t);
	return e`
    ${p(t)} ${m(t, n)}
    ${g(t, n)} ${_(t, n)}
    ${v(t, n)} ${l(t, n)}
    ${b(t, n)}
    <div class="sr-only" role="status" aria-live="polite">
      ${s(t)._liveAnnouncement}
    </div>
  `;
}
// packages/components/dist/components/month-year-picker/features/multi.js
function S(t) {
	let { items: n, self: r, summaryText: i, visibleChips: a, includeYear: o, overflowCount: s, showClearBtn: c, clearDisabled: l } = E(t);
	return e`
    <div
      class="myp-control"
      part="control"
      tabindex="0"
      role="combobox"
      aria-label=${`${t.label || "Month and year picker"} (${n.length} selected)`}
      aria-expanded=${t.open ? "true" : "false"}
      @click=${(e) => {
		e.target.closest("button") || t.disabled || t.readOnly || t.open || t.show();
	}}
      @keydown=${w(t, n, r)}
    >
      ${T(t, i, n, a, o, r, s)}
      ${C(c, l, t)}
      <button
        type="button"
        class="myp-icon-btn"
        data-action="toggle"
        aria-label=${t.open ? "Close picker" : "Open picker"}
        ?disabled=${t.disabled || t.readOnly}
        @click=${() => {
		t.open ? t.hide("toggle") : t.show();
	}}
      >
        ▾
      </button>
    </div>
  `;
}
function C(n, r, i) {
	return n ? e`
              <button
                type="button"
                class="myp-icon-btn"
                data-action="clear-multi"
                aria-label="Clear all"
                ?disabled=${r}
                @click=${() => i.clearSelection()}
              >
                &times;
              </button>
            ` : t;
}
function w(e, t, n) {
	return (r) => {
		if (r.key === "Backspace" && e.backspaceRemoves && t.length > 0) {
			r.preventDefault();
			let e = t[t.length - 1];
			e && n._handleChipDismiss(e);
		} else (r.key === "Enter" || r.key === "ArrowDown") && (r.preventDefault(), e.open || e.show());
	};
}
function T(n, r, i, a, o, s, c) {
	return n.displayMode === "summary" ? e`<span class="myp-summary">${r}</span>` : e`
              <div
                class="myp-chips"
                data-fixed-height=${n.displayMode === "chips-with-overflow" ? "true" : "false"}
              >
                ${i.length === 0 ? e`<span class="myp-summary">${n.placeholder}</span>` : D(a, n, o, s)}
                ${c > 0 ? e`
                        <span class="myp-overflow-badge"
                          >+${c}</span
                        >
                      ` : t}
              </div>
            `;
}
function E(e) {
	let t = s(e), n = t._activeMultiList(), r = new Set(n.map((e) => e.year)).size > 1, i = e.clearable && e.clearButtonPlacement === "input" && n.length > 0 && !e.disabled && !e.readOnly, a = e.minSelections !== null && e.minEnforcement === "prevent-deselect" && e.minSelections > 0, o = e.summaryTemplate.replace("{count}", String(n.length)), c = e.displayMode === "chips-with-overflow" ? n.slice(0, Math.max(0, e.maxVisibleChips)) : n;
	return {
		items: n,
		self: t,
		summaryText: o,
		visibleChips: c,
		includeYear: r,
		overflowCount: e.displayMode === "chips-with-overflow" ? Math.max(0, n.length - c.length) : 0,
		showClearBtn: i,
		clearDisabled: a
	};
}
function D(r, o, s, c) {
	return r.map((r) => {
		let l = n(r, o.granularity, s, o.monthFormat, o.locale, o.formatChip), u = i(r, o.granularity, o.locale), d = c._isMultiItemLocked(r);
		return e`
                          <span
                            class="myp-chip"
                            data-variant=${o.chipVariant}
                            data-multi-key=${a(r, o.granularity)}
                            aria-label=${u}
                          >
                            <span>${l}</span>
                            ${o.chipRemovable && !d ? e`
                                    <button
                                      type="button"
                                      class="myp-chip-remove"
                                      aria-label=${`Remove ${u}`}
                                      @click=${(e) => {
			e.stopPropagation(), c._handleChipDismiss(r);
		}}
                                    >
                                      &times;
                                    </button>
                                  ` : t}
                          </span>
                        `;
	});
}
function O(e, t) {
	return t === "control" ? S(e) : x(e);
}
export { O as render };
