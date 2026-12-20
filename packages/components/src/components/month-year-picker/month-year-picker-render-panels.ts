import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerTemplateResult,
  type WarMonthYearPickerValue,
  SHORT_MONTH_NAMES,
  createMonthYearValue,
} from './month-year-picker-model.js';
import { html, nothing } from 'lit';
import { resolveYearWindow, renderEndMarker } from './month-year-picker-year-list-window.js';
import {
  type WarMonthYearPickerNavDirection,
  mypFormatYearMonth,
} from './month-year-picker-nav.js';
import {
  mypFormatLocaleNumber,
  formatLocaleMonth,
} from './month-year-picker-views.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { _handleGridWheel, _handleGridTouchStart, _handleGridTouchEnd } from './month-year-picker-paging.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _gridColumns } from './month-year-picker-cell-focus.js';
import { _handleGridKeyDown } from './month-year-picker-grid-keyboard.js';
import { getCommitSelection } from './month-year-picker-view-stepping.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';
import { _renderTodayFooter } from './month-year-picker-render-chrome.js';

/** Renders one year row of the year list. */
function renderYearBlock(
  host: MonthYearPickerHost,
  yr: number,
  minY: number,
  cols: number,
  selectedVal: ReturnType<MonthYearPickerHost['_activeValue']>,
  todayY: number,
  todayM: number,
): WarMonthYearPickerTemplateResult {
  const rowIndex = yr - minY + 1;
  return html`
    <div
      class="myp-year-block"
      role="row"
      aria-rowindex=${String(rowIndex)}
      data-year-block=${String(yr)}
    >
      <div class="myp-year-sticky">
        ${mypFormatLocaleNumber(yr, host.locale, host.numberingSystem)}
      </div>
      <div class="myp-grid" data-cols=${String(cols)}>
        ${applyRenderYearList(yr, host, selectedVal, todayY, todayM)}
      </div>
    </div>
  `;
}

