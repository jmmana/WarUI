/** MonthYearPicker range popup: one calendar panel (year header and month grid). */
import { html, nothing } from 'lit';
import { SHORT_MONTH_NAMES } from '../month-year-picker-model.js';
import {
  formatRangePointInput,
  rangePointToIndex,
} from '../month-year-picker-range.js';
import type { WarMonthYearPickerRangePoint, WarMonthYearPickerRangeValue } from '../month-year-picker-range.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal, type RangeHost } from './range-host.js';

/** Renders one month or year cell of a range panel. */
function renderPanelCell(
  host: WarMonthYearPicker,
  self: RangeHost,
  pt: WarMonthYearPickerRangePoint,
  label: string,
  minPoint: WarMonthYearPickerRangePoint | null,
  activeRange: WarMonthYearPickerRangeValue | null,
  previewRange: WarMonthYearPickerRangeValue | null,
) {
  const { startIdx, endIdx, idx, disabled } = computeIdxForRenderRangePanel(pt, host, self, activeRange);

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

  const { classes, key, reverseHint, isEndpoint } = computeReverseHint(self, host, idx, rangeState, pt, inPreview);

  return applyRenderRangePanel(classes, key, rangeState, inPreview, reverseHint, isEndpoint, disabled, host, self, pt, label);
}

/** Renders the previous and next buttons and title of a range panel. */
function renderPanelHeader(
  self: RangeHost,
  panelIndex: number,
  title: string,
  prevDisabled: boolean,
  nextDisabled: boolean,
) {
  return html`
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
  `;
}

export function renderRangePanel(host: WarMonthYearPicker, panelIndex: number) {
  const { self, isYear, panelStart, perPage, title, points, activeRange, previewRange }: { self: import("./range-host.js").RangeHost; isYear: boolean; panelStart: number; perPage: number; title: string; points: { label: string; pt: WarMonthYearPickerRangePoint; }[]; activeRange: import("../month-year-picker-range-points.js").WarMonthYearPickerRangeValue | null; previewRange: import("../month-year-picker-range-points.js").WarMonthYearPickerRangeValue | null; } = computeSelf(host, panelIndex);

  const { minPoint } = self._rangeBoundsPoints();
  const { prevDisabled, nextDisabled, cols } = computeCols(isYear, self, panelStart, perPage);

  return html`
    <div class="myp-panel" data-panel=${String(panelIndex)}>
      ${renderPanelHeader(self, panelIndex, title, prevDisabled, nextDisabled)}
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
        ${points.map(({ label, pt }) =>
          renderPanelCell(host, self, pt, label, minPoint, activeRange, previewRange),
        )}
      </div>
    </div>
  `;
}

/** Computes idx for render range panel for renderRangePanel. */
function computeIdxForRenderRangePanel(pt: WarMonthYearPickerRangePoint, host: WarMonthYearPicker, self: RangeHost, activeRange: WarMonthYearPickerRangeValue | null) {
  const idx = rangePointToIndex(pt, host.granularity);
  const disabled = self._isRangePointDisabled(pt);
  const startIdx = activeRange?.start
    ? rangePointToIndex(activeRange.start, host.granularity)
    : null;
  const endIdx = activeRange?.end
    ? rangePointToIndex(activeRange.end, host.granularity)
    : null;
  return { startIdx, endIdx, idx, disabled };
}

/** Computes cols for renderRangePanel. */
function computeCols(isYear: boolean, self: RangeHost, panelStart: number, perPage: number) {
  const cols = isYear ? 4 : self._gridColumns();

  const prevDisabled = isYear
    ? !self._canNavigateToYearRange(panelStart - perPage, panelStart - 1)
    : !self._canNavigateToYear(panelStart - 1);
  const nextDisabled = isYear
    ? !self._canNavigateToYearRange(
      panelStart + perPage,
      panelStart + perPage * 2 - 1
    )
    : !self._canNavigateToYear(panelStart + 1);
  return { prevDisabled, nextDisabled, cols };
}

/** Computes reverse hint for renderRangePanel. */
function computeReverseHint(self: RangeHost, host: WarMonthYearPicker, idx: number, rangeState: string, pt: WarMonthYearPickerRangePoint, inPreview: boolean) {
  const reverseHint = Boolean(
    self._draftRange?.start &&
    self._draftRange.end === null &&
    host.reverseSelection === 'reject' &&
    idx < rangePointToIndex(self._draftRange.start, host.granularity)
  );

  const isEndpoint = rangeState === 'start' ||
    rangeState === 'end' ||
    rangeState === 'single';

  const key = formatRangePointInput(pt, host.granularity);
  const classes = inPreview
    ? `myp-cell ${host.previewClass}`
    : 'myp-cell';
  return { classes, key, reverseHint, isEndpoint };
}

/** Applies render range panel for renderRangePanel. */
function applyRenderRangePanel(classes: string, key: string, rangeState: string, inPreview: boolean, reverseHint: boolean, isEndpoint: boolean, disabled: boolean, host: WarMonthYearPicker, self: RangeHost, pt: WarMonthYearPickerRangePoint, label: string): any {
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
    } }
              @mouseenter=${() => self._handleRangePointerEnter(pt)}
              @focus=${() => {
      self._focusedRangePoint = pt;
      self._setHoverPoint(pt);
    } }
              @pointerdown=${() => self._handleRangePointerDown(pt)}
              @pointerenter=${() => self._handleRangePointerEnter(pt)}
              @pointerup=${() => self._handleRangePointerUp(pt)}
            >
              <span class="myp-cell-label">${label}</span>
            </button>
          `;
}

/** Computes self for renderRangePanel. */
function computeSelf(host: WarMonthYearPicker, panelIndex: number) {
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
  const previewRange = host.rangeHoverPreview &&
    self._draftRange?.start &&
    self._draftRange.end === null &&
    self._hoverPoint
    ? self._computePreviewRange(self._draftRange.start, self._hoverPoint)
    : null;

  const points: { label: string; pt: WarMonthYearPickerRangePoint; }[] = isYear
    ? Array.from({ length: perPage }, (_, i) => ({
      label: String(panelStart + i),
      pt: { year: panelStart + i, month: 1 },
    }))
    : SHORT_MONTH_NAMES.map((name, i) => ({
      label: name,
      pt: { year: panelStart, month: i + 1 },
    }));
  return { self, isYear, panelStart, perPage, title, points, activeRange, previewRange };
}
