/**
 * MonthYearPicker multi-selection popup: presets, header, bulk bar, period
 * shortcuts, year badges, multi-select grid and draft footer.
 */
import { html, nothing } from 'lit';
import { defaultPeriodShortcuts } from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal } from './multi-host.js';
import { renderMultiGrid } from './multi-popup-grid.js';
import { computePopupState, type PopupState } from './multi-popup-state.js';

/** Render the optional selection presets row. */
function renderPresets(host: WarMonthYearPicker) {
  const self = internal(host);
  if (!host.multiPresets || host.multiPresets.length === 0) return nothing;
  return html`
    <div class="myp-presets" role="group" aria-label="Selection presets">
      ${host.multiPresets.map(
        (p) => html`
          <button
            type="button"
            class="myp-preset-btn"
            data-multi-preset=${p.id}
            aria-pressed=${self._multiActivePresetId === p.id ? 'true' : 'false'}
            @click=${() => host.applyMultiPreset(p.id)}
          >
            ${p.label}
          </button>
        `,
      )}
    </div>
  `;
}

/** Render the previous/next header with its title. */
function renderPopupHeader(host: WarMonthYearPicker, state: PopupState) {
  const self = internal(host);
  const { isYear, perPage } = state;
  const title = isYear
    ? `${self._pageStartYear}–${self._pageStartYear + perPage - 1}`
    : String(host.viewYear);
  const move = (delta: number): void => {
    if (isYear) self._pageStartYear += delta * perPage;
    else host.viewYear += delta;
    self._emit('war-navigate', {
      viewYear: host.viewYear,
      pageStartYear: self._pageStartYear,
    });
  };
  return html`
    <div class="myp-header" part="header">
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="prev"
        aria-label="Previous"
        @click=${() => move(-1)}
      >
        &lsaquo;
      </button>
      <span class="myp-header-title">${title}</span>
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="next"
        aria-label="Next"
        @click=${() => move(1)}
      >
        &rsaquo;
      </button>
    </div>
  `;
}

/** Render the clear-all button when it belongs to the given placement. */
function renderClearButton(
  host: WarMonthYearPicker,
  placement: string,
  disabled: boolean,
) {
  if (!host.clearable || host.clearButtonPlacement !== placement)
    return nothing;
  return html`
    <button
      type="button"
      class="myp-preset-btn"
      data-action="clear-multi"
      ?disabled=${disabled}
      @click=${() => host.clearSelection()}
    >
      Clear all
    </button>
  `;
}

/** Render the bulk bar with select-all and the header clear button. */
function renderBulkBar(host: WarMonthYearPicker, state: PopupState) {
  if (!(
    host.showSelectAll ||
    (host.clearable && host.clearButtonPlacement === 'header')
  )) {
    return nothing;
  }
  return html`
    <div class="myp-bulk-bar">
      ${
        host.showSelectAll
          ? html`
              <button
                type="button"
                class="myp-preset-btn"
                data-action="select-all"
                role="checkbox"
                aria-checked=${state.selectAllState}
                @click=${() => host.selectAll()}
              >
                Select all
              </button>
            `
          : nothing
      }
      ${renderClearButton(host, 'header', state.clearDisabled)}
    </div>
  `;
}

/** Render the period shortcuts bar (month granularity only). */
function renderPeriodShortcuts(host: WarMonthYearPicker, state: PopupState) {
  if (!host.showPeriodShortcuts || state.isYear) return nothing;
  const self = internal(host);
  const shortcuts =
    host.periodShortcuts ?? defaultPeriodShortcuts(host.fiscalYearStartMonth);
  return html`
    <div class="myp-shortcuts-bar" role="group" aria-label="Period shortcuts">
      ${shortcuts.map(
        (sc) => html`
          <button
            type="button"
            class="myp-preset-btn"
            data-shortcut-id=${sc.id}
            @click=${() => self._togglePeriodShortcut(sc)}
          >
            ${sc.label}
          </button>
        `,
      )}
    </div>
  `;
}

/** Render the badges that jump to each selected year. */
function renderYearBadges(host: WarMonthYearPicker, state: PopupState) {
  if (!host.showYearSelectionBadges || state.yearEntries.length === 0)
    return nothing;
  const self = internal(host);
  const goTo = (year: number): void => {
    host.viewYear = year;
    self._emit('war-navigate', {
      viewYear: host.viewYear,
      pageStartYear: self._pageStartYear,
    });
  };
  return html`
    <div class="myp-year-badges" role="group" aria-label="Selected years">
      ${state.yearEntries.map(
        ([yr, cnt]) => html`
          <button
            type="button"
            class="myp-year-badge-btn"
            data-year-badge=${String(yr)}
            @click=${() => goTo(yr)}
          >
            ${yr} (${cnt})
          </button>
        `,
      )}
    </div>
  `;
}

/** Render the apply/cancel buttons of the draft commit mode. */
function renderDraftButtons(host: WarMonthYearPicker) {
  if (host.commitMode !== 'apply') return nothing;
  return html`
    <div>
      <button
        type="button"
        class="myp-preset-btn"
        data-action="cancel-draft"
        @click=${() => host.cancelDraft()}
      >
        Cancel
      </button>
      <button
        type="button"
        class="myp-preset-btn"
        data-action="apply-draft"
        @click=${() => host.applyDraft()}
      >
        Apply
      </button>
    </div>
  `;
}

/** Render the footer with counter, clear button and draft buttons. */
function renderPopupFooter(host: WarMonthYearPicker, state: PopupState) {
  const hasClear = host.clearable && host.clearButtonPlacement === 'footer';
  if (!(host.showCounter || host.commitMode === 'apply' || hasClear))
    return nothing;
  return html`
    <div class="myp-footer">
      ${host.showCounter ? html`<span class="myp-counter">${state.counterText}</span>` : nothing}
      ${renderClearButton(host, 'footer', state.clearDisabled)}
      ${renderDraftButtons(host)}
    </div>
  `;
}

/** Render the whole multi-selection popup. */
export function renderMultiPopup(host: WarMonthYearPicker) {
  const state = computePopupState(host);
  return html`
    ${renderPresets(host)} ${renderPopupHeader(host, state)}
    ${renderBulkBar(host, state)} ${renderPeriodShortcuts(host, state)}
    ${renderYearBadges(host, state)} ${renderMultiGrid(host, state)}
    ${renderPopupFooter(host, state)}
    <div class="sr-only" role="status" aria-live="polite">
      ${internal(host)._liveAnnouncement}
    </div>
  `;
}
