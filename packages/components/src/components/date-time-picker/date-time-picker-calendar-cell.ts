import { periodBounds } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { partsToWall } from '@warlockcode/warui-core/datetime/zone';
import type { WarDateTimePickerCellContext } from './cell-content.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { EMPTY_RANGE } from './range-selection.js';
import { otherCalendarDay } from './strings.js';
import { getMultiplePeriods, getPeriodOptions, handlePeriodKey, handleSameUnit } from './date-time-picker-periods.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleAnnotations, handleShowReason, handleShowTip } from './date-time-picker-day-meta.js';
import { handleComparisonPart } from './date-time-picker-comparison.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { getTextLocale } from './date-time-picker-locale.js';
import { handlePreviewRange } from './date-time-picker-range-render.js';
import { computeCellAnnotations, computeCellDescription, computeCellName, computeCellStatus, isWeekendCell } from './date-time-picker-cell-facts.js';
import { handleWarnOnce } from './date-time-picker-validation.js';

/** Builds the space-separated part names of one cell. */
function getCellPart(host: DateTimePickerHost, view: ViewName, wall: number, custom: { part?: string } | undefined, rangePart: string | undefined): string {
  const comparison = view === 'day' ? handleComparisonPart(host, wall) : undefined;
  return [
    'day',
    custom?.part,
    ...(comparison ? [`day-comparison-${comparison}`] : []),
    ...(comparison && rangePart ? ['day-overlap'] : []),
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes cell for WarDateTimePicker. */
export function handleCell(host: DateTimePickerHost, view: ViewName, wall: number, label: string, outside = false) {
  const status = computeCellStatus(host, view, wall, outside, handleCellSelected(host, view, wall));
  const ann = computeCellAnnotations(host, view, wall);
  const { selected, today, focusable, disabled, full, reason, ranged } = status;
  const { dayIso, meta, heat, markers, marks } = ann;
  const name = computeCellName(host, view, wall, label, status, meta);
  const custom = view === 'day' ? host.dayStyle?.(new Date(wall)) : undefined;
  const { context, described } = computeCellDescription(host, view, wall, label, outside, { status, ann });
  return html`<button
    aria-description=${ifDefined(described || undefined)}
    part=${getCellPart(host, view, wall, custom, ranged?.part)}
    style=${ifDefined(custom?.style)}
    ?data-weekend=${isWeekendCell(host, view, wall)} ?data-badged=${view === 'day' && !!host.dayBadges?.length}
    @pointerdown=${(e: PointerEvent) => host.handleDragStart(view, wall, e)}
    type="button" role="gridcell" data-cell class="cell"
    ?data-outside=${outside} ?data-selected=${selected}
    ?data-today=${today && host.showTodayIndicator}
    ?data-outside-month=${view === 'day' && outside}
    aria-selected=${selected || ranged?.part ? 'true' : 'false'}
    aria-current=${ifDefined(today ? 'date' : undefined)}
    aria-label=${name} aria-disabled=${ifDefined(reason || full ? 'true' : undefined)}
    ?data-limit=${full} title=${ifDefined(reason?.message)}
    data-day=${ifDefined(dayIso)} data-reason=${ifDefined(reason?.code)}
    data-range=${ifDefined(ranged?.part)} data-compare=${ifDefined(markers?.compare)}
    data-heat=${ifDefined(heat)} data-category=${ifDefined(meta?.category)}
    ?data-holiday=${!!meta?.holiday}
    data-holiday-display=${ifDefined(meta?.holiday ? (host.holidayDisplay ?? 'dot') : undefined)}
    data-annotation=${ifDefined(meta ? (host.annotationPlacement ?? 'below') : undefined)}
    @pointerenter=${() => handleShowTip(host, dayIso)} @pointerleave=${() => handleShowTip(host, undefined)}
    @blur=${() => handleShowTip(host, undefined)}
    aria-describedby=${ifDefined(dayIso && host.tipDay === dayIso ? `tip-${dayIso}` : undefined)}
    ?data-extra=${markers?.extra} ?data-overlap=${markers?.overlap}
    ?data-pattern=${host.rangePatterns} ?data-preview=${ranged?.preview}
    data-comparison=${ifDefined(view === 'day' ? handleComparisonPart(host, wall) : undefined)}
    @focus=${() => handleCellFocus(host, view, wall, reason?.message, dayIso)}
    tabindex=${focusable ? '0' : '-1'} ?disabled=${disabled}
    @mouseenter=${(event: MouseEvent) => handleCellHover(host, view, wall, reason?.message, event)}
    @click=${(event: MouseEvent) => handleCellClick(host, view, wall, event)}
  >
    ${handleCellBody(host, label, context, dayIso)}${marks?.content}${dayIso ? handleAnnotations(host, dayIso, meta) : nothing}${
      view === 'day' && host.secondaryCalendar
        ? html`<span class="second" aria-hidden="true"
            >${otherCalendarDay(wall, host.secondaryCalendar, getTextLocale(host))}</span
          >`
        : nothing
    }
  </button>`;
}

/** Previews the range and shows the reason and tip when a cell gains focus. */
function handleCellFocus(host: DateTimePickerHost, view: ViewName, wall: number, reasonText: string | undefined, dayIso: string | undefined): void {
  handlePreviewRange(host, view, wall);
  handleShowReason(host, reasonText);
  handleShowTip(host, dayIso);
}

/** Previews the range, shows the reason and emits day-hover on mouse enter. */
function handleCellHover(host: DateTimePickerHost, view: ViewName, wall: number, reasonText: string | undefined, event: MouseEvent): void {
  handlePreviewRange(host, view, wall);
  handleShowReason(host, reasonText);
  if (view === 'day')
    host.emit('day-hover', { date: new Date(wall), wall, event });
}

/** Emits the click event for a cell and picks it. */
function handleCellClick(host: DateTimePickerHost, view: ViewName, wall: number, event: MouseEvent): void {
  const name = view === 'day' ? 'day-click' : `${view}-cell-click`;
  host.emit(name, { date: new Date(wall), wall, event });
  host.pickCell(view, wall, event);
}

/** Executes cellBody for WarDateTimePicker. */
export function handleCellBody(host: DateTimePickerHost, label: string, context: WarDateTimePickerCellContext | undefined, iso: string | undefined,): unknown {
  const text = host.getDigits(label);
  if (context && host.renderDayCell) {
    try {
      return host.renderDayCell(context);
    } catch (error) {
      handleWarnOnce(host, 'renderDayCell', `war-date-time-picker: renderDayCell threw: ${String(error)}`);
      return text;
    }
  }
  // A light-DOM child with slot="day-yyyy-MM-dd" replaces that day's number.
  return iso && host.querySelector(`:scope > [slot="day-${iso}"]`)
    ? html`<slot name=${`day-${iso}`}>${text}</slot>`
    : text;
}

/** Executes refreshCells for WarDateTimePicker. */
export function syncRefreshCells(host: DateTimePickerHost): void {
  host.requestUpdate();
}

/** Executes monthBlocked for WarDateTimePicker. */
export function handleMonthBlocked(host: DateTimePickerHost, year: number, month: number): boolean {
  const wall = partsToWall({ year, month, day: 1 }) ?? 0;
  const bounds = periodBounds('month', wall, getPeriodOptions(host));
  return host.blocked(bounds.start, bounds.end);
}

/** Executes cellSelected for WarDateTimePicker. */
export function handleCellSelected(host: DateTimePickerHost, view: ViewName, wall: number): boolean {
  if (view === 'day' && host.selection === 'range') {
    const { start, end } = host.rangeValue ?? EMPTY_RANGE;
    return isoDay(wall) === start || isoDay(wall) === end;
  }
  if (
    getMultiplePeriods(host) &&
    view === (host.mode === 'week' ? 'day' : host.mode)
  )
    return !!host.selectedDates?.includes(handlePeriodKey(host, wall));
  if (view === 'day' && getMultiple(host))
    return !!host.selectedDates?.includes(isoDay(wall));
  const sel = host.draft ?? handleSelectedWall(host);
  return sel !== undefined && handleSameUnit(host, view, sel, wall);
}
