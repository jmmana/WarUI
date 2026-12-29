import { weekdayNames } from '@warlockcode/warui-core/datetime/format';
import { monthGrid, startOfDay } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getCellColumns, handleCells } from './date-time-picker-period-cells.js';
import { handleHeaderText, handlePeriodTitle } from './date-time-picker-render-panel.js';
import { handleSystem } from './date-time-picker-api-events.js';
import { getContentLang, getFormatLocale } from './date-time-picker-locale.js';
import { handleWeekLabel, handleWeekNumber } from './date-time-picker-week-labels.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { getMultiplePeriods } from './date-time-picker-periods.js';

/** Executes renderLegend for WarDateTimePicker. */
export function renderLegend(host: DateTimePickerHost) {
  const cats = host.dayCategories;
  const heat = host.heatmap?.legend;
  if (!host.showLegend || (!cats && !heat)) return nothing;
  return html`<ul
    part="legend"
    data-position=${host.legendPosition ?? 'bottom'}
    aria-label=${host.getUi('legend', 'Legend')}
  >
    ${Object.entries(cats ?? {}).map(
      ([id, c]) =>
        html`<li part="legend-item">
          <i part="legend-swatch" data-category=${id}></i> ${c.label}
        </li>`,
    )}
    ${heat ? html`<li part="legend-heat">${Array.from({ length: host.heatmap?.steps ?? 5 }, (_, i) => html`<i part="legend-swatch" data-heat=${i}></i>`)}</li>` : nothing}
  </ul>`;
}

/** Executes renderDays for WarDateTimePicker. */
export function renderDays(host: DateTimePickerHost, month: number, multiple: boolean) {
  const { year, month: m } = wallParts(month);
  const label = handleHeaderText(host, month);
  return html`${
    host.monthCaptionTemplate
      ? html`<div part="month-caption">
          ${host.monthCaptionTemplate({ year, month: m, label })}
        </div>`
      : nothing
  }${renderDaysGrid(host, month, multiple)}${
    host.monthFooterTemplate
      ? html`<div part="month-footer">
          ${host.monthFooterTemplate({ year, month: m })}
        </div>`
      : nothing
  }`;
}

/** Returns the week rows of a month, reduced to one row in week-strip mode. */
function getDaysGridWeeks(host: DateTimePickerHost, month: number, multiple: boolean, weekStartsOn: number) {
  const p = wallParts(month);
  const grid = monthGrid(p.year, p.month, {
    weekStartsOn,
    fixedWeeks: host.fixedWeeks,
  });
  if (host.weekStrip && !multiple) {
    const at = startOfDay(host.cursor);
    const row = grid.findIndex((w) => w.some((c) => c.wall === at));
    if (row >= 0) grid.splice(0, grid.length, grid[row]!);
  }
  return grid;
}

/** Returns the weekday header cells in display order. */
function getWeekdayOrder(host: DateTimePickerHost, weekStartsOn: number) {
  const width = ['narrow', 'short', 'long'].includes(host.weekdayFormat)
    ? host.weekdayFormat
    : 'short';
  const names = weekdayNames(getFormatLocale(host), width);
  const full = weekdayNames(getFormatLocale(host), 'long');
  return Array.from({ length: 7 }, (_, i) => {
    const d = (weekStartsOn + i) % 7;
    return {
      label: host.weekdayFormatter?.(d, getFormatLocale(host)) ?? names[d] ?? '',
      full: full[d] ?? '',
    };
  });
}

