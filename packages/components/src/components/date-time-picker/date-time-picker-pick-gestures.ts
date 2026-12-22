import { addUnits } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { daySpan } from './multi-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { getMultiplePeriods } from './date-time-picker-periods.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handlePickDates, handleSelectedDay } from './date-time-picker-day-selection.js';

/** Executes additive for WarDateTimePicker. */
export function handleAdditive(host: DateTimePickerHost, event: MouseEvent): boolean {
  const mac = host.modifierPlatform
    ? host.modifierPlatform === 'mac'
    : /Mac|iP(hone|ad)/.test(navigator.platform);
  return mac ? event.metaKey : event.ctrlKey;
}

/** Executes pickGesture for WarDateTimePicker. */
export function handlePickGesture(host: DateTimePickerHost, wall: number, event: MouseEvent | undefined): boolean {
  const day = isoDay(wall);
  const source = event && event.detail > 0 ? 'pointer' : 'keyboard';
  const modifiers = host.modifierSelection && event;
  const shift = !!modifiers && event.shiftKey;
  const extra = !!modifiers && handleAdditive(host, event);
  if (getMultiplePeriods(host)) return false;
  if (getMultiple(host)) {
    if (shift && host.anchorDay)
      handlePickDates(host, daySpan(host.anchorDay, day), source, false);
    else {
      handlePickDates(host, [day], source, true);
      if (!extra) host.anchorDay = day;
    }
    return true;
  }
  if (host.selection === 'range') {
    const { start, end } = host.rangeValue ?? EMPTY_RANGE;
    if (!shift || !start || !end) return false;
    const at = (d: string) => dayWall(d) ?? 0;
    const nearStart =
      Math.abs(wall - at(start)) < Math.abs(wall - at(end)) || day < start;
    const range = nearStart ? { start: day, end } : { start, end: day };
    const checked = host.handleVetted(range, source, 'range');
    if (checked) host.applyRange(checked.value as WarDateTimePickerRange);
    return true;
  }
  if (extra && host.allowModifierUpgrade && host.mode === 'date') {
    const selected = handleSelectedDay(host);
    host.selectedDates = selected ? [selected] : [];
    host.selection = 'multiple';
    host.emit('selection-mode-change', {
      selection: 'multiple',
      reason: 'modifier',
    });
    handlePickDates(host, [day], source, false);
    return true;
  }
  host.anchorDay = day;
  return false;
}

/** Executes modifierKey for WarDateTimePicker. */
export function handleModifierKey(host: DateTimePickerHost, command: string | undefined, event: KeyboardEvent,): boolean {
  if (
    !host.modifierSelection ||
    !getMultiple(host) ||
    host.mode !== 'date' ||
    host.view !== 'day'
  )
    return false;
  const arrows: Record<string, number> = {
    ArrowLeft: -handleRtlSign(host),
    ArrowRight: handleRtlSign(host),
    ArrowUp: -7,
    ArrowDown: 7,
  };
  const extend = command?.startsWith('extend');
  const jump = event.ctrlKey ? arrows[event.key] : undefined;
  if (command === 'toggleDate') {
    event.preventDefault();
    if (!host.locked) handlePickDates(host, [isoDay(host.cursor)], 'keyboard', true);
    return true;
  }
  if (!extend && jump === undefined) return false;
  event.preventDefault();
  const delta =
    jump ??
    {
      extendPreviousDay: -handleRtlSign(host),
      extendNextDay: handleRtlSign(host),
      extendPreviousWeek: -7,
      extendNextWeek: 7,
    }[command as 'extendNextDay'];
  const from = isoDay(host.cursor);
  host.cursor = handleClampWall(host, addUnits(host.cursor, delta, 'day'));
  host.pendingFocus = true;
  if (extend && !host.locked) {
    host.anchorDay ??= from;
    handlePickDates(host, daySpan(host.anchorDay, isoDay(host.cursor)), 'keyboard', false);
  }
  return true;
}

/** Executes selecting for WarDateTimePicker. */
export function handleSelecting(host: DateTimePickerHost): boolean {
  const r = host.rangeValue;
  return host.dragFrom !== undefined || !!(r?.start && !r.end);
}
