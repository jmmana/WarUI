import { weekdayNames } from '@warlockcode/warui-core/datetime/format';
import { monthGrid, startOfDay } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { handleCells, handleHeaderText, handlePeriodTitle } from './date-time-picker-render-panel.js';
import { handleSystem } from './date-time-picker-api-events.js';
import { getFormatLocale, handleWeekLabel, handleWeekNumber } from './date-time-picker-locale.js';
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
    aria-label="Legend"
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

/** Executes renderDaysGrid for WarDateTimePicker. */
export function renderDaysGrid(host: DateTimePickerHost, month: number, multiple: boolean) {
  const p = wallParts(month);
  const system = handleSystem(host);
  const grid = monthGrid(p.year, p.month, {
    weekStartsOn: system.weekStartsOn,
    fixedWeeks: host.fixedWeeks,
  });
  if (host.weekStrip && !multiple) {
    const at = startOfDay(host.cursor);
    const row = grid.findIndex((w) => w.some((c) => c.wall === at));
    if (row >= 0) grid.splice(0, grid.length, grid[row]!);
  }
  const width = ['narrow', 'short', 'long'].includes(host.weekdayFormat)
    ? host.weekdayFormat
    : 'short';
  const names = weekdayNames(getFormatLocale(host), width);
  const full = weekdayNames(getFormatLocale(host), 'long');
  const order = Array.from({ length: 7 }, (_, i) => {
    const d = (system.weekStartsOn + i) % 7;
    return {
      label: host.weekdayFormatter?.(d, getFormatLocale(host)) ?? names[d] ?? '',
      full: full[d] ?? '',
    };
  });
  const interactive = host.selectWeekOnWeekNumberClick;
  const weekHeader =
    host.weekNumberHeaderLabel ?? host.i18n.message('dtpWeekShort');
  return html`<div
    role="grid"
    aria-label=${handleHeaderText(host, month)}
    aria-multiselectable=${ifDefined(getMultiple(host) ? 'true' : undefined)}
    aria-keyshortcuts=${ifDefined(getMultiple(host) && host.modifierSelection ? 'Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown Control+Space' : undefined)}
    @keydown=${host.onGridKey}
  >
    <div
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
      ${order.map(
        (n, i) =>
          html`<span role="columnheader" abbr=${n.full} aria-label=${n.full}
            ><span aria-hidden="true"
              >${
                host.weekdayHeaderTemplate
                  ? host.weekdayHeaderTemplate({
                      weekday: (system.weekStartsOn + i) % 7,
                      label: n.label,
                    })
                  : n.label
              }</span
            ></span
          >`,
      )}
    </div>
    ${grid.map((week) => {
      const n = host.showWeekNumbers ? handleWeekLabel(host, week) : undefined;
      return html`<div role="row" class="row">
        ${
          n
            ? interactive
              ? html`<button
                  type="button"
                  class="week-number"
                  data-week-number
                  aria-label=${host.i18n.message('dtpWeek', { value: n.text })}
                  @click=${() => {
                    handleWeekNumber(host, week, n);
                  }}
                >
                  ${n.text}
                </button>`
              : html`<span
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
    })}
  </div>`;
}

/** Executes renderCells for WarDateTimePicker. */
export function renderCells(host: DateTimePickerHost) {
  const items = handleCells(host);
  return html`<div
    role="grid"
    aria-label=${handlePeriodTitle(host)}
    aria-multiselectable=${ifDefined(getMultiplePeriods(host) ? 'true' : undefined)}
    class="cells"
    @keydown=${host.onGridKey}
  >
    ${items.map((c) => host.cell(host.view, c.wall, c.label, c.outside))}
  </div>`;
}
