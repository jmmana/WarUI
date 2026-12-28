import { monthNames } from '@warlockcode/warui-core/datetime/format';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dropdownYears } from './header-dropdowns.js';
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { handleFirstMonth, handleMonthStep, handleMovePanels, handleMonthBlocked } from './date-time-picker-month-panels.js';
import { handleWallBounds } from './date-time-picker-segment-editor.js';
import { formatTodayWall } from './date-time-picker-formatting.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleJumpToMonth } from './date-time-picker-month-jumps.js';
import { getFormatLocale } from './date-time-picker-locale.js';

type ShownMonth = ReturnType<typeof wallParts>;

/** Returns the years listed in the year select, always including the shown one. */
function getListedYears(host: DateTimePickerHost, shown: ShownMonth): { listed: number[]; years: number[] } {
  const bounds = handleWallBounds(host);
  const yearOf = (wall: number | undefined) =>
    wall === undefined ? undefined : wallParts(wall).year;
  const listed = dropdownYears(
    host.yearRange,
    wallParts(formatTodayWall(host)).year,
    yearOf(bounds.min),
    yearOf(bounds.max),
    host.yearOrder,
  );
  if (!listed.length)
    handleWarnOnce(host, 'yearRange', 'war-date-time-picker: yearRange and min/max leave no year to list');
  // The year on screen stays listed even when the range does not reach it.
  const years = listed.includes(shown.year)
    ? listed
    : [...listed, shown.year].sort((a, b) =>
        host.yearOrder === 'desc' ? b - a : a - b,
      );
  return { listed, years };
}

/** Renders the month select, or a plain month label. */
function renderMonthSelect(host: DateTimePickerHost, shown: ShownMonth) {
  return host.monthDropdown
    ? html`<select
        part="month-select"
        aria-label=${host.text('month')}
        @change=${(event: Event) => {
          const month = Number((event.target as HTMLSelectElement).value);
          handleJumpToMonth(host, shown.year, month);
        }}
      >
        ${monthNames(getFormatLocale(host), 'long').map(
          (name, i) =>
            html`<option
              value=${i + 1}
              ?disabled=${handleMonthBlocked(host, shown.year, i + 1)}
              .selected=${live(i + 1 === shown.month)}
            >
              ${name}
            </option>`,
        )}
      </select>`
    : html`<span part="month-label"
        >${monthNames(getFormatLocale(host), 'long')[shown.month - 1]}</span
      >`;
}

/** Renders the year select, or a plain year label. */
function renderYearSelect(host: DateTimePickerHost, shown: ShownMonth, listed: number[], years: number[]) {
  return host.yearDropdown
    ? html`<select
        part="year-select"
        aria-label=${host.text('year')}
        ?disabled=${!listed.length}
        @change=${(event: Event) => {
          const year = Number((event.target as HTMLSelectElement).value);
          handleJumpToMonth(host, year, shown.month);
        }}
      >
        ${years.map(
          (year) =>
            html`<option
              value=${year}
              .selected=${live(year === shown.year)}
            >
              ${host.getDigits(String(year))}
            </option>`,
        )}
      </select>`
    : html`<span part="year-label"
        >${host.getDigits(String(shown.year))}</span
      >`;
}

/** Executes renderDropdowns for WarDateTimePicker. */
export function renderDropdowns(host: DateTimePickerHost) {
  const shown = wallParts(handleFirstMonth(host));
  const { listed, years } = getListedYears(host, shown);
  return html`${renderMonthSelect(host, shown)}
  ${renderYearSelect(host, shown, listed, years)}`;
}

/** The name of a button that jumps several months or a year. */
function getFastName(host: DateTimePickerHost, sign: 1 | -1, step: number): string {
  const back = sign < 0;
  if (step === 12)
    return back
      ? host.getUi('previousYear', 'Previous year')
      : host.getUi('nextYear', 'Next year');
  const values = { n: step };
  return back
    ? host.getUi('previousMonths', `Previous ${step} months`, values)
    : host.getUi('nextMonths', `Next ${step} months`, values);
}

/** Executes renderFastJump for WarDateTimePicker. */
export function renderFastJump(host: DateTimePickerHost, sign: 1 | -1) {
  if (!host.showFastJump || host.view !== 'day') return nothing;
  const step = handleMonthStep(host, host.fastJumpStep, 12);
  return html`<button
    type="button"
    part=${sign < 0 ? 'previous-fast' : 'next-fast'}
    aria-label=${getFastName(host, sign, step)}
    @click=${() => {
      handleMovePanels(host, sign, step);
      host.emit('navigation', {
        view: host.view,
        direction: sign < 0 ? 'previous' : 'next',
      });
      host.requestUpdate();
    }}
  >
    ${sign < 0 ? '«' : '»'}
  </button>`;
}
