/**
 * MonthYearPicker multi-selection control (chips, overflow, summary) and popup
 * (bulk select-all, period shortcuts, year badges, multi-select grid, draft footer).
 * Roadmap IDs: MONT-A02-F01, MONT-A02-F02, MONT-A02-F03, MONT-A02-F04,
 * MONT-A02-F05, MONT-A02-F06, MONT-A02-F07, MONT-A02-F08.
 */
import { html, nothing } from 'lit';
import { SHORT_MONTH_NAMES } from '../month-year-picker-model.js';
import {
  defaultPeriodShortcuts,
  formatMultiAccessibleLabel,
  formatMultiChipLabel,
  multiItemKey,
  type WarMonthYearPickerMultiValueItem,
  type WarMonthYearPickerMultiPeriodShortcut,
} from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';

interface MultiHost {
  _pageStartYear: number;
  _multiActivePresetId: string | null;
  _multiFocusedIdx: number;
  _liveAnnouncement: string;
  _activeMultiList(): WarMonthYearPickerMultiValueItem[];
  _workingMultiList(): WarMonthYearPickerMultiValueItem[];
  _visibleMultiItems(): WarMonthYearPickerMultiValueItem[];
  _lockedKeys(): Set<string>;
  _gridColumns(): number;
  _isMultiItemLocked(item: WarMonthYearPickerMultiValueItem): boolean;
  _isMultiItemDateDisabled(item: WarMonthYearPickerMultiValueItem): boolean;
  _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void;
  _handleMultiGridKeyDown(event: KeyboardEvent): void;
  _handleMultiCellClick(
    item: WarMonthYearPickerMultiValueItem,
    event: MouseEvent,
  ): void;
  _togglePeriodShortcut(sc: WarMonthYearPickerMultiPeriodShortcut): void;
  _emit(name: string, detail?: unknown): void;
}

const internal = (host: WarMonthYearPicker) => host as unknown as MultiHost;