/** Renders the weekday header row. */
function renderWeekdayHeader(host: DateTimePickerHost, weekStartsOn: number) {
  const weekHeader =
    host.weekNumberHeaderLabel ?? host.i18n.message('dtpWeekShort');
  return html`<div
    role="row"
    class="row head"
    ?data-hidden-header=${!host.showWeekdayHeader}
  >
    ${
      host.showWeekNumbers
        ? html`<span role="columnheader" class="week-number"
            >${weekHeader}</span
          >`
        : nothing
    }
    ${getWeekdayOrder(host, weekStartsOn).map(
      (n, i) =>
        html`<span role="columnheader" abbr=${n.full} aria-label=${n.full}
          ><span
            >${
              host.weekdayHeaderTemplate
                ? host.weekdayHeaderTemplate({
                    weekday: (weekStartsOn + i) % 7,
                    label: n.label,
                  })
                : n.label
            }</span
          ></span
        >`,
    )}
  </div>`;
}

/** Renders one week row with its optional week-number cell. */
function renderWeekRow(host: DateTimePickerHost, week: ReturnType<typeof monthGrid>[number], multiple: boolean) {
  const n = host.showWeekNumbers ? handleWeekLabel(host, week) : undefined;
  return html`<div role="row" class="row">
    ${
      n
        ? host.selectWeekOnWeekNumberClick
          ? html`<span role="rowheader" class="week-slot"><button
              type="button"
              class="week-number"
              data-week-number
              aria-label=${host.i18n.message('dtpWeek', { value: n.text })}
              @click=${() => {
                handleWeekNumber(host, week, n);
              }}
            >
              ${n.text}
            </button></span>`
          : html`<span
              role="rowheader"
              class="week-number"
              data-week-number
              aria-label=${host.i18n.message('dtpWeek', { value: n.text })}
              >${n.text}</span
            >`
        : nothing
    }
    ${week.map((c) =>
      c.outside && (multiple || !host.showAdjacentDays)
        ? html`<span
            role="gridcell"
            class="cell placeholder"
            aria-hidden="true"
          ></span>`
        : host.cell('day', c.wall, String(c.day), c.outside),
    )}
  </div>`;
}

/** Executes renderDaysGrid for WarDateTimePicker. */
export function renderDaysGrid(host: DateTimePickerHost, month: number, multiple: boolean) {
  const weekStartsOn = handleSystem(host).weekStartsOn;
  const grid = getDaysGridWeeks(host, month, multiple, weekStartsOn);
  return html`<div
    role="grid"
    lang=${ifDefined(getContentLang(host))}
    aria-label=${handleHeaderText(host, month)}
    aria-description=${host.getUi('dayView', 'Day view')}
    aria-multiselectable=${ifDefined(getMultiple(host) ? 'true' : undefined)}
    aria-keyshortcuts=${ifDefined(getMultiple(host) && host.modifierSelection ? 'Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown Control+Space' : undefined)}
    @keydown=${host.onGridKey}
  >
    ${renderWeekdayHeader(host, weekStartsOn)}
    ${grid.map((week) => renderWeekRow(host, week, multiple))}
  </div>`;
}

/** The period cells in rows, as `.cells` draws them. */
function getCellRows<T>(items: readonly T[], columns: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / columns) }, (_, i) =>
    items.slice(i * columns, (i + 1) * columns),
  );
}

/** Executes renderCells for WarDateTimePicker. */
export function renderCells(host: DateTimePickerHost) {
  const items = handleCells(host);
  const columns = getCellColumns(host);
  return html`<div
    data-columns=${ifDefined(host.view === 'month' || columns !== 4 ? columns : undefined)}
    role="grid"
    lang=${ifDefined(getContentLang(host))}
    aria-label=${handlePeriodTitle(host)}
    aria-description=${host.getUi(`${host.view}View`, `${host.view[0]!.toUpperCase()}${host.view.slice(1)} view`)}
    aria-multiselectable=${ifDefined(getMultiplePeriods(host) ? 'true' : undefined)}
    class="cells"
    @keydown=${host.onGridKey}
  >
    ${getCellRows(items, columns).map(
      (row) =>
        html`<div role="row" class="cell-row">
          ${row.map((c) => host.cell(host.view, c.wall, c.label, c.outside))}
        </div>`,
    )}
  </div>`;
}
