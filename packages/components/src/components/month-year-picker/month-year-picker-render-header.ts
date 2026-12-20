import { html, nothing } from 'lit';
import type { WarMonthYearPickerTemplateResult } from './month-year-picker-model.js';
import { broaderView, mypFormatLocaleNumber, formatLocaleYearRange } from './month-year-picker-views.js';
import { mypFormatNavMessage, mypFormatYearMonth, mypResolveYearSelectOptions, type WarMonthYearPickerHeaderTemplateContext, type WarMonthYearPickerNavDirection } from './month-year-picker-nav.js';
import { resolveHeaderNav } from './month-year-picker-header-nav.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerRangePoint } from './month-year-picker-range-points.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _resolvedDir, _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { _computePageStart } from './month-year-picker-mode-storage.js';
import { _handleDrillUp } from './month-year-picker-cell-focus.js';
import { getRangeBoundsPoints } from './month-year-picker-range-state.js';
import { _headerTitle } from './month-year-picker-render-chrome.js';

type HeaderTemplate = WarMonthYearPickerTemplateResult;
type NavHandlers = { onPrev: () => void; onNext: () => void; onFastPrev: () => void; onFastNext: () => void };
type NavState = { prevDisabled: boolean; nextDisabled: boolean };

/** Builds the four navigation click handlers. */
function makeNavHandlers(host: MonthYearPickerHost): NavHandlers {
  return {
    onPrev: (): void => {
      host.navigate('prev', 'step');
    },
    onNext: (): void => {
      host.navigate('next', 'step');
    },
    onFastPrev: (): void => {
      host.navigate('prev', 'fast');
    },
    onFastNext: (): void => {
      host.navigate('next', 'fast');
    },
  };
}

/** Renders the user header template, or null when it throws so the default header is used. */
function renderCustomHeader(
  host: MonthYearPickerHost,
  title: string,
  nav: NavState,
  handlers: NavHandlers,
): HeaderTemplate | null {
  if (!host.headerTemplate) return null;
  try {
    const ctx: WarMonthYearPickerHeaderTemplateContext = {
      view: host._internalView,
      visibleRange: host.getVisibleRange(),
      title,
      canPrev: !nav.prevDisabled,
      canNext: !nav.nextDisabled,
      canFastPrev: !nav.prevDisabled,
      canFastNext: !nav.nextDisabled,
      prev: handlers.onPrev,
      next: handlers.onNext,
      fastPrev: handlers.onFastPrev,
      fastNext: handlers.onFastNext,
      zoomOut: () => _handleDrillUp(host),
      today: () => {
        host.goToToday();
      },
    };
    return html`<div class="myp-header" part="header">${host.headerTemplate(ctx)}</div>`;
  } catch (err) {
    console.warn(
      '[war-month-year-picker] headerTemplate threw an error; falling back to default header.',
      err,
    );
    return null;
  }
}

/** Renders the year select used by the selects header mode. */
function renderHeaderSelects(host: MonthYearPickerHost): HeaderTemplate {
  if (host.headerZoom && !host._warnedHeaderModeZoom) {
    host._warnedHeaderModeZoom = true;
    console.warn(
      '[war-month-year-picker] headerZoom is ignored when headerMode is "selects".',
    );
  }
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  const { years, empty } = computeValuesForRenderCenter(host, minPoint, maxPoint);
  return html`
    <div class="myp-header-selects">
      <select
        class="myp-year-select"
        aria-label=${host.messages?.yearSelectLabel ?? 'Year'}
        ?disabled=${empty}
        @change=${emitWarNavigateOfRenderHeaderMain(host)}
      >
        ${applyRenderCenterOfRenderCenterRest(empty, years, host)}
      </select>
    </div>
  `;
}

