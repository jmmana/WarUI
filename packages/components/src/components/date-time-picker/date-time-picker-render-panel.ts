import { getDatetimeLayout } from './date-time-picker-layout.js';
import { getSelectionMode } from './date-time-picker-multi-select.js';
import { formatTokens, monthNames } from '@warlockcode/warui-core/datetime/format';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getFormatLocale, getTranslated } from './date-time-picker-locale.js';
import { handleDragEnd } from './date-time-picker-drag-selection.js';
import { renderAvailability } from './date-time-picker-availability-render.js';
import { handleWithPresets } from './date-time-picker-preset-dropdown.js';
import { renderTime } from './date-time-picker-time-render.js';
import { renderCalendar } from './date-time-picker-calendar-months.js';
import { renderRangeExtras, renderRangeTime } from './date-time-picker-range-panel.js';
import { renderCompare } from './date-time-picker-compare-render.js';
import { renderLegend } from './date-time-picker-calendar-days.js';
import { renderActions } from './date-time-picker-render-slots.js';
import { getFormatOptions, handleSelectedWall } from './date-time-picker-formatting.js';
import { handleYearPage } from './date-time-picker-month-navigation.js';

/** Executes renderSwitcher for WarDateTimePicker. */
export function renderSwitcher(host: DateTimePickerHost) {
  const modes = host.allowedModes;
  if (!modes || modes.length < 2 || host.showModeSwitcher === false)
    return nothing;
  return html`<div
    class="modes"
    part="mode-switcher"
    role="group"
    aria-label=${host.getUi('pickerMode', 'Picker mode')}
  >
    ${modes.map(
      (m) =>
        html`<button
          type="button"
          aria-pressed=${m === host.mode ? 'true' : 'false'}
          @click=${() => {
            host.setMode(m);
          }}
        >
          ${m}
        </button>`,
    )}
  </div>`;
}

/** Renders the picked date or time inside its tab; nothing while the value is empty. */
function renderTabValue(host: DateTimePickerHost, name: 'date' | 'time') {
  const wall = host.draft ?? handleSelectedWall(host);
  if (wall === undefined) return nothing;
  const style: Intl.DateTimeFormatOptions = name === 'date' ? { dateStyle: 'medium' } : { timeStyle: 'short', ...(host.hourCycle && host.hourCycle !== 'auto' ? { hourCycle: host.hourCycle } : {}) };
  return html` <span part="tab-value">${new Intl.DateTimeFormat(getFormatLocale(host), { ...style, timeZone: 'UTC' }).format(wall)}</span>`;
}

/** Renders the grabber and the date or time tabs above the panel body. */
function renderPanelTabs(host: DateTimePickerHost, both: boolean) {
  return html`${
      host.swipeDismiss && host.resolvedVariant === 'mobile'
        ? html`<button
            type="button"
            part="grabber"
            aria-label=${host.getUi('cancel', 'Close')}
            @click=${() => {
              host.hide();
            }}
          >
            ―
          </button>`
        : nothing
    }
    ${renderSwitcher(host)}
    ${
      both && getDatetimeLayout(host) === 'tabs'
        ? html`<div role="tablist" class="tabs" aria-label=${host.getUi('dateOrTime', 'Date or time')}>
            ${(['date', 'time'] as const).map(
              (name) =>
                html`<button
                  type="button"
                  role="tab"
                  aria-selected=${host.tab === name ? 'true' : 'false'}
                  @click=${() => {
                    host.tab = name;
                  }}
                >
                  ${name}${host.showTabValues ? renderTabValue(host, name) : nothing}
                </button>`,
            )}
          </div>`
        : nothing
    }`;
}

/** Renders the calendar and time panels in their configured order. */
function renderPanelBody(host: DateTimePickerHost, hasDate: boolean, hasTime: boolean, both: boolean) {
  const layout = getDatetimeLayout(host);
  // A time range has its own two fields: no panel for one time beside them.
  if (hasTime && getSelectionMode(host) === 'range' && host.showRangeTime && (host.mode === 'time' || host.endpointTabs))
    hasTime = false;
  return html`<div class="body" data-time-position=${host.timePanelPosition}>
    ${
      hasTime &&
      host.timePanelPosition === 'start' &&
      (!both || layout !== 'tabs' || host.tab === 'time')
        ? renderTime(host)
        : nothing
    }
    ${
      hasDate && (!both || layout !== 'tabs' || host.tab === 'date')
        ? renderCalendar(host)
        : nothing
    }
    ${
      hasTime &&
      host.timePanelPosition !== 'start' &&
      (!both || layout !== 'tabs' || host.tab === 'time')
        ? renderTime(host)
        : nothing
    }
  </div>`;
}

