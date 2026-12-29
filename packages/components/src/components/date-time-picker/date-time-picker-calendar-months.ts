import { getContentLang, getFormatLocale, getTranslated, hasAppText } from './date-time-picker-locale.js';
import { resolveViews, viewLadder } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { handleListLeave, handleListScroll, syncMonthList } from './scroll-month-list.js';
import { virtualWindow } from './range-more.js';
import { getPanelCount, getScrollTotal, handleFirstMonth } from './date-time-picker-month-panels.js';
import { getViewWindow } from './date-time-picker-month-navigation.js';
import { handleHeaderText } from './date-time-picker-render-panel.js';
import { renderCells, renderDays } from './date-time-picker-calendar-days.js';
import { getLadder, handleViewConfig } from './date-time-picker-constraints.js';
import { renderDropdowns, renderFastJump } from './date-time-picker-render-dropdowns.js';
import { handleAutoNavigate } from './date-time-picker-drag-selection.js';
import { handleChangeView } from './date-time-picker-periods.js';
import { renderWheel } from './date-time-picker-wheel.js';

/** Renders one month of the scroll list; outside the window only its title. */
function renderListMonth(host: DateTimePickerHost, month: number, index: number, live: boolean) {
  return html`<div class="month" part="month" data-index=${index} data-rendered=${live}>
    <div class="month-title" lang=${ifDefined(getContentLang(host))}>${handleHeaderText(host, month)}</div>
    ${live ? renderDays(host, month, true) : nothing}
  </div>`;
}

/** Executes renderScrollMonths for WarDateTimePicker. */
export function renderScrollMonths(host: DateTimePickerHost) {
  const visible = Math.ceil(host.scrollViewport / host.monthPx) || 1;
  const single = host.mode === 'date'; // there a list past `scrollMonths` is windowed
  const getWindow = () => {
    const total = getScrollTotal(host);
    return host.virtualize || (single && total > (host.scrollMonths || 12))
      ? virtualWindow(
          host.scrollTopMonth,
          visible,
          Math.max(0, host.overscanMonths ?? 1),
          total,
        )
      : { start: 0, end: total, count: total };
  };
  if (single) {
    const before = getWindow();
    syncMonthList(host, (index) => index >= before.start && index < before.end);
  }
  const p = wallParts((host.scrollBase ??= host.cursor));
  const total = getScrollTotal(host);
  const win = getWindow();
  // Mode "date": the window alone is in the DOM, between two spacers.
  const compact = single && win.end - win.start < total;
  const space = (months: number) =>
    html`<div style="flex:none;height:${months * host.monthPx}px"></div>`;
  const from = compact ? win.start : 0;
  const list = Array.from({ length: (compact ? win.end : total) - from }, (_, i) => from + i);
  return html`<div
    class="months"
    part="months"
    role="group"
    aria-label=${single ? host.label || host.getUi('calendar', 'Calendar') : nothing}
    data-scroll
    data-sticky=${ifDefined(host.stickyMonthHeaders ? '' : undefined)}
    data-orientation="vertical"
    @scroll=${(event: Event) => {
      host.onMonthsScroll(event);
      if (single) handleListScroll(host, event.currentTarget as Element);
    }}
  >
    ${compact ? space(win.start) : nothing}
    ${repeat(
      list,
      (i) => Date.UTC(p.year, p.month - 1 + i, 1),
      (i) =>
        renderListMonth(host, Date.UTC(p.year, p.month - 1 + i, 1), i, i >= win.start && i < win.end),
    )}
    ${compact ? space(total - win.end) : nothing}
  </div>`;
}

/** The gap and the grid of the month panels, when either was asked for. */
function getMonthsStyle(host: DateTimePickerHost): string | undefined {
  const gap = host.panelGap === undefined ? '' : `gap: ${host.panelGap}px;`;
  const grid = host.monthsPerRow ? `display: grid; grid-template-columns: repeat(${host.monthsPerRow}, auto);` : '';
  return `${grid}${gap}` || undefined;
}

