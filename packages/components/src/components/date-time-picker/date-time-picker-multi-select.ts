import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall } from './day-rules.js';
import { cleanDays } from './multi-selection.js';
import { getMultiplePeriods, handlePeriodText } from './date-time-picker-periods.js';
import { handleWriteDates } from './date-time-picker-day-selection.js';

/** `selection` as the picker acts on it: `periodMultiple` wins on the grids of periods. */
export function getSelectionMode(host: DateTimePickerHost): DateTimePickerHost['selection'] {
  return host.periodMultiple && ['week', 'month', 'quarter', 'year'].includes(host.mode)
    ? 'multiple'
    : host.selection;
}

/** Computes multiple for WarDateTimePicker. */
export function getMultiple(host: DateTimePickerHost): boolean {
  return (
    getSelectionMode(host) === 'multiple' &&
    ['date', 'week', 'month', 'quarter', 'year'].includes(host.mode)
  );
}

/** Executes getSelectedDates for WarDateTimePicker. */
export function getSelectedDates(host: DateTimePickerHost): string[] {
  const days = cleanDays(host.selectedDates);
  return host.selectionOrder === 'pick-order' ? days : days.sort();
}

/** Executes getSelectedValues for WarDateTimePicker. */
export function getSelectedValues(host: DateTimePickerHost): (string | number | Date)[] {
  if (getMultiplePeriods(host))
    return host.getSelectedDates().map((key) => handlePeriodText(host, key));
  return host.getSelectedDates().map((day) => {
    const wall = dayWall(day) ?? 0;
    return host.valueType === 'date'
      ? new Date(wall)
      : host.valueType === 'epoch'
        ? wall / (host.epochUnit === 's' ? 1000 : 1)
        : day;
  });
}

/** Executes setSelectedDates for WarDateTimePicker. */
export function setSelectedDates(host: DateTimePickerHost, days: readonly string[]): boolean {
  const next = host.handleVetted(cleanDays(days), 'api', 'multiple');
  if (!next) return false;
  handleWriteDates(host, cleanDays(next.value as string[]), 'api');
  return true;
}
