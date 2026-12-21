import { resolveViews, viewLadder } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { virtualWindow } from './range-more.js';
import { getPanelCount, getScrollTotal, handleFirstMonth } from './date-time-picker-month-panels.js';
import { handleHeaderText } from './date-time-picker-render-panel.js';
import { renderCells, renderDays } from './date-time-picker-calendar-days.js';
import { handleViewConfig } from './date-time-picker-constraints.js';
import { renderDropdowns, renderFastJump } from './date-time-picker-render-dropdowns.js';
import { handleAutoNavigate } from './date-time-picker-drag-selection.js';
import { handleChangeView } from './date-time-picker-periods.js';
import { renderWheel } from './date-time-picker-wheel.js';

/** Executes renderScrollMonths for WarDateTimePicker. */
export function renderScrollMonths(host: DateTimePickerHost) {
  const base = (host.scrollBase ??= host.cursor);
  const p = wallParts(base);
  const total = getScrollTotal(host);
  const visible = Math.ceil(host.scrollViewport / host.monthPx) || 1;
  const win = host.virtualize
    ? virtualWindow(
        host.scrollTopMonth,
        visible,
        Math.max(0, host.overscanMonths ?? 1),
        total,
      )
    : { start: 0, end: total, count: total };
  return html`<div
    class="months"
    part="months"
    role="group"
    data-scroll
    data-sticky=${ifDefined(host.stickyMonthHeaders ? '' : undefined)}
    data-orientation="vertical"
    @scroll=${host.onMonthsScroll}
  >
    ${Array.from({ length: total }, (_, i) => {
      const month = Date.UTC(p.year, p.month - 1 + i, 1);
      const live = i >= win.start && i < win.end;
      return html`<div
        class="month"
        part="month"
        data-index=${i}
        data-rendered=${live}
      >
        <div class="month-title">${handleHeaderText(host, month)}</div>
        ${live ? renderDays(host, month, true) : nothing}
      </div>`;
    })}
  </div>`;
}

/** Executes renderMonths for WarDateTimePicker. */
export function renderMonths(host: DateTimePickerHost) {
  if (host.scrollMode && host.view === 'day')
    return renderScrollMonths(host);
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
    style=${ifDefined(host.panelGap === undefined ? undefined : `gap: ${host.panelGap}px`)}
  >
    ${Array.from({ length: count }, (_, i) => {
      const month = Date.UTC(p.year, p.month - 1 + i, 1);
      const first = i === 0 ? left : month;
      return html`<div class="month" part="month">
        <div class="month-title">${handleHeaderText(host, first)}</div>
        ${renderDays(host, first, true)}
      </div>`;
    })}
  </div>`;
}

/** Executes renderCalendar for WarDateTimePicker. */
export function renderCalendar(host: DateTimePickerHost) {
  const views = resolveViews(host.mode, handleViewConfig(host));
  const ladder = viewLadder(host.mode);
  const canUp = ladder.indexOf(host.view) < ladder.indexOf(views.maxView);
  const labels: Record<ViewName, string> = {
    day: 'month',
    month: 'year',
    quarter: 'year',
    year: 'decade',
    decade: 'century',
  };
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
        <button
          type="button"
          part="previous"
          data-mirror=${ifDefined(host.iconMirror?.previous)}
          @pointerenter=${() => {
            handleAutoNavigate(host, 'previous', true);
          }}
          @pointerleave=${() => {
            handleAutoNavigate(host, 'previous', false);
          }}
          aria-label=${host.prevLabel ?? host.ariaLabels?.previous ?? host.getUi('previous', `Previous ${labels[host.view]}`, { unit: host.text(labels[host.view]) })}
          @click=${() => {
            host.navigate('previous');
          }}
        >
          ‹
        </button>
        ${
          host.view === 'day' && (host.monthDropdown || host.yearDropdown)
            ? html`<div class="dropdowns" part="dropdowns">
                ${renderDropdowns(host)}
              </div>`
            : html`<button
                type="button"
                part="title"
                class="title"
                aria-live="polite"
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
              </button>`
        }
        <button
          type="button"
          part="next"
          data-mirror=${ifDefined(host.iconMirror?.next)}
          @pointerenter=${() => {
            handleAutoNavigate(host, 'next', true);
          }}
          @pointerleave=${() => {
            handleAutoNavigate(host, 'next', false);
          }}
          aria-label=${host.nextLabel ?? host.ariaLabels?.next ?? host.getUi('next', `Next ${labels[host.view]}`, { unit: host.text(labels[host.view]) })}
          @click=${() => {
            host.navigate('next');
          }}
        >
          ›
        </button>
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