/** Renders the centre of the header: year select, drill-up button or plain title. */
function renderHeaderCenter(
  host: MonthYearPickerHost,
  title: string,
  canDrill: boolean,
  atTopmost: boolean,
): HeaderTemplate {
  if (host.headerMode === 'selects' && host._internalView === 'month') {
    return renderHeaderSelects(host);
  }

  if (canDrill) {
    return html`
      <button
        type="button"
        class="myp-header-btn"
        data-action="drill-up"
        aria-label=${`Switch to broader view from ${title}`}
        @click=${() => _handleDrillUp(host)}
      >
        ${title}
      </button>
    `;
  }
  return html`
    <span
      class="myp-header-title"
      aria-disabled=${atTopmost ? 'true' : nothing}
    >
      ${title}
    </span>
  `;
}

/** Renders one navigation button of the header. */
function renderNavButton(
  host: MonthYearPickerHost,
  kind: 'fast-prev' | 'prev' | 'next' | 'fast-next',
  aria: string,
  disabled: boolean,
  onClick: () => void,
  icon: Parameters<MonthYearPickerHost['_renderNavIcon']>[0],
  fallback: string,
): HeaderTemplate {
  return html`
    <button
      type="button"
      class="myp-nav-btn"
      data-nav=${kind}
      aria-label=${aria}
      aria-disabled=${disabled ? 'true' : nothing}
      ?disabled=${disabled}
      @click=${onClick}
    >
      ${host._renderNavIcon(icon, fallback)}
    </button>
  `;
}

/** Resolves the header title, a year range when several panels are shown. */
function resolveHeaderTitle(host: MonthYearPickerHost, panelCount: number): string {
  return panelCount > 1 && host._internalView === 'month'
    ? formatLocaleYearRange(
        host.viewYear,
        host.viewYear + panelCount - 1,
        host.locale,
        host.numberingSystem,
      )
    : _headerTitle(host);
}

/** Executes _renderHeader for WarMonthYearPicker. */
export function _renderHeader(host: MonthYearPickerHost): WarMonthYearPickerTemplateResult | typeof nothing {
  if (host._internalMode === 'month' && host._internalView === 'month') {
    return nothing;
  }

  const panelCount = Math.max(1, Math.min(4, Math.floor(host.panels || 1)));
  const isRtl = _resolvedDir(host) === 'rtl';
  const handlers = makeNavHandlers(host);

  const { stepYears, fastYears, prevTargetYear, nextTargetYear, prevDisabled, nextDisabled } = resolveHeaderNav(host, panelCount);

  const atTopmost = broaderView(host._internalView, host.topmostView) === null;
  const canDrill = host.allowDrillUp && host.headerZoom && !atTopmost;
  const title = resolveHeaderTitle(host, panelCount);

  const custom = renderCustomHeader(host, title, { prevDisabled, nextDisabled }, handlers);
  if (custom) return custom;

  const { fastPrevAria, prevAria, nextAria, fastNextAria } = computePrevAria(host, prevTargetYear, stepYears, nextTargetYear, fastYears);
  const fast = host.showFastNav && host.showNavButtons;

  return html`
    <div class="myp-header" part="header" data-rtl=${isRtl ? 'true' : 'false'}>
      <div class="myp-nav-group">
        ${fast
          ? renderNavButton(host, 'fast-prev', fastPrevAria, prevDisabled, handlers.onFastPrev, host.fastPrevIcon, isRtl ? '»' : '«')
          : nothing}
        ${host.showNavButtons
          ? renderNavButton(host, 'prev', prevAria, prevDisabled, handlers.onPrev, host.prevIcon, isRtl ? '›' : '‹')
          : nothing}
      </div>
      ${renderHeaderCenter(host, title, canDrill, atTopmost)}
      <div class="myp-nav-group">
        ${host.showNavButtons
          ? renderNavButton(host, 'next', nextAria, nextDisabled, handlers.onNext, host.nextIcon, isRtl ? '‹' : '›')
          : nothing}
        ${fast
          ? renderNavButton(host, 'fast-next', fastNextAria, nextDisabled, handlers.onFastNext, host.fastNextIcon, isRtl ? '«' : '»')
          : nothing}
      </div>
    </div>
  `;
}

