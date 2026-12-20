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
  DEFAULT_MODE_LABELS,
  createYearValue,
  createMonthYearValue,
} from './month-year-picker-model.js';
import { nothing, html } from 'lit';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';
import { getTodayDate } from './month-year-picker-view-api.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _getAllowedModes } from './month-year-picker-mode-storage.js';
import { _applyModeTransition } from './month-year-picker-view-stepping.js';

/** Executes _headerTitle for WarMonthYearPicker. */
export function _headerTitle(host: MonthYearPickerHost): string {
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

/** Executes _renderSwitcher for WarMonthYearPicker. */
export function _renderSwitcher(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult | typeof nothing {
  if (!host.showModeSwitcher) return nothing;
  const allowed = _getAllowedModes(host);
  return html`
    <div
      class="myp-switcher"
      part="switcher"
      role="group"
      aria-label="Selection mode"
    >
      ${allowed.map((m) => {
        const text = host.modeLabels?.[m] ?? DEFAULT_MODE_LABELS[m];
        const active = m === host._internalMode;
        return html`
          <button
            type="button"
            class="myp-mode-btn"
            data-mode=${m}
            aria-pressed=${active ? 'true' : 'false'}
            @click=${() => _applyModeTransition(host, m, 'user')}
          >
            ${text}
          </button>
        `;
      })}
    </div>
  `;
}
/** Executes _renderNavIcon for WarMonthYearPicker. */
export function _renderNavIcon(
  host: MonthYearPickerHost,
  custom: WarMonthYearPickerIconRenderFn | string | null,
  fallback: string,
): WarMonthYearPickerTemplateResult {
  const content =
    typeof custom === 'function' ? custom() : (custom ?? fallback);
  return html`<span class="myp-nav-icon" aria-hidden="true">${content}</span>`;
}
/** Executes _renderTodayFooter for WarMonthYearPicker. */
export function _renderTodayFooter(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult | typeof nothing {
  if (!host.showTodayButton) return nothing;
  const today = getTodayDate(host);
  const yr = today.getFullYear();
  const mo = today.getMonth() + 1;
  const candidate =
    host.deepestView === 'year' || host._internalMode === 'year'
      ? createYearValue(yr, host.rangeEndInclusive)
      : createMonthYearValue(yr, mo, host.rangeEndInclusive);
  const todayDisabled = !candidate || _isDisabledPeriod(host, candidate);
  const monthLabel = formatLocaleMonth(yr, mo, host.locale, 'long');
  const btnText =
    host.todayButtonMode === 'select' && host.todayLabel === 'This month'
      ? 'Select host month'
      : host.todayLabel;
  const ariaText =
    host.todayButtonMode === 'select'
      ? `Select host month, ${monthLabel} ${yr}`
      : `Go to host month, ${monthLabel} ${yr}`;

  return html`
    <div class="myp-footer" part="footer">
      <button
        type="button"
        class="myp-today-btn"
        data-action="today"
        aria-label=${ariaText}
        aria-disabled=${todayDisabled ? 'true' : nothing}
        ?disabled=${todayDisabled}
        title=${todayDisabled ? 'Current date is outside allowed range' : nothing}
        @click=${() => {
          host.goToToday();
        }}
      >
        ${btnText}
      </button>
    </div>
  `;
}