/** Executes renderMonths for WarDateTimePicker. */
export function renderMonths(host: DateTimePickerHost) {
  if (host.scrollMode && host.view === 'day')
    return renderScrollMonths(host);
  if (host.mode === 'date' && host.scrollBase !== undefined) handleListLeave(host);
  host.scrollBase = undefined;
  const count = getPanelCount(host);
  if (count === 1) return renderDays(host, host.cursor, false);
  const left = handleFirstMonth(host);
  const p = wallParts(left);
  const orientation = host.panelOrientation;
  const vertical =
    orientation === 'vertical' ||
    (orientation !== 'horizontal' && host.narrow);
  return html`<div
    class="months"
    part="months"
    role="group"
    aria-label=${`${handleHeaderText(host, left)} – ${handleHeaderText(host, Date.UTC(p.year, p.month - 2 + count, 1))}`}
    data-orientation=${vertical ? 'vertical' : (orientation ?? 'auto')}
    style=${ifDefined(getMonthsStyle(host))}
  >
    ${Array.from({ length: count }, (_, i) => {
      const month = Date.UTC(p.year, p.month - 1 + i, 1);
      const first = i === 0 ? left : month;
      return html`<div class="month" part="month">
        <div class="month-title" lang=${ifDefined(getContentLang(host))}>${handleHeaderText(host, first)}</div>
        ${renderDays(host, first, true)}
      </div>`;
    })}
  </div>`;
}

const NAV_UNIT_LABELS: Record<ViewName, string> = {
  day: 'month',
  month: 'year',
  quarter: 'year',
  year: 'decade',
  decade: 'century',
};

/** Whether min or max leaves nothing to reach that way; in the day view only one month of mode "date". */
function isPastLimit(host: DateTimePickerHost, direction: 'previous' | 'next') {
  const limit = direction === 'previous' ? host.model?.limits.min : host.model?.limits.max;
  if (limit === undefined) return false;
  if (
    host.view === 'day' &&
    (host.mode !== 'date' || host.numberOfMonths !== undefined || host.navigationStep !== undefined || host.weekStrip)
  )
    return false;
  const shown = getViewWindow(host);
  const wall = host.model!.toWall(limit);
  return direction === 'previous' ? shown.start - 1 < wall : shown.end + 1 > wall;
}

/** The month a button leads to, written as the picker's locale writes it. */
function getMonthName(host: DateTimePickerHost, month: number): string {
  const locale = getFormatLocale(host);
  if (!locale || host.headerFormats?.day) return handleHeaderText(host, month);
  const format = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return format.format(month);
}

/** The default name of a navigation button, with the month it leads to when asked. */
function getNavName(host: DateTimePickerHost, direction: 'previous' | 'next'): string {
  const unit = NAV_UNIT_LABELS[host.view];
  const fallback = direction === 'previous' ? `Previous ${unit}` : `Next ${unit}`;
  const own = host.ariaLabels?.[direction];
  const name = own ?? host.getUi(direction, fallback, { unit: host.text(unit) });
  if (!host.navTargetLabels || host.view !== 'day') return name;
  // With another step the month one press leads to is not the next one.
  if (host.numberOfMonths !== undefined || host.navigationStep !== undefined) return name;
  const first = wallParts(handleFirstMonth(host));
  const target = Date.UTC(first.year, first.month - 1 + (direction === 'previous' ? -1 : 1), 1);
  const month = host.getDigits(getMonthName(host, target));
  // An app that words `previous` or `next` keeps its words until it words these too.
  const appWorded = getTranslated(host) && hasAppText(host, direction) && !hasAppText(host, `${direction}Target`);
  if (own !== undefined || appWorded) return `${name}, ${month}`;
  return direction === 'previous'
    ? host.getUi('previousTarget', `Previous month, ${month}`, { month })
    : host.getUi('nextTarget', `Next month, ${month}`, { month });
}

