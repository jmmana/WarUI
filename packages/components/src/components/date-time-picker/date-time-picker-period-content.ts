import { html, nothing } from 'lit';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { WarDateTimePickerCellContext } from './cell-content.js';
import type { CellStatus } from './date-time-picker-cell-facts.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getQuarterMonths } from './date-time-picker-period-cells.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { isoDay } from './day-rules.js';

const failed = new WeakSet<DateTimePickerHost>();

/** The names `cellClass` adds to a cell, with a leading space. */
export function getExtraNames(host: DateTimePickerHost, view: ViewName, wall: number, label: string, outside: boolean, status: CellStatus): string {
  if (!host.cellClass) return '';
  try {
    const names = host.cellClass(getCellContext(host, view, wall, label, outside, status));
    return names ? ` ${names}` : '';
  } catch (error) {
    handleWarnOnce(host, 'cellClass', `war-date-time-picker: cellClass threw: ${String(error)}`);
    return '';
  }
}

/** What `renderMonthCell` and `cellClass` are told about a cell. */
export function getCellContext(host: DateTimePickerHost, view: ViewName, wall: number, label: string, outside: boolean, status: CellStatus): WarDateTimePickerCellContext {
  return {
    view,
    date: new Date(wall),
    iso: isoDay(wall),
    label: host.getDigits(label),
    isToday: status.today,
    isCurrent: status.today,
    isSelected: status.selected,
    isFocused: status.focusable,
    isDisabled: status.disabled || !!status.reason,
    isAdjacent: outside,
  };
}

/** The application's month cell; its label again if the template throws. */
function renderMonth(host: DateTimePickerHost, context: WarDateTimePickerCellContext, wall: number): unknown {
  try {
    return html`<span id=${`template-${wall}`}>${host.renderMonthCell!(context)}</span>`;
  } catch (error) {
    if (!failed.has(host)) console.error(`war-date-time-picker: renderMonthCell threw: ${String(error)}`);
    failed.add(host);
    return context.label;
  }
}

/** The content of a period cell that is more than its label; unset keeps the usual one. */
export function renderContent(host: DateTimePickerHost, view: ViewName, wall: number, label: string, outside: boolean, status: CellStatus): unknown {
  if (view === 'month' && host.renderMonthCell)
    return renderMonth(host, getCellContext(host, view, wall, label, outside, status), wall);
  if (view !== 'quarter' || !host.showQuarterMonths) return undefined;
  const months = getQuarterMonths(host, wall);
  // `quarterLabelFormat="months"` already shows them as the label.
  return months === label ? undefined : html`${host.getDigits(label)}<small>${months}</small>`;
}
