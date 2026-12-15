import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n } from "./warui-month-year-picker-model.mjs";
import { c as r, i, n as a, r as o } from "./warui-month-year-picker-multi.mjs";
// packages/components/dist/components/month-year-picker/features/multi.js
var s = (e) => e;
function c(n) {
	let a = s(n), c = a._activeMultiList(), l = new Set(c.map((e) => e.year)).size > 1, u = n.clearable && n.clearButtonPlacement === "input" && c.length > 0 && !n.disabled && !n.readOnly, d = n.minSelections !== null && n.minEnforcement === "prevent-deselect" && n.minSelections > 0, f = n.summaryTemplate.replace("{count}", String(c.length)), p = n.displayMode === "chips-with-overflow" ? c.slice(0, Math.max(0, n.maxVisibleChips)) : c, m = n.displayMode === "chips-with-overflow" ? Math.max(0, c.length - p.length) : 0;
	return e`
    <div
      class="myp-control"
      part="control"
      tabindex="0"
      role="combobox"
      aria-label=${`${n.label || "Month and year picker"} (${c.length} selected)`}
      aria-expanded=${n.open ? "true" : "false"}
      @click=${(e) => {
		e.target.closest("button") || n.disabled || n.readOnly || n.open || n.show();
	}}
      @keydown=${(e) => {
		if (e.key === "Backspace" && n.backspaceRemoves && c.length > 0) {
			e.preventDefault();
			let t = c[c.length - 1];
			t && a._handleChipDismiss(t);
		} else (e.key === "Enter" || e.key === "ArrowDown") && (e.preventDefault(), n.open || n.show());
	}}
    >
      ${n.displayMode === "summary" ? e`<span class="myp-summary">${f}</span>` : e`
              <div
                class="myp-chips"
                data-fixed-height=${n.displayMode === "chips-with-overflow" ? "true" : "false"}
              >
                ${c.length === 0 ? e`<span class="myp-summary">${n.placeholder}</span>` : p.map((s) => {
		let c = i(s, n.granularity, l, n.monthFormat, n.locale, n.formatChip), u = o(s, n.granularity, n.locale), d = a._isMultiItemLocked(s);
		return e`
                          <span
                            class="myp-chip"
                            data-variant=${n.chipVariant}
                            data-multi-key=${r(s, n.granularity)}
                            aria-label=${u}
                          >
                            <span>${c}</span>
                            ${n.chipRemovable && !d ? e`
                                    <button
                                      type="button"
                                      class="myp-chip-remove"
                                      aria-label=${`Remove ${u}`}
                                      @click=${(e) => {
			e.stopPropagation(), a._handleChipDismiss(s);
		}}
                                    >
                                      &times;
                                    </button>
                                  ` : t}
                          </span>
                        `;
	})}
                ${m > 0 ? e`
                        <span class="myp-overflow-badge"
                          >+${m}</span
                        >
                      ` : t}
              </div>
            `}
      ${u ? e`
              <button
                type="button"
                class="myp-icon-btn"
                data-action="clear-multi"
                aria-label="Clear all"
                ?disabled=${d}
                @click=${() => n.clearSelection()}
              >
                &times;
              </button>
            ` : t}
      <button
        type="button"
        class="myp-icon-btn"
        data-action="toggle"
        aria-label=${n.open ? "Close picker" : "Open picker"}
        ?disabled=${n.disabled || n.readOnly}
        @click=${() => {
		n.open ? n.hide("toggle") : n.show();
	}}
      >
        ▾
      </button>
    </div>
  `;
}
function l(i) {
	let o = s(i), c = o._visibleMultiItems(), l = o._workingMultiList(), u = new Set(l.map((e) => r(e, i.granularity))), d = o._lockedKeys(), f = i.maxSelections !== null && i.maxBehavior === "block" && l.length >= i.maxSelections, p = i.granularity === "year", m = Math.max(1, i.yearsPerPage), h = p ? 4 : o._gridColumns(), g = p ? `${o._pageStartYear}–${o._pageStartYear + m - 1}` : String(i.viewYear), _ = c.filter((e) => !o._isMultiItemDateDisabled(e)), v = _.filter((e) => u.has(r(e, i.granularity))).length, y = v === 0 ? "false" : v === _.length ? "true" : "mixed", b = /* @__PURE__ */ new Map();
	for (let e of l) b.set(e.year, (b.get(e.year) ?? 0) + 1);
	let x = Array.from(b.entries()).sort((e, t) => e[0] - t[0]), S = i.periodShortcuts ?? a(i.fiscalYearStartMonth), C = i.counterTemplate.replace("{count}", String(l.length)), w = l.length === 0 || i.minSelections !== null && i.minEnforcement === "prevent-deselect" && i.minSelections > 0;
	return e`
    ${i.multiPresets && i.multiPresets.length > 0 ? e`
            <div
              class="myp-presets"
              role="group"
              aria-label="Selection presets"
            >
              ${i.multiPresets.map((t) => e`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-multi-preset=${t.id}
                    aria-pressed=${o._multiActivePresetId === t.id ? "true" : "false"}
                    @click=${() => i.applyMultiPreset(t.id)}
                  >
                    ${t.label}
                  </button>
                `)}
            </div>
          ` : t}
    <div class="myp-header" part="header">
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="prev"
        aria-label="Previous"
        @click=${() => {
		p ? o._pageStartYear -= m : --i.viewYear, o._emit("war-navigate", {
			viewYear: i.viewYear,
			pageStartYear: o._pageStartYear
		});
	}}
      >
        &lsaquo;
      </button>
      <span class="myp-header-title">${g}</span>
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="next"
        aria-label="Next"
        @click=${() => {
		p ? o._pageStartYear += m : i.viewYear += 1, o._emit("war-navigate", {
			viewYear: i.viewYear,
			pageStartYear: o._pageStartYear
		});
	}}
      >
        &rsaquo;
      </button>
    </div>
    ${i.showSelectAll || i.clearable && i.clearButtonPlacement === "header" ? e`
            <div class="myp-bulk-bar">
              ${i.showSelectAll ? e`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="select-all"
                        role="checkbox"
                        aria-checked=${y}
                        @click=${() => i.selectAll()}
                      >
                        Select all
                      </button>
                    ` : t}
              ${i.clearable && i.clearButtonPlacement === "header" ? e`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="clear-multi"
                        ?disabled=${w}
                        @click=${() => i.clearSelection()}
                      >
                        Clear all
                      </button>
                    ` : t}
            </div>
          ` : t}
    ${i.showPeriodShortcuts && !p ? e`
            <div
              class="myp-shortcuts-bar"
              role="group"
              aria-label="Period shortcuts"
            >
              ${S.map((t) => e`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-shortcut-id=${t.id}
                    @click=${() => o._togglePeriodShortcut(t)}
                  >
                    ${t.label}
                  </button>
                `)}
            </div>
          ` : t}
    ${i.showYearSelectionBadges && x.length > 0 ? e`
            <div
              class="myp-year-badges"
              role="group"
              aria-label="Selected years"
            >
              ${x.map(([t, n]) => e`
                  <button
                    type="button"
                    class="myp-year-badge-btn"
                    data-year-badge=${String(t)}
                    @click=${() => {
		i.viewYear = t, o._emit("war-navigate", {
			viewYear: i.viewYear,
			pageStartYear: o._pageStartYear
		});
	}}
                  >
                    ${t} (${n})
                  </button>
                `)}
            </div>
          ` : t}
    <div
      class="myp-grid"
      part="grid"
      role="grid"
      aria-multiselectable="true"
      data-cols=${String(h)}
      @keydown=${(e) => o._handleMultiGridKeyDown(e)}
    >
      ${c.map((a, s) => {
		let c = r(a, i.granularity), l = u.has(c), m = o._isMultiItemDateDisabled(a), h = d.has(c), g = !l && !m && f, _ = p ? String(a.year) : n[(a.month ?? 1) - 1] ?? "";
		return e`
          <button
            type="button"
            class="myp-cell"
            part="cell"
            role="gridcell"
            tabindex=${s === o._multiFocusedIdx ? "0" : "-1"}
            data-multi-key=${c}
            data-limit-disabled=${g ? "true" : "false"}
            data-locked=${h ? "true" : "false"}
            aria-selected=${l ? "true" : "false"}
            aria-disabled=${m || g ? "true" : "false"}
            @click=${(e) => o._handleMultiCellClick(a, e)}
          >
            <span class="myp-cell-label">${_}</span>
            ${l ? e`<span class="myp-cell-check" aria-hidden="true">✓</span>` : t}
          </button>
        `;
	})}
    </div>
    ${i.showCounter || i.commitMode === "apply" || i.clearable && i.clearButtonPlacement === "footer" ? e`
            <div class="myp-footer">
              ${i.showCounter ? e`<span class="myp-counter">${C}</span>` : t}
              ${i.clearable && i.clearButtonPlacement === "footer" ? e`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="clear-multi"
                        ?disabled=${w}
                        @click=${() => i.clearSelection()}
                      >
                        Clear all
                      </button>
                    ` : t}
              ${i.commitMode === "apply" ? e`
                      <div>
                        <button
                          type="button"
                          class="myp-preset-btn"
                          data-action="cancel-draft"
                          @click=${() => i.cancelDraft()}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          class="myp-preset-btn"
                          data-action="apply-draft"
                          @click=${() => i.applyDraft()}
                        >
                          Apply
                        </button>
                      </div>
                    ` : t}
            </div>
          ` : t}
    <div class="sr-only" role="status" aria-live="polite">
      ${o._liveAnnouncement}
    </div>
  `;
}
function u(e, t) {
	return t === "control" ? c(e) : l(e);
}
export { u as render };
