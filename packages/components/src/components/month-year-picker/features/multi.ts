/**
 * MonthYearPicker multi-selection control (chips, overflow, summary) and popup
 * (bulk select-all, period shortcuts, year badges, multi-select grid, draft footer).
 * Roadmap IDs: MONT-A02-F01, MONT-A02-F02, MONT-A02-F03, MONT-A02-F04,
 * MONT-A02-F05, MONT-A02-F06, MONT-A02-F07, MONT-A02-F08.
 */
import { html, nothing } from 'lit';
import {
  formatMultiAccessibleLabel,
  formatMultiChipLabel,
  multiItemKey,
  type WarMonthYearPickerMultiValueItem,
} from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal, type MultiHost } from './multi-host.js';
import { renderMultiPopup } from './multi-popup.js';

export * from '../month-year-picker-multi-cell-actions.js';
export * from '../month-year-picker-multi-grid-keys.js';

function renderMultiControl(host: WarMonthYearPicker) {
  const { items, self, summaryText, visibleChips, includeYear, overflowCount, showClearBtn, clearDisabled } = computeSelf(host);

  return html`
    <div
      class="myp-control"
      part="control"
      tabindex="0"
      role="combobox"
      aria-label=${`${host.label || 'Month and year picker'} (${items.length} selected)`}
      aria-expanded=${host.open ? 'true' : 'false'}
      @click=${(e: Event) => {
        if (
          (e.target as HTMLElement).closest('button') ||
          host.isInactive ||
          host.readOnly
        ) {
          return;
        }
        if (!host.open) host.show();
      }}
      @keydown=${applyRenderMultiControlOfRenderMultiControlEarly(host, items, self)}
    >
      ${
        applyRenderMultiControlForRenderMultiControl(host, summaryText, items, visibleChips, includeYear, self, overflowCount)
      }
      ${
        applyRenderMultiControlOfRenderMultiControlLate(showClearBtn, clearDisabled, host)
      }
      <button
        type="button"
        class="myp-icon-btn"
        data-action="toggle"
        aria-label=${host.open ? 'Close picker' : 'Open picker'}
        ?disabled=${host.isInactive || host.readOnly}
        @click=${() => {
          if (host.open) host.hide('toggle');
          else host.show();
        }}
      >
        ▾
      </button>
    </div>
  `;
}

/** Applies render multi control of render multi control late for renderMultiControl. */
function applyRenderMultiControlOfRenderMultiControlLate(showClearBtn: boolean, clearDisabled: boolean, host: WarMonthYearPicker) {
  return showClearBtn
    ? html`
              <button
                type="button"
                class="myp-icon-btn"
                data-action="clear-multi"
                aria-label="Clear all"
                ?disabled=${clearDisabled}
                @click=${() => host.clearSelection()}
              >
                &times;
              </button>
            `
    : nothing;
}

/** Applies render multi control of render multi control early for renderMultiControl. */
function applyRenderMultiControlOfRenderMultiControlEarly(host: WarMonthYearPicker, items: WarMonthYearPickerMultiValueItem[], self: MultiHost) {
  return (e: KeyboardEvent) => {
    if (e.key === 'Backspace' &&
      host.backspaceRemoves &&
      items.length > 0) {
      e.preventDefault();
      const last = items[items.length - 1];
      if (last) self._handleChipDismiss(last);
    } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!host.open) host.show();
    }
  };
}

/** Applies render multi control for render multi control for renderMultiControl. */
function applyRenderMultiControlForRenderMultiControl(host: WarMonthYearPicker, summaryText: string, items: WarMonthYearPickerMultiValueItem[], visibleChips: WarMonthYearPickerMultiValueItem[], includeYear: boolean, self: MultiHost, overflowCount: number) {
  return host.displayMode === 'summary'
    ? html`<span class="myp-summary">${summaryText}</span>`
    : html`
              <div
                class="myp-chips"
                data-fixed-height=${host.displayMode === 'chips-with-overflow' ? 'true' : 'false'}
              >
                ${items.length === 0
        ? html`<span class="myp-summary">${host.placeholder}</span>`
        : applyRenderMultiControl(visibleChips, host, includeYear, self)}
                ${overflowCount > 0
        ? html`
                        <span class="myp-overflow-badge"
                          >+${overflowCount}</span
                        >
                      `
        : nothing}
              </div>
            `;
}

/** Computes self for renderMultiControl. */
function computeSelf(host: WarMonthYearPicker) {
  const self = internal(host);
  const items = self._activeMultiList();
  const years = new Set(items.map((i) => i.year));
  const includeYear = years.size > 1;
  const showClearBtn = host.clearable &&
    host.clearButtonPlacement === 'input' &&
    items.length > 0 &&
    !host.isInactive &&
    !host.readOnly;
  const clearDisabled = host.minSelections !== null &&
    host.minEnforcement === 'prevent-deselect' &&
    host.minSelections > 0;

  const summaryText = host.summaryTemplate.replace(
    '{count}',
    String(items.length)
  );
  const visibleChips = host.displayMode === 'chips-with-overflow'
    ? items.slice(0, Math.max(0, host.maxVisibleChips))
    : items;
  const overflowCount = host.displayMode === 'chips-with-overflow'
    ? Math.max(0, items.length - visibleChips.length)
    : 0;
  return { items, self, summaryText, visibleChips, includeYear, overflowCount, showClearBtn, clearDisabled };
}

/** Applies render multi control for renderMultiControl. */
function applyRenderMultiControl(visibleChips: WarMonthYearPickerMultiValueItem[], host: WarMonthYearPicker, includeYear: boolean, self: MultiHost) {
  return visibleChips.map((item) => {
    const label = formatMultiChipLabel(
      item,
      host.granularity,
      includeYear,
      host.monthFormat,
      host.locale,
      host.formatChip
    );
    const a11yLabel = formatMultiAccessibleLabel(
      item,
      host.granularity,
      host.locale
    );
    const locked = self._isMultiItemLocked(item);
    return html`
                          <span
                            class="myp-chip"
                            data-variant=${host.chipVariant}
                            data-multi-key=${multiItemKey(item, host.granularity)}
                            aria-label=${a11yLabel}
                          >
                            <span>${label}</span>
                            ${host.chipRemovable && !locked
        ? html`
                                    <button
                                      type="button"
                                      class="myp-chip-remove"
                                      aria-label=${`Remove ${a11yLabel}`}
                                      @click=${(e: Event) => {
            e.stopPropagation();
            self._handleChipDismiss(item);
          } }
                                    >
                                      &times;
                                    </button>
                                  `
        : nothing}
                          </span>
                        `;
  });
}

export function render(host: WarMonthYearPicker, slot?: string) {
  return slot === 'control' ? renderMultiControl(host) : renderMultiPopup(host);
}
