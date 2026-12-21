import { addUnits, periodBounds } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { addDays, cleanDays, daySpan } from './multi-selection.js';
import type { WarDateTimePickerBeforeSelection, WarDateTimePickerSelection, WarDateTimePickerSelectionSource } from './multi-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { handleMarkDirty, syncForm, syncRefresh } from './date-time-picker-form-state.js';
import { getMultiplePeriods, getPeriodOptions } from './date-time-picker-periods.js';
import { handleRules } from './date-time-picker-constraints.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleApi } from './date-time-picker-api-events.js';

/** Executes vetted for WarDateTimePicker. */
export function handleVetted(host: DateTimePickerHost, value: unknown, source: WarDateTimePickerSelectionSource, mode: WarDateTimePickerSelection = host.selection ?? 'single',): { value: unknown } | undefined {
  const result = { value };
  const detail: WarDateTimePickerBeforeSelection = {
    value,
    source,
    mode,
    setValue: (next) => {
      result.value = next;
    },
  };
  return host.emit('before-selection-change', detail, { cancelable: true })
    ? result
    : undefined;
}

/** Executes writeDates for WarDateTimePicker. */
export function handleWriteDates(host: DateTimePickerHost, days: string[], source: WarDateTimePickerSelectionSource,): void {
  const before = cleanDays(host.selectedDates);
  const max = host.maxSelections;
  const next = max === undefined ? days : days.slice(0, Math.max(max, 0));
  const added = next.filter((d) => !before.includes(d));
  const removed = before.filter((d) => !next.includes(d));
  if (!added.length && !removed.length) return;
  host.selectedDates = next;
  handleMarkDirty(host);
  host.emit('dates-change', {
    value: host.getSelectedDates(),
    added,
    removed,
    source,
  });
  if (host.announce)
    host.live =
      max === undefined
        ? `${next.length} dates selected`
        : `${next.length} of ${max} dates selected`;
  syncForm(host);
}

/** Executes dayAllowed for WarDateTimePicker. */
export function handleDayAllowed(host: DateTimePickerHost, day: string): boolean {
  const wall = dayWall(day);
  if (wall !== undefined && getMultiplePeriods(host)) {
    const bounds = periodBounds(host.mode, wall, getPeriodOptions(host));
    return !host.blocked(bounds.start, bounds.end);
  }
  return (
    wall !== undefined &&
    !host.blocked(wall, wall + DAY_MS - 1) &&
    !dayProblem(wall, handleRules(host))
  );
}

/** Executes pickDates for WarDateTimePicker. */
export function handlePickDates(host: DateTimePickerHost, days: string[], source: WarDateTimePickerSelectionSource, toggle: boolean,): void {
  const current = cleanDays(host.selectedDates);
  const only = days.length === 1 ? days[0] : undefined;
  let next: string[];
  let isLimited = false;
  if (toggle && only && current.includes(only)) {
    if (current.length <= (host.minSelections ?? 0)) return;
    next = current.filter((d) => d !== only);
  } else {
    ({ days: next, limited: isLimited } = addDays(
      current,
      days.filter((d) => handleDayAllowed(host, d)),
      { max: host.maxSelections, behavior: host.maxSelectionsBehavior },
    ));
  }
  if (isLimited) {
    host.emit('max-selections-reached', {
      max: host.maxSelections,
      day: days.at(-1),
    });
    if (host.announce)
      host.live = `Maximum of ${host.maxSelections} dates reached`;
  }
  if (next.join() === current.join()) return;
  const checked = host.handleVetted(next, source, 'multiple');
  if (checked) handleWriteDates(host, cleanDays(checked.value as string[]), source);
}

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

/** Executes selectedDay for WarDateTimePicker. */
export function handleSelectedDay(host: DateTimePickerHost): string | null {
  const wall = handleSelectedWall(host);
  return wall === undefined ? null : isoDay(wall);
}

/** Executes selectDate for WarDateTimePicker. */
export function handleSelectDate(host: DateTimePickerHost, date: { year: number; month: number; day: number }): boolean {
  const changed = handleApi(host, 'selectDate').selectDate(date, 'selection');
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Executes selecting for WarDateTimePicker. */
export function handleSelecting(host: DateTimePickerHost): boolean {
  const r = host.rangeValue;
  return host.dragFrom !== undefined || !!(r?.start && !r.end);
}

/** Executes getSelectionState for WarDateTimePicker. */
export function getSelectionState(host: DateTimePickerHost): { phase: 'idle' | 'start-pending' | 'dragging' | 'edge-dragging' | 'complete'; activeEdge: 'start' | 'end' | undefined; } {
  const r = host.rangeValue;
  const phase =
    host.dragFrom !== undefined
      ? host.activeEnd && r?.start && r.end
        ? 'edge-dragging'
        : 'dragging'
      : r?.start && r.end
        ? 'complete'
        : r?.start
          ? 'start-pending'
          : 'idle';
  return { phase, activeEdge: host.activeEnd };
}
