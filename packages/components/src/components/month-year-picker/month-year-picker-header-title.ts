import { html } from 'lit';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  sanitizeHeaderHtml,
  formatLocaleYearRange,
  mypFormatLocaleNumber,
  formatLocaleMonth,
} from './month-year-picker-views.js';
import {
  resolveFiscalCalendarYears,
  type WarMonthYearPickerTemplateResult,
} from './month-year-picker-model.js';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';

/** Returns the header label of the visible period. */
export function getHeaderTitle(host: MonthYearPickerHost): string {
  const { periodStart, periodEnd, loc } = computeLoc(host);

  if (host.headerFormat) {
    try {
      const formatted = sanitizeHeaderHtml(
        host.headerFormat(applyHeaderTitle(host, periodStart, periodEnd, loc)),
      );
      if (formatted.length > 0) return formatted;
    } catch (err) {
      console.warn(
        '[war-month-year-picker] headerFormat threw an error; using default header label.',
        err,
      );
    }
  }

  if (
    host._internalView === 'century' ||
    host._internalView === 'decade' ||
    host._internalView === 'year'
  ) {
    return formatLocaleYear(periodStart, periodEnd, host);
  }
  if (host._internalMode === 'fiscal') {
    const cfg = host._fiscalConfig();
    const { calendarStartYear, calendarEndYear } = resolveFiscalCalendarYears(
      host.viewYear,
      cfg.fiscalYearStartMonth,
      cfg.fiscalYearNaming,
    );
    if (host.fiscalYearLabelFormatter) {
      return host.fiscalYearLabelFormatter(
        host.viewYear,
        calendarStartYear,
        calendarEndYear,
      );
    }
    return `FY ${host.viewYear}`;
  }
  return mypFormatLocaleNumber(
    host.viewYear,
    host.locale,
    host.numberingSystem,
  );
}
/** Formats locale year for _headerTitle. */
function formatLocaleYear(periodStart: number, periodEnd: number, host: MonthYearPickerHost): string {
  return formatLocaleYearRange(
    periodStart,
    periodEnd,
    host.locale,
    host.numberingSystem
  );
}

/** Applies header title for _headerTitle. */
function applyHeaderTitle(host: MonthYearPickerHost, periodStart: number, periodEnd: number, loc: string): { view: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerView; periodStart: number; periodEnd: number; locale: string; } {
  return {
    view: host._internalView,
    periodStart,
    periodEnd,
    locale: loc,
  };
}

/** Computes loc for _headerTitle. */
function computeLoc(host: MonthYearPickerHost) {
  const loc = host.locale || 'en-US';
  let periodStart = host.viewYear;
  let periodEnd = host.viewYear;
  if (host._internalView === 'century') {
    periodStart = host._centuryStartYear;
    periodEnd = host._centuryStartYear + 999;
  } else if (host._internalView === 'decade') {
    periodStart = host._decadeStartYear;
    periodEnd = host._decadeStartYear + 99;
  } else if (host._internalView === 'year') {
    periodStart = host._pageStartYear;
    periodEnd = host._pageStartYear + Math.max(1, host.yearsPerPage) - 1;
  }
  return { periodStart, periodEnd, loc };
}

/** Renders a navigation button icon, custom or default. */
export function renderNavigationIcon(
  host: MonthYearPickerHost,
  custom: WarMonthYearPickerIconRenderFn | string | null,
  fallback: string,
): WarMonthYearPickerTemplateResult {
  const content =
    typeof custom === 'function' ? custom() : (custom ?? fallback);
  return html`<span class="myp-nav-icon" aria-hidden="true">${content}</span>`;
}