/** Executes _renderYearList for WarMonthYearPicker. */
export function _renderYearList(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult {
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  const minY = minPoint ? minPoint.year : Math.max(1, host.viewYear - 50);
  const maxY = maxPoint ? maxPoint.year : Math.min(9999, host.viewYear + 50);
  const totalYears = Math.max(1, maxY - minY + 1);
  const buf = Math.max(1, host.infiniteBuffer);

  const { startY, endY } = resolveYearWindow(host, minY, maxY, buf);

  const years: number[] = [];
  for (let y = startY; y <= endY; y++) years.push(y);

  const cols = _gridColumns(host);
  const selectedVal = host._activeValue();
  const todayDate = getTodayDate(host);
  const todayY = todayDate.getFullYear();
  const todayM = todayDate.getMonth() + 1;

  return html`
    <div
      class="myp-year-list"
      role="grid"
      aria-rowcount=${String(totalYears)}
      data-mode=${host.yearListMode}
      data-orientation=${host.pageOrientation}
      data-virtualized=${host.virtualize ? 'true' : 'false'}
      @scroll=${(e: Event) => {
        computeEl(e, host, startY, minY, buf, endY, maxY, years);
      }}
    >
      ${renderEndMarker('start', startY, endY, minPoint)}
      ${years.map((yr) => renderYearBlock(host, yr, minY, cols, selectedVal, todayY, todayM))}
      ${renderEndMarker('end', startY, endY, maxPoint)}
    </div>
    ${_renderTodayFooter(host)}
    <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
      ${host._liveAnnouncement}
    </div>
  `;
}
/** Computes el for _renderYearList. */
function computeEl(e: Event, host: MonthYearPickerHost, startY: number, minY: number, buf: number, endY: number, maxY: number, years: number[]) {
  const el = e.currentTarget as HTMLElement;
  if (host.yearListMode === 'infinite') {
    if (el.scrollTop < 40 && startY > minY) {
      const nextStart = Math.max(minY, startY - buf);
      host._infiniteStartYear = nextStart;
      host._emit('war-load-range', {
        startYear: nextStart,
        endYear: endY,
        direction: 'prev',
      });
      host.requestUpdate();
    } else if (el.scrollHeight - el.scrollTop - el.clientHeight < 40 &&
      endY < maxY) {
      const nextEnd = Math.min(maxY, endY + buf);
      host._infiniteEndYear = nextEnd;
      host._emit('war-load-range', {
        startYear: startY,
        endYear: nextEnd,
        direction: 'next',
      });
      host.requestUpdate();
    }
  } else if (host.yearListMode === 'paged') {
    computePageSize(host, el, years);
  }
}

/** Computes page size for _renderYearList. */
function computePageSize(host: MonthYearPickerHost, el: HTMLElement, years: number[]) {
  const pageSize = host.pageOrientation === 'vertical'
    ? Math.max(1, el.clientHeight)
    : Math.max(1, el.clientWidth);
  const offset = host.pageOrientation === 'vertical' ? el.scrollTop : el.scrollLeft;
  const pageIdx = Math.round(offset / pageSize);
  const settledYear = years[Math.max(0, Math.min(years.length - 1, pageIdx))];
  if (settledYear !== undefined && settledYear !== host.viewYear) {
    const fromYear = host.viewYear;
    const navDetail = {
      from: { year: fromYear, month: 1 },
      to: { year: settledYear, month: 1 },
      direction: (settledYear > fromYear
        ? 'next'
        : 'prev') as WarMonthYearPickerNavDirection,
      kind: 'scroll' as const,
      view: host._internalView,
      viewYear: settledYear,
      viewDate: mypFormatYearMonth(settledYear, 1),
    };
    if (host._emit('war-navigate', navDetail, true)) {
      host.viewYear = settledYear;
      _scheduleNavAnnouncement(host, `Showing ${settledYear}`);
      void host.updateComplete.then(() => {
        if (!host._destroyed) host._emit('war-navigated', navDetail);
      });
    }
  }
}

/** Applies render year list for _renderYearList. */
function applyRenderYearList(yr: number, host: MonthYearPickerHost, selectedVal: WarMonthYearPickerValue | null, todayY: number, todayM: number) {
  return SHORT_MONTH_NAMES.map((_n, idx) => {
    const m = idx + 1;
    const val = createMonthYearValue(
      yr,
      m,
      host.rangeEndInclusive
    )!;
    const disabled = _isDisabledPeriod(host, val);
    const selected = selectedVal?.year === yr && selectedVal?.month === m;
    const isToday = host.showToday && todayY === yr && todayM === m;
    return html`
                  <button
                    type="button"
                    class="myp-cell"
                    part="cell"
                    role="gridcell"
                    data-key=${val.key}
                    data-today=${isToday ? 'true' : nothing}
                    aria-current=${isToday ? 'date' : nothing}
                    aria-selected=${selected ? 'true' : 'false'}
                    aria-disabled=${disabled ? 'true' : 'false'}
                    @click=${() => {
        if (!disabled) getCommitSelection(host, val, true);
      } }
                  >
                    <span class="myp-cell-label">
                      ${formatLocaleMonth(yr, m, host.locale, 'short')}
                    </span>
                  </button>
                `;
  });
}

/** Executes _renderMultiPanels for WarMonthYearPicker. */
export function _renderMultiPanels(
  host: MonthYearPickerHost,
  panelCount: number,
): WarMonthYearPickerTemplateResult {
  const cols = _gridColumns(host);
  const selectedVal = host._activeValue();
  const todayDate = getTodayDate(host);
  const todayY = todayDate.getFullYear();
  const todayM = todayDate.getMonth() + 1;
  const panelYears = Array.from(
    { length: panelCount },
    (_v, i) => host.viewYear + i,
  );

  return html`
    <div class="myp-multi-panels" data-panels=${String(panelCount)}>
      ${panelYears.map(
        (yr, pIdx) => html`
          <div
            class="myp-panel"
            data-panel=${String(pIdx)}
            data-year=${String(yr)}
          >
            <div class="myp-header-title">
              ${mypFormatLocaleNumber(yr, host.locale, host.numberingSystem)}
            </div>
            <div
              class="myp-grid"
              part="grid"
              role="grid"
              aria-label=${String(yr)}
              data-cols=${String(cols)}
              data-view="month"
              @keydown=${(e: KeyboardEvent) => _handleGridKeyDown(host, e)}
              @wheel=${(e: WheelEvent) => _handleGridWheel(host, e)}
              @touchstart=${(e: TouchEvent) => _handleGridTouchStart(host, e)}
              @touchend=${(e: TouchEvent) => _handleGridTouchEnd(host, e)}
            >
              ${applyRenderMultiPanels(yr, host, selectedVal, todayY, todayM)}
            </div>
          </div>
        `,
      )}
    </div>
    ${_renderTodayFooter(host)}
    <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
      ${host._liveAnnouncement}
    </div>
  `;
}

/** Applies render multi panels for _renderMultiPanels. */
function applyRenderMultiPanels(yr: number, host: MonthYearPickerHost, selectedVal: WarMonthYearPickerValue | null, todayY: number, todayM: number) {
  return SHORT_MONTH_NAMES.map((_n, idx) => {
    const m = idx + 1;
    const val = createMonthYearValue(
      yr,
      m,
      host.rangeEndInclusive
    )!;
    const disabled = _isDisabledPeriod(host, val);
    const selected = selectedVal?.year === yr && selectedVal?.month === m;
    const isToday = host.showToday && todayY === yr && todayM === m;
    return html`
                  <button
                    type="button"
                    class="myp-cell"
                    part="cell"
                    role="gridcell"
                    data-key=${val.key}
                    data-today=${isToday ? 'true' : nothing}
                    aria-current=${isToday ? 'date' : nothing}
                    aria-selected=${selected ? 'true' : 'false'}
                    aria-disabled=${disabled ? 'true' : 'false'}
                    @click=${() => {
        if (!disabled) getCommitSelection(host, val, true);
      } }
                  >
                    <span class="myp-cell-label">
                      ${formatLocaleMonth(yr, m, host.locale, 'short')}
                    </span>
                  </button>
                `;
  });
}