function renderMultiControl(host: WarMonthYearPicker) {
  const self = internal(host);
  const items = self._activeMultiList();
  const years = new Set(items.map((i) => i.year));
  const includeYear = years.size > 1;
  const showClearBtn =
    host.clearable &&
    host.clearButtonPlacement === 'input' &&
    items.length > 0 &&
    !host.disabled &&
    !host.readOnly;
  const clearDisabled =
    host.minSelections !== null &&
    host.minEnforcement === 'prevent-deselect' &&
    host.minSelections > 0;

  const summaryText = host.summaryTemplate.replace(
    '{count}',
    String(items.length),
  );
  const visibleChips =
    host.displayMode === 'chips-with-overflow'
      ? items.slice(0, Math.max(0, host.maxVisibleChips))
      : items;
  const overflowCount =
    host.displayMode === 'chips-with-overflow'
      ? Math.max(0, items.length - visibleChips.length)
      : 0;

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
          host.disabled ||
          host.readOnly
        ) {
          return;
        }
        if (!host.open) host.show();
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (
          e.key === 'Backspace' &&
          host.backspaceRemoves &&
          items.length > 0
        ) {
          e.preventDefault();
          const last = items[items.length - 1];
          if (last) self._handleChipDismiss(last);
        } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
          e.preventDefault();
          if (!host.open) host.show();
        }
      }}
    >
      ${
        host.displayMode === 'summary'
          ? html`<span class="myp-summary">${summaryText}</span>`
          : html`
              <div
                class="myp-chips"
                data-fixed-height=${
                  host.displayMode === 'chips-with-overflow' ? 'true' : 'false'
                }
              >
                ${
                  items.length === 0
                    ? html`<span class="myp-summary">${host.placeholder}</span>`
                    : visibleChips.map((item) => {
                        const label = formatMultiChipLabel(
                          item,
                          host.granularity,
                          includeYear,
                          host.monthFormat,
                          host.locale,
                          host.formatChip,
                        );
                        const a11yLabel = formatMultiAccessibleLabel(
                          item,
                          host.granularity,
                          host.locale,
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
                            ${
                              host.chipRemovable && !locked
                                ? html`
                                    <button
                                      type="button"
                                      class="myp-chip-remove"
                                      aria-label=${`Remove ${a11yLabel}`}
                                      @click=${(e: Event) => {
                                        e.stopPropagation();
                                        self._handleChipDismiss(item);
                                      }}
                                    >
                                      &times;
                                    </button>
                                  `
                                : nothing
                            }
                          </span>
                        `;
                      })
                }
                ${
                  overflowCount > 0
                    ? html`
                        <span class="myp-overflow-badge"
                          >+${overflowCount}</span
                        >
                      `
                    : nothing
                }
              </div>
            `
      }
      ${
        showClearBtn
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
          : nothing
      }
      <button
        type="button"
        class="myp-icon-btn"
        data-action="toggle"
        aria-label=${host.open ? 'Close picker' : 'Open picker'}
        ?disabled=${host.disabled || host.readOnly}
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

function renderMultiPopup(host: WarMonthYearPicker) {
  const self = internal(host);
  const items = self._visibleMultiItems();
  const working = self._workingMultiList();
  const selectedKeys = new Set(
    working.map((i) => multiItemKey(i, host.granularity)),
  );
  const lockedKeys = self._lockedKeys();
  const atMaxBlock =
    host.maxSelections !== null &&
    host.maxBehavior === 'block' &&
    working.length >= host.maxSelections;
  const isYear = host.granularity === 'year';
  const perPage = Math.max(1, host.yearsPerPage);
  const cols = isYear ? 4 : self._gridColumns();
  const headerTitle = isYear
    ? `${self._pageStartYear}–${self._pageStartYear + perPage - 1}`
    : String(host.viewYear);

  const selectableVisible = items.filter(
    (i) => !self._isMultiItemDateDisabled(i),
  );
  const selectedOnPage = selectableVisible.filter((i) =>
    selectedKeys.has(multiItemKey(i, host.granularity)),
  ).length;
  const selectAllState =
    selectedOnPage === 0
      ? 'false'
      : selectedOnPage === selectableVisible.length
        ? 'true'
        : 'mixed';

  const yearCounts = new Map<number, number>();
  for (const sel of working) {
    yearCounts.set(sel.year, (yearCounts.get(sel.year) ?? 0) + 1);
  }
  const sortedYearEntries = Array.from(yearCounts.entries()).sort(
    (a, b) => a[0] - b[0],
  );

  const shortcuts =
    host.periodShortcuts ?? defaultPeriodShortcuts(host.fiscalYearStartMonth);
  const counterText = host.counterTemplate.replace(
    '{count}',
    String(working.length),
  );
  const clearDisabled =
    working.length === 0 ||
    (host.minSelections !== null &&
      host.minEnforcement === 'prevent-deselect' &&
      host.minSelections > 0);

  const onPrev = (): void => {
    if (isYear) self._pageStartYear -= perPage;
    else host.viewYear -= 1;
    self._emit('war-navigate', {
      viewYear: host.viewYear,
      pageStartYear: self._pageStartYear,
    });
  };
  const onNext = (): void => {
    if (isYear) self._pageStartYear += perPage;
    else host.viewYear += 1;
    self._emit('war-navigate', {
      viewYear: host.viewYear,
      pageStartYear: self._pageStartYear,
    });
  };

  return html`
    ${
      host.multiPresets && host.multiPresets.length > 0
        ? html`
            <div
              class="myp-presets"
              role="group"
              aria-label="Selection presets"
            >
              ${host.multiPresets.map(
                (p) => html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-multi-preset=${p.id}
                    aria-pressed=${
                      self._multiActivePresetId === p.id ? 'true' : 'false'
                    }
                    @click=${() => host.applyMultiPreset(p.id)}
                  >
                    ${p.label}
                  </button>
                `,
              )}
            </div>
          `
        : nothing
    }
    <div class="myp-header" part="header">
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="prev"
        aria-label="Previous"
        @click=${onPrev}
      >
        &lsaquo;
      </button>
      <span class="myp-header-title">${headerTitle}</span>
      <button
        type="button"
        class="myp-nav-btn"
        data-nav="next"
        aria-label="Next"
        @click=${onNext}
      >
        &rsaquo;
      </button>
    </div>
    ${
      host.showSelectAll ||
      (host.clearable && host.clearButtonPlacement === 'header')
        ? html`
            <div class="myp-bulk-bar">
              ${
                host.showSelectAll
                  ? html`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="select-all"
                        role="checkbox"
                        aria-checked=${selectAllState}
                        @click=${() => host.selectAll()}
                      >
                        Select all
                      </button>
                    `
                  : nothing
              }
              ${
                host.clearable && host.clearButtonPlacement === 'header'
                  ? html`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="clear-multi"
                        ?disabled=${clearDisabled}
                        @click=${() => host.clearSelection()}
                      >
                        Clear all
                      </button>
                    `
                  : nothing
              }
            </div>
          `
        : nothing
    }
    ${
      host.showPeriodShortcuts && !isYear
        ? html`
            <div
              class="myp-shortcuts-bar"
              role="group"
              aria-label="Period shortcuts"
            >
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
          `
        : nothing
    }
    ${
      host.showYearSelectionBadges && sortedYearEntries.length > 0
        ? html`
            <div
              class="myp-year-badges"
              role="group"
              aria-label="Selected years"
            >
              ${sortedYearEntries.map(
                ([yr, cnt]) => html`
                  <button
                    type="button"
                    class="myp-year-badge-btn"
                    data-year-badge=${String(yr)}
                    @click=${() => {
                      host.viewYear = yr;
                      self._emit('war-navigate', {
                        viewYear: host.viewYear,
                        pageStartYear: self._pageStartYear,
                      });
                    }}
                  >
                    ${yr} (${cnt})
                  </button>
                `,
              )}
            </div>
          `
        : nothing
    }
    <div
      class="myp-grid"
      part="grid"
      role="grid"
      aria-multiselectable="true"
      data-cols=${String(cols)}
      @keydown=${(e: KeyboardEvent) => self._handleMultiGridKeyDown(e)}
    >
      ${items.map((item, idx) => {
        const key = multiItemKey(item, host.granularity);
        const selected = selectedKeys.has(key);
        const dateDisabled = self._isMultiItemDateDisabled(item);
        const locked = lockedKeys.has(key);
        const limitDisabled = !selected && !dateDisabled && atMaxBlock;
        const label = isYear
          ? String(item.year)
          : (SHORT_MONTH_NAMES[(item.month ?? 1) - 1] ?? '');
        return html`
          <button
            type="button"
            class="myp-cell"
            part="cell"
            role="gridcell"
            tabindex=${idx === self._multiFocusedIdx ? '0' : '-1'}
            data-multi-key=${key}
            data-limit-disabled=${limitDisabled ? 'true' : 'false'}
            data-locked=${locked ? 'true' : 'false'}
            aria-selected=${selected ? 'true' : 'false'}
            aria-disabled=${dateDisabled || limitDisabled ? 'true' : 'false'}
            @click=${(e: MouseEvent) => self._handleMultiCellClick(item, e)}
          >
            <span class="myp-cell-label">${label}</span>
            ${
              selected
                ? html`<span class="myp-cell-check" aria-hidden="true">✓</span>`
                : nothing
            }
          </button>
        `;
      })}
    </div>
    ${
      host.showCounter ||
      host.commitMode === 'apply' ||
      (host.clearable && host.clearButtonPlacement === 'footer')
        ? html`
            <div class="myp-footer">
              ${
                host.showCounter
                  ? html`<span class="myp-counter">${counterText}</span>`
                  : nothing
              }
              ${
                host.clearable && host.clearButtonPlacement === 'footer'
                  ? html`
                      <button
                        type="button"
                        class="myp-preset-btn"
                        data-action="clear-multi"
                        ?disabled=${clearDisabled}
                        @click=${() => host.clearSelection()}
                      >
                        Clear all
                      </button>
                    `
                  : nothing
              }
              ${
                host.commitMode === 'apply'
                  ? html`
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
                    `
                  : nothing
              }
            </div>
          `
        : nothing
    }
    <div class="sr-only" role="status" aria-live="polite">
      ${self._liveAnnouncement}
    </div>
  `;
}

export function render(host: WarMonthYearPicker, slot?: string) {
  return slot === 'control' ? renderMultiControl(host) : renderMultiPopup(host);
}