/** Renders the range error, footer template, reason and confirm footer. */
function renderPanelFooter(host: DateTimePickerHost) {
  const error = getSelectionMode(host) === 'range' ? host.getRangeError() : undefined;
  return html`${error ? html`<div part="range-error" role="alert">${error}</div>` : nothing}
    ${host.footerTemplate ? html`<div part="footer-template">${host.footerTemplate()}</div>` : nothing}
    ${
      host.showDisabledReason
        ? html`<div part="reason" role="status"></div>`
        : nothing
    }
    ${renderActions(host)}
    <slot name="footer"></slot>
    ${
      (host.showFooter ?? host.commitMode === 'confirm')
        ? html`<div class="footer" part="footer">
            <button type="button" part="cancel" @click=${host.onCancel}>
              ${host.cancelLabel ?? host.getUi('cancel', 'Cancel')}
            </button>
            <button type="button" part="confirm" @click=${host.onConfirm}>
              ${host.okLabel ?? host.getUi('ok', 'OK')}
            </button>
          </div>`
        : nothing
    }`;
}

/** Executes renderPanel for WarDateTimePicker. */
export function renderPanel(host: DateTimePickerHost) {
  const hasDate = host.mode !== 'time';
  const hasTime = host.mode === 'time' || host.mode === 'datetime';
  const both = hasDate && hasTime;
  return html`<div
    class="panel"
    part="panel"
    data-mode=${host.mode}
    data-layout=${both ? getDatetimeLayout(host) : 'single'}
    data-variant=${host.resolvedVariant}
    ?data-align=${both && host.timePanelLayout !== undefined}
    dir=${ifDefined(getTranslated(host) && host.i18n.direction === 'rtl' ? 'rtl' : undefined)}
    @pointerdown=${host.handlePanelDown}
    @pointerup=${(event: PointerEvent) => {
      host.handlePanelUp(event);
      handleDragEnd(host, event);
    }}
  >
    ${renderPanelTabs(host, both)}
    ${renderAvailability(host)}
    ${handleWithPresets(host, renderPanelBody(host, hasDate, hasTime, both))}
    ${renderRangeExtras(host)} ${renderRangeTime(host)}
    ${renderCompare(host)} ${renderLegend(host)}
    ${renderPanelFooter(host)}
  </div>`;
}

/** Executes headerText for WarDateTimePicker. */
export function handleHeaderText(host: DateTimePickerHost, month: number): string {
  const pattern =
    host.view === 'day'
      ? host.headerFormats?.day
      : host.view === 'month'
        ? host.headerFormats?.month
        : undefined;
  if (pattern) return formatTokens(month, pattern, getFormatOptions(host));
  if (month === host.cursor) return handlePeriodTitle(host);
  return formatTokens(month, 'MMMM yyyy', getFormatOptions(host));
}

/** Executes periodTitle for WarDateTimePicker. */
export function handlePeriodTitle(host: DateTimePickerHost): string {
  const f = getFormatOptions(host);
  const p = wallParts(host.cursor);
  switch (host.view) {
    case 'day':
      return formatTokens(host.cursor, 'MMMM yyyy', f);
    case 'quarter':
      if (host.fiscalYearStartMonth > 1) {
        const start =
          p.month >= host.fiscalYearStartMonth ? p.year : p.year - 1;
        return `FY${host.fiscalYearLabel === 'end-year' ? start + 1 : start}`;
      }
      return String(p.year);
    case 'month':
      return String(p.year);
    case 'year': {
      const page = handleYearPage(host, p.year);
      return `${page.first} – ${page.last}`;
    }
    case 'decade': {
      const c = Math.floor(p.year / 100) * 100;
      return `${c} – ${c + 99}`;
    }
  }
}

/** The columns of the period grid, which the arrow keys follow. */
export function getCellColumns(host: DateTimePickerHost): number {
  return host.view === 'month' && host.monthColumns === 3 ? 3 : 4;
}

/** Executes cells for WarDateTimePicker. */
export function handleCells(host: DateTimePickerHost): { wall: number; label: string; outside?: boolean }[] {
  const p = wallParts(host.cursor);
  const make = (year: number, month: number) =>
    partsToWall({ year, month, day: 1 }) ?? 0;
  switch (host.view) {
    case 'month':
      return monthNames(getFormatLocale(host), host.monthFormat).map(
        (label, i) => ({
          wall: make(p.year, i + 1),
          label,
        }),
      );
    case 'quarter': {
      const fs = host.fiscalYearStartMonth;
      const startYear = p.month >= fs ? p.year : p.year - 1;
      return [0, 1, 2, 3].map((i) => {
        const m0 = fs - 1 + i * 3;
        return {
          wall: make(startYear + Math.floor(m0 / 12), (m0 % 12) + 1),
          label:
            host.quarterLabelFormatter?.(
              i + 1,
              make(startYear + Math.floor(m0 / 12), (m0 % 12) + 1),
            ) ?? `Q${i + 1}`,
        };
      });
    }
    case 'year': {
      const page = handleYearPage(host, p.year);
      return Array.from({ length: page.count }, (_, i) => ({
        wall: make(page.start + i, 1),
        label: String(page.start + i),
        outside: page.padded && (i === 0 || i === page.count - 1),
      }));
    }
    case 'decade': {
      const c = Math.floor(p.year / 100) * 100;
      return Array.from({ length: 12 }, (_, i) => ({
        wall: make(c - 10 + i * 10, 1),
        label:
          host.decadeLabelFormatter?.(c - 10 + i * 10) ??
          `${c - 10 + i * 10}s`,
        outside: i === 0 || i === 11,
      }));
    }
    default:
      return [];
  }
}
