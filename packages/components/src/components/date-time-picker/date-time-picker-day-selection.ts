import { setLive } from './announcement.js';
import { getSelectionMode } from './date-time-picker-multi-select.js';
import { periodBounds } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { addDays, cleanDays } from './multi-selection.js';
import type { WarDateTimePickerBeforeSelection, WarDateTimePickerSelection, WarDateTimePickerSelectionSource } from './multi-selection.js';

import { handleMarkDirty, syncForm, syncRefresh } from './date-time-picker-form-state.js';
import { getMultiplePeriods, getPeriodOptions } from './date-time-picker-periods.js';
import { handleRules } from './date-time-picker-constraints.js';

import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleApi } from './date-time-picker-api-events.js';

/** Executes vetted for WarDateTimePicker. */
export function handleVetted(host: DateTimePickerHost, value: unknown, source: WarDateTimePickerSelectionSource, mode: WarDateTimePickerSelection = getSelectionMode(host) ?? 'single',): { value: unknown } | undefined {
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
    setLive(
      host,
      'selection',
      max === undefined
        ? `${next.length} dates selected`
        : `${next.length} of ${max} dates selected`,
      );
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
      setLive(host, 'error', getMaxText(host));
  }
  if (next.join() === current.join()) return;
  const checked = host.handleVetted(next, source, 'multiple');
  if (checked) handleWriteDates(host, cleanDays(checked.value as string[]), source);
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

/** Says that no more days can be picked. */
export function getMaxText(host: DateTimePickerHost): string {
  const max = String(host.maxSelections);
  return host.getUi('maxDates', `Maximum of ${max} dates reached`, { max });
}
