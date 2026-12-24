import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';
import { html, nothing } from 'lit';
import type { WarMonthYearPickerViewCellContext } from './month-year-picker-views.js';
import type { GridCellItem } from './month-year-picker-types.js';
import { handleGridWheel, handleGridTouchStart, handleGridTouchEnd } from './month-year-picker-grid-gestures.js';
import { _handleCellClick } from './month-year-picker-cell-pick.js';
import { handleGridKeyDown } from './month-year-picker-grid-keys.js';
import { _renderTodayFooter } from './month-year-picker-render-chrome.js';
import { _renderYearList, _renderMultiPanels } from './month-year-picker-render-panels.js';
import { formatCellReason, formatSummary, syncReasonDismiss } from './month-year-picker-reasons.js';

/** Executes _renderGrid for WarMonthYearPicker. */
export function _renderGrid(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult {
  if (
    (host.yearListMode === 'infinite' || host.yearListMode === 'paged') &&
    host._internalView === 'month'
  ) {
    return _renderYearList(host);
  }
  const panelCount = Math.max(1, Math.min(4, Math.floor(host.panels || 1)));
  if (panelCount > 1 && host._internalView === 'month') {
    return _renderMultiPanels(host, panelCount);
  }

  return computeValuesForRenderGrid(host);
}

/** Computes values for render grid for _renderGrid. */
function computeValuesForRenderGrid(host: MonthYearPickerHost) {
  const { summaryText, cols, cells } = computeCells(host);
  return html`
    ${applyRenderGridOfRenderGridEarly(host)}
    ${summaryText
      ? html`<div id="myp-avail-summary" class="sr-only">${summaryText}</div>`
      : nothing}
    <div
      class="myp-grid"
      part="grid"
      role="grid"
      aria-busy=${host.loading ? 'true' : nothing}
      aria-describedby=${summaryText ? 'myp-avail-summary' : nothing}
      data-cols=${String(cols)}
      data-mode=${host._internalMode}
      data-view=${host._internalView}
      data-transition=${host.transition}
      data-slide-dir=${host._lastSlideDir || nothing}
      @keydown=${(e: KeyboardEvent) => handleGridKeyDown(host, e)}
      @wheel=${(e: WheelEvent) => handleGridWheel(host, e)}
      @touchstart=${(e: TouchEvent) => handleGridTouchStart(host, e)}
      @touchend=${(e: TouchEvent) => handleGridTouchEnd(host, e)}
    >
      ${applyRenderGridForRenderGrid(cells, host)}
    </div>
    ${applyRenderGridOfRenderGridLate(host)}
    ${_renderTodayFooter(host)}
    <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
      ${host._liveAnnouncement}
    </div>
  `;
}

/** Applies render grid of render grid late for _renderGrid. */
function applyRenderGridOfRenderGridLate(host: MonthYearPickerHost) {
  return host.showDisabledReason && host._activeReasonText
    ? html`
            <div
              id=${host._activeReasonId}
              class="myp-reason-tooltip"
              role="tooltip"
            >
              ${host._activeReasonText}
            </div>
          `
    : nothing;
}

/** Computes cells for _renderGrid. */
function computeCells(host: MonthYearPickerHost) {
  const cells = host._buildCells();
  const cols = host._gridColumns();
  const availCount = cells.filter((c) => !c.disabled && !c.readOnly).length;
  const summaryText = host.announceAvailability
    ? formatSummary(host, host.viewYear, availCount, cells.length)
    : '';
  return { summaryText, cols, cells };
}

/** Applies render grid of render grid early for _renderGrid. */
function applyRenderGridOfRenderGridEarly(host: MonthYearPickerHost) {
  // The grid's live region speaks the message only while announcements are on.
  const gridSpeaks = host.announce && host.announceNavigation;
  const error = host._availabilityError
    ? html`
            <div class="myp-availability-error">
              <span>${host._availabilityError}</span>
              <button
                type="button"
                class="myp-retry-btn"
                data-action="retry-availability"
                @click=${() => {
        void host.retryAvailability();
      } }
              >
                ${host.localeText?.retry ?? 'Retry'}
              </button>
            </div>
          `
    : nothing;
  return html`<div class="myp-error-region" role=${gridSpeaks ? nothing : 'status'}>${error}</div>`;
}

/** Applies render grid for render grid for _renderGrid. */
function applyRenderGridForRenderGrid(cells: GridCellItem[], host: MonthYearPickerHost) {
  return cells.map((cell, index) => {
    const { className, reasonId, reason, setReason, ctx } = computeCtx(host, cell);
    return html`
          <button
            type="button"
            class=${className}
            part="cell"
            role="gridcell"
            tabindex=${index === host._focusedIndex ? '0' : '-1'}
            data-key=${cell.value.key}
            data-state=${cell.cellState ?? (cell.disabled ? 'disabled' : 'available')}
            data-today=${cell.isToday ? 'true' : nothing}
            data-partial=${cell.isPartial ? 'true' : nothing}
            data-adjacent=${cell.isAdjacent ? 'true' : nothing}
            aria-label=${cell.ariaLabel ?? nothing}
            aria-current=${cell.isToday ? 'date' : nothing}
            aria-selected=${cell.selected ? 'true' : 'false'}
            aria-disabled=${cell.disabled ? 'true' : 'false'}
            aria-readonly=${cell.readOnly ? 'true' : nothing}
            aria-describedby=${reasonId || nothing}
            @focus=${setReason}
            @mouseenter=${setReason}
            @click=${() => _handleCellClick(host, cell, index)}
          >
            ${applyRenderGrid(host, ctx, cell)}
          </button>
          ${reasonId && reasonId !== host._activeReasonId
      ? html`<span id=${reasonId} hidden>${reason}</span>`
      : nothing}
        `;
  });
}

/** Applies render grid for _renderGrid. */
function applyRenderGrid(host: MonthYearPickerHost, ctx: WarMonthYearPickerViewCellContext, cell: GridCellItem) {
  return host.cellTemplate
    ? host.cellTemplate(ctx)
    : html`
                    <span class="myp-cell-label">${cell.label}</span>
                    ${cell.cellState === 'read-only'
        ? html`<span
                            class="myp-cell-state-cue"
                            aria-hidden="true"
                            >🔒</span
                          >`
        : cell.cellState === 'blackout'
          ? html`<span
                              class="myp-cell-state-cue"
                              aria-hidden="true"
                              >⊘</span
                            >`
          : nothing}
                    ${cell.hint
        ? html`<span class="myp-cell-hint">${cell.hint}</span>`
        : nothing}
                  `;
}

/** Computes ctx for _renderGrid. */
function computeCtx(host: MonthYearPickerHost, cell: GridCellItem) {
  const ctx: WarMonthYearPickerViewCellContext = {
    view: host._internalView,
    period: {
      year: cell.value.year ?? host.viewYear,
      ...(cell.value.month !== undefined
        ? { month: cell.value.month }
        : {}),
      ...(cell.endYear !== undefined ? { endYear: cell.endYear } : {}),
    },
    label: cell.label,
    isDisabled: cell.disabled,
    isSelected: cell.selected,
    isToday: Boolean(cell.isToday),
    isPartial: Boolean(cell.isPartial),
    isAdjacent: Boolean(cell.isAdjacent),
  };
  const extraClass = host.cellClass ? host.cellClass(ctx) : '';
  const className = extraClass ? `myp-cell ${extraClass}` : 'myp-cell';
  const reason = host.showDisabledReason && cell.reasonText ? formatCellReason(host, cell) : '';
  const reasonId = reason ? `myp-reason-${cell.value.key}` : '';
  const setReason = (): void => {
    host._activeReasonText = reason;
    host._activeReasonId = reasonId;
    syncReasonDismiss(host);
  };
  return { className, reasonId, reason, setReason, ctx };
}
