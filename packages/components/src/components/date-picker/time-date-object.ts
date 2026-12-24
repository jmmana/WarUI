import { formatJoinedValue } from './time-clock.js';
import { getPrecision } from './time-millis.js';
import { formatIsoDay } from './time-today.js';
import type { WarDatePicker } from './war-date-picker.js';

/** A `Date` given as value keeps its day; time mode shows and changes the time only. */
export function handleDateObject(host: WarDatePicker): void {
  const given = host.value as unknown;
  if (!(given instanceof Date)) return;
  const seconds =
    given.getHours() * 3600 + given.getMinutes() * 60 + given.getSeconds();
  host.value = Number.isNaN(seconds)
    ? ''
    : formatJoinedValue(formatIsoDay(given), seconds, getPrecision(host));
}
