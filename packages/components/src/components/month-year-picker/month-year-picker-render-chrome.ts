import type { MonthYearPickerHost } from './month-year-picker-host.js';
export { getHeaderTitle as _headerTitle, renderNavigationIcon as _renderNavIcon } from './month-year-picker-header-title.js';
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
import { _todayDate } from './month-year-picker-view-api.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _getAllowedModes } from './month-year-picker-mode-storage.js';
import { _applyModeTransition } from './month-year-picker-view-stepping.js';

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
/** Executes _renderTodayFooter for WarMonthYearPicker. */
export function _renderTodayFooter(
  host: MonthYearPickerHost,
): WarMonthYearPickerTemplateResult | typeof nothing {
  if (!host.showTodayButton) return nothing;
  const today = _todayDate(host);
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