/** Computes values for render center for renderCenter. */
function computeValuesForRenderCenter(host: MonthYearPickerHost, minPoint: WarMonthYearPickerRangePoint | null, maxPoint: WarMonthYearPickerRangePoint | null): { years: number[]; empty: boolean } {
  return mypResolveYearSelectOptions(
    host.yearSelectRange,
    host.yearSelectOrder,
    getTodayDate(host).getFullYear(),
    minPoint ? minPoint.year : null,
    maxPoint ? maxPoint.year : null
  );
}

/** Applies render center of render center rest for renderCenter. */
function applyRenderCenterOfRenderCenterRest(empty: boolean, years: number[], host: MonthYearPickerHost) {
  return empty
    ? html`<option disabled selected>No years available</option>`
    : years.map(
      (y) => html`<option value=${String(y)} ?selected=${y === host.viewYear}>
                      ${mypFormatLocaleNumber(y, host.locale, host.numberingSystem)}
                    </option>`
    );
}

/** Emits war navigate of render header main for _renderHeader. */
function emitWarNavigateOfRenderHeaderMain(host: MonthYearPickerHost) {
  return (e: Event) => {
    const yr = Number((e.target as HTMLSelectElement).value);
    if (!Number.isInteger(yr)) return;
    const fromYear = host.viewYear;
    const navDetail = {
      from: { year: fromYear, month: 1 },
      to: { year: yr, month: 1 },
      direction: (yr >= fromYear ? 'next' : 'prev') as WarMonthYearPickerNavDirection,
      kind: 'select' as const,
      view: host._internalView,
      viewYear: yr,
      viewDate: mypFormatYearMonth(yr, 1),
    };
    if (!host._emit('war-navigate', navDetail, true)) return;
    if (host.viewDate === undefined || host.viewDate === null) {
      host.viewYear = yr;
      host._pageStartYear = _computePageStart(host, yr, host.yearsPerPage);
    }
    _scheduleNavAnnouncement(host, `Showing ${yr}`);
    void host.updateComplete.then(() => {
      if (!host._destroyed) host._emit('war-navigated', navDetail);
    });
  };
}

/** Computes prev aria for _renderHeader. */
function computePrevAria(host: MonthYearPickerHost, prevTargetYear: number | null, stepYears: number, nextTargetYear: number | null, fastYears: number) {
  const prevAria = mypFormatNavMessage(
    host.messages?.prevLabel,
    prevTargetYear !== null && host.skipDisabledPages
      ? `Previous available year, ${prevTargetYear}`
      : host.prevLabel,
    {
      year: prevTargetYear ?? host.viewYear - stepYears,
      range: `${host._pageStartYear - stepYears}–${host._pageStartYear - 1}`,
    }
  );
  const nextAria = mypFormatNavMessage(
    host.messages?.nextLabel,
    nextTargetYear !== null && host.skipDisabledPages
      ? `Next available year, ${nextTargetYear}`
      : host.nextLabel,
    {
      year: nextTargetYear ?? host.viewYear + stepYears,
      range: `${host._pageStartYear + stepYears}–${host._pageStartYear + stepYears * 2 - 1}`,
    }
  );
  const fastPrevAria = mypFormatNavMessage(
    host.messages?.fastPrevLabel,
    host.fastPrevLabel === 'Previous fast'
      ? `Back ${fastYears} years`
      : host.fastPrevLabel,
    { year: host.viewYear - fastYears, range: String(fastYears) }
  );
  const fastNextAria = mypFormatNavMessage(
    host.messages?.fastNextLabel,
    host.fastNextLabel === 'Next fast'
      ? `Forward ${fastYears} years`
      : host.fastNextLabel,
    { year: host.viewYear + fastYears, range: String(fastYears) }
  );
  return { fastPrevAria, prevAria, nextAria, fastNextAria };
}