/** Says why a button at `min` or `max` did nothing. */
function handleLimit(host: DateTimePickerHost, direction: 'previous' | 'next') {
  const previous = direction === 'previous';
  // Above the day view the button does not stop at a month.
  const text =
    host.view === 'day'
      ? host.getUi(previous ? 'earliest' : 'latest', previous ? 'Earliest available month' : 'Latest available month')
      : host.getUi(previous ? 'beforeMin' : 'afterMax', previous ? 'Before the earliest date' : 'After the latest date');
  void host.sendAnnouncement(text);
}

/** Renders the previous or next navigation button. */
function renderNavButton(host: DateTimePickerHost, direction: 'previous' | 'next') {
  // A scrolled list has no pages to step through.
  if (host.scrollMode && host.mode === 'date' && host.view === 'day') return nothing;
  const isPrevious = direction === 'previous';
  const custom = isPrevious ? host.prevLabel : host.nextLabel;
  // Not the disabled attribute: the button in use would drop focus to the page.
  const off = isPastLimit(host, direction);
  return html`<button
    type="button"
    part=${direction}
    data-mirror=${ifDefined(host.iconMirror?.[direction])}
    @pointerenter=${() => {
      handleAutoNavigate(host, direction, true);
    }}
    @pointerleave=${() => {
      handleAutoNavigate(host, direction, false);
    }}
    aria-label=${custom ?? getNavName(host, direction)}
    aria-disabled=${off ? 'true' : nothing}
    tabindex=${off && host.disabledFocusPolicy !== 'focusable' ? '-1' : nothing}
    @click=${() => {
      if (off) handleLimit(host, direction);
      else host.navigate(direction);
    }}
  >
    ${host.icons?.[direction] ?? (isPrevious ? '‹' : '›')}
  </button>`;
}

/** Renders the title button, or the month and year dropdowns. */
function renderHeaderTitle(host: DateTimePickerHost, ladder: readonly ViewName[], canUp: boolean) {
  if (host.view === 'day' && (host.monthDropdown || host.yearDropdown))
    return html`<div class="dropdowns" part="dropdowns">
      ${renderDropdowns(host)}
    </div>`;
  return html`<button
    type="button"
    part="title"
    class="title"
    lang=${ifDefined(getContentLang(host))}
    aria-live=${host.announceViewChanges === false || host.announcementDebounceMs !== undefined ? nothing : 'polite'}
    aria-expanded=${host.wheelOpen || host.view !== ladder[0] ? 'true' : 'false'}
    ?disabled=${!canUp && !host.headerWheel}
    @click=${() => {
      if (host.headerWheel) {
        host.wheelOpen = !host.wheelOpen;
        return;
      }
      const up = ladder[ladder.indexOf(host.view) + 1];
      host.emit('header-title-click', { view: host.view });
      if (up && canUp) handleChangeView(host, up, 'drill-up');
    }}
  >
    ${host.getDigits(handleHeaderText(host, handleFirstMonth(host)))}
  </button>`;
}

/** Executes renderCalendar for WarDateTimePicker. */
export function renderCalendar(host: DateTimePickerHost) {
  const views = resolveViews(host.mode, handleViewConfig(host));
  const ladder = getLadder(host);
  const canUp = ladder.indexOf(host.view) < ladder.indexOf(views.maxView);
  return html`<div
    class="calendar"
    part="calendar"
    data-nav=${ifDefined(host.navigationAnimation ? host.navigationAnimation : undefined)}
    data-slide=${ifDefined(host.navigationAnimation ? host.slideKey : undefined)}
  >
    <slot name="header"></slot>
    <slot name="navigation"
      ><div class="header">
        ${renderFastJump(host, -1)}
        ${renderNavButton(host, 'previous')}
        ${renderHeaderTitle(host, ladder, canUp)}
        ${renderNavButton(host, 'next')}
        ${renderFastJump(host, 1)}
      </div></slot
    >
    ${
      host.pickerStyle === 'wheel' || host.wheelOpen
        ? renderWheel(host)
        : host.view === 'day'
          ? renderMonths(host)
          : renderCells(host)
    }
  </div>`;
}
