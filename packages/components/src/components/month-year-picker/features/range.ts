/**
 * MonthYearPicker range selection popup (dual-panel calendar, hover preview,
 * range presets, start/end text inputs, and span length indicator).
 * Roadmap IDs: MONT-A03-F01, MONT-A03-F02, MONT-A03-F03, MONT-A03-F04,
 * MONT-A03-F05, MONT-A03-F06, MONT-A03-F07, MONT-A03-F08, MONT-A03-F09, MONT-A03-F10.
 */
import { html, nothing } from 'lit';
import { SHORT_MONTH_NAMES } from '../month-year-picker-model.js';
import {
  computeInclusiveSpanLength,
  formatRangePointInput,
  rangePointToIndex,
  rangeValuesEqual,
  type WarMonthYearPickerRangePoint,
  type WarMonthYearPickerRangeValue,
} from '../month-year-picker-range.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';

interface RangeHost {
  readonly hostWidth: number;
  _pageStartYear: number;
  _rightPageStartYear: number;
  _rightPanelYear: number;
  _draftRange: WarMonthYearPickerRangeValue | null;
  _hoverPoint: WarMonthYearPickerRangePoint | null;
  _focusedRangePoint: WarMonthYearPickerRangePoint | null;
  _dragging: boolean;
  _rangeStartInput: string;
  _rangeEndInput: string;
  _rangeStartError: string;
  _rangeEndError: string;
  _liveAnnouncement: string;
  _now(): Date;
  _activeRange(): WarMonthYearPickerRangeValue | null;
  _computePreviewRange(
    start: WarMonthYearPickerRangePoint,
    hover: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangeValue;
  _rangeBoundsPoints(): {
    minPoint: WarMonthYearPickerRangePoint | null;
    maxPoint: WarMonthYearPickerRangePoint | null;
  };
  _gridColumns(): number;
  _canNavigateToYearRange(start: number, end: number): boolean;
  _canNavigateToYear(year: number): boolean;
  _handlePanelNav(panelIndex: number, delta: -1 | 1): void;
  _handleRangeGridKeyDown(event: KeyboardEvent, panelIndex: number): void;
  _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void;
  _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean;
  _handleRangeCellPick(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerUp(pt: WarMonthYearPickerRangePoint | null): void;
  _handleRangeInputCommit(which: 'start' | 'end'): void;
}

const internal = (host: WarMonthYearPicker) => host as unknown as RangeHost;

function renderRangePanel(host: WarMonthYearPicker, panelIndex: number) {
  const self = internal(host);
  const isYear = host.granularity === 'year';
  const perPage = Math.max(1, host.yearsPerPage);
  const panelStart = isYear
    ? panelIndex === 0
      ? self._pageStartYear
      : self._rightPageStartYear
    : panelIndex === 0
      ? host.viewYear
      : self._rightPanelYear;
  const title = isYear
    ? `${panelStart}–${panelStart + perPage - 1}`
    : String(panelStart);

  const activeRange = self._draftRange ?? self._activeRange();
  const previewRange =
    host.rangeHoverPreview &&
    self._draftRange?.start &&
    self._draftRange.end === null &&
    self._hoverPoint
      ? self._computePreviewRange(self._draftRange.start, self._hoverPoint)
      : null;

  const points: { label: string; pt: WarMonthYearPickerRangePoint }[] = isYear
    ? Array.from({ length: perPage }, (_, i) => ({
        label: String(panelStart + i),
        pt: { year: panelStart + i, month: 1 },
      }))
    : SHORT_MONTH_NAMES.map((name, i) => ({
        label: name,
        pt: { year: panelStart, month: i + 1 },
      }));

  const { minPoint } = self._rangeBoundsPoints();
  const cols = isYear ? 4 : self._gridColumns();

  const prevDisabled = isYear
    ? !self._canNavigateToYearRange(panelStart - perPage, panelStart - 1)
    : !self._canNavigateToYear(panelStart - 1);
  const nextDisabled = isYear
    ? !self._canNavigateToYearRange(
        panelStart + perPage,
        panelStart + perPage * 2 - 1,
      )
    : !self._canNavigateToYear(panelStart + 1);

  return html`
    <div class="myp-panel" data-panel=${String(panelIndex)}>
      <div class="myp-header" part="header">
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="prev"
          data-panel-nav=${String(panelIndex)}
          aria-label="Previous"
          ?disabled=${prevDisabled}
          @click=${() => self._handlePanelNav(panelIndex, -1)}
        >
          &lsaquo;
        </button>
        <span class="myp-header-title">${title}</span>
        <button
          type="button"
          class="myp-nav-btn"
          data-nav="next"
          data-panel-nav=${String(panelIndex)}
          aria-label="Next"
          ?disabled=${nextDisabled}
          @click=${() => self._handlePanelNav(panelIndex, 1)}
        >
          &rsaquo;
        </button>
      </div>
      <div
        class="myp-grid"
        part="grid"
        role="grid"
        data-cols=${String(cols)}
        data-drag=${host.dragSelection ? 'true' : 'false'}
        @keydown=${(e: KeyboardEvent) =>
          self._handleRangeGridKeyDown(e, panelIndex)}
        @mouseleave=${() => {
          if (!self._dragging) self._setHoverPoint(null);
        }}
      >
        ${points.map(({ label, pt }) => {
          const idx = rangePointToIndex(pt, host.granularity);
          const disabled = self._isRangePointDisabled(pt);
          const startIdx = activeRange?.start
            ? rangePointToIndex(activeRange.start, host.granularity)
            : null;
          const endIdx = activeRange?.end
            ? rangePointToIndex(activeRange.end, host.granularity)
            : null;

          let rangeState = '';
          if (startIdx !== null && endIdx !== null) {
            if (idx === startIdx && idx === endIdx) rangeState = 'single';
            else if (idx === startIdx) rangeState = 'start';
            else if (idx === endIdx) rangeState = 'end';
            else if (idx > startIdx && idx < endIdx) rangeState = 'in-range';
          } else if (startIdx !== null && endIdx === null) {
            if (idx === startIdx) rangeState = 'start';
            else if (!self._draftRange && host.allowOpenEnd && idx > startIdx) {
              rangeState = 'in-range';
            }
          } else if (startIdx === null && endIdx !== null) {
            const minClamp = minPoint
              ? rangePointToIndex(minPoint, host.granularity)
              : -Infinity;
            if (idx === endIdx) rangeState = 'end';
            else if (
              !self._draftRange &&
              host.allowOpenStart &&
              idx < endIdx &&
              idx >= minClamp
            ) {
              rangeState = 'in-range';
            }
          }

          let inPreview = false;
          if (previewRange?.start && previewRange.end) {
            const pLo = rangePointToIndex(previewRange.start, host.granularity);
            const pHi = rangePointToIndex(previewRange.end, host.granularity);
            inPreview = idx >= pLo && idx <= pHi;
          }

          const reverseHint = Boolean(
            self._draftRange?.start &&
            self._draftRange.end === null &&
            host.reverseSelection === 'reject' &&
            idx < rangePointToIndex(self._draftRange.start, host.granularity),
          );

          const isEndpoint =
            rangeState === 'start' ||
            rangeState === 'end' ||
            rangeState === 'single';

          const key = formatRangePointInput(pt, host.granularity);
          const classes = inPreview
            ? `myp-cell ${host.previewClass}`
            : 'myp-cell';

          return html`
            <button
              type="button"
              class=${classes}
              part="cell"
              role="gridcell"
              data-range-key=${key}
              data-range-state=${rangeState || nothing}
              data-range-preview=${inPreview ? 'true' : 'false'}
              data-reverse-hint=${reverseHint ? 'true' : 'false'}
              aria-selected=${isEndpoint ? 'true' : 'false'}
              aria-disabled=${disabled ? 'true' : 'false'}
              @click=${() => {
                if (!host.dragSelection) self._handleRangeCellPick(pt);
              }}
              @mouseenter=${() => self._handleRangePointerEnter(pt)}
              @focus=${() => {
                self._focusedRangePoint = pt;
                self._setHoverPoint(pt);
              }}
              @pointerdown=${() => self._handleRangePointerDown(pt)}
              @pointerenter=${() => self._handleRangePointerEnter(pt)}
              @pointerup=${() => self._handleRangePointerUp(pt)}
            >
              <span class="myp-cell-label">${label}</span>
            </button>
          `;
        })}
      </div>
    </div>
  `;
}

export function render(host: WarMonthYearPicker) {
  const self = internal(host);
  const active = self._draftRange ?? self._activeRange();
  const preview =
    host.rangeHoverPreview &&
    self._draftRange?.start &&
    self._draftRange.end === null &&
    self._hoverPoint
      ? self._computePreviewRange(self._draftRange.start, self._hoverPoint)
      : null;
  const displayRange = preview ?? active;
  const spanLen = displayRange
    ? computeInclusiveSpanLength(displayRange, host.granularity)
    : null;

  let limitState: 'ok' | 'under-min' | 'over-max' = 'ok';
  if (spanLen !== null) {
    if (host.minSpan !== null && spanLen < host.minSpan) {
      limitState = 'under-min';
    } else if (host.maxSpan !== null && spanLen > host.maxSpan) {
      limitState = 'over-max';
    }
  }

  const spanText =
    spanLen !== null
      ? host.formatSpanLength
        ? host.formatSpanLength(spanLen, host.granularity, limitState)
        : `${spanLen} ${host.granularity === 'year' ? (spanLen === 1 ? 'year' : 'years') : spanLen === 1 ? 'month' : 'months'}`
      : '';

  const refDate = host.presetReferenceDate ?? self._now();
  const effectivePanels =
    host.panels === 2 &&
    (!host.responsivePanels || self.hostWidth === 0 || self.hostWidth >= 560)
      ? 2
      : 1;

  return html`
    ${
      host.presets && host.presets.length > 0
        ? html`
            <div class="myp-presets" role="group" aria-label="Range presets">
              ${host.presets.map((p) => {
                const resolved = p.resolve(refDate);
                const isActive = rangeValuesEqual(
                  self._activeRange(),
                  resolved,
                  host.granularity,
                );
                return html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-preset-id=${p.id}
                    aria-pressed=${isActive ? 'true' : 'false'}
                    @click=${() => host.applyPreset(p.id)}
                  >
                    ${p.label}
                  </button>
                `;
              })}
            </div>
          `
        : nothing
    }
    ${
      host.showInputs
        ? html`
            <div class="myp-range-inputs">
              <input
                type="text"
                class="myp-range-input"
                data-range-input="start"
                aria-label="Range start"
                aria-invalid=${self._rangeStartError ? 'true' : 'false'}
                placeholder=${host.inputFormat}
                .value=${self._rangeStartInput}
                @input=${(e: Event) => {
                  self._rangeStartInput = (e.target as HTMLInputElement).value;
                  self._rangeStartError = '';
                }}
                @blur=${() => self._handleRangeInputCommit('start')}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter') self._handleRangeInputCommit('start');
                }}
              />
              <span>–</span>
              <input
                type="text"
                class="myp-range-input"
                data-range-input="end"
                aria-label="Range end"
                aria-invalid=${self._rangeEndError ? 'true' : 'false'}
                placeholder=${host.inputFormat}
                .value=${self._rangeEndInput}
                @input=${(e: Event) => {
                  self._rangeEndInput = (e.target as HTMLInputElement).value;
                  self._rangeEndError = '';
                }}
                @blur=${() => self._handleRangeInputCommit('end')}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter') self._handleRangeInputCommit('end');
                }}
              />
            </div>
          `
        : nothing
    }
    <div
      class="myp-panels"
      data-panels=${String(effectivePanels)}
      @pointerup=${(e: PointerEvent) => {
        if (self._dragging && e.target === e.currentTarget) {
          self._handleRangePointerUp(null);
        }
      }}
    >
      ${renderRangePanel(host, 0)}
      ${effectivePanels === 2 ? renderRangePanel(host, 1) : nothing}
    </div>
    ${
      host.showSpanLength && spanText
        ? html`
            <div class="myp-range-bar">
              <span class="myp-span-indicator" data-limit-state=${limitState}>
                ${spanText}
              </span>
            </div>
          `
        : nothing
    }
    <div class="sr-only" role="status" aria-live="polite">
      ${self._liveAnnouncement}
    </div>
  `;
}
