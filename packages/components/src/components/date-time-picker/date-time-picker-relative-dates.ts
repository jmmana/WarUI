import { getSelectionMode } from './date-time-picker-multi-select.js';
import { timeProblem } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayWall } from './day-rules.js';
import type { PropertyValues } from 'lit';
import { sameRange } from './presets.js';
import { relativeDay } from './strings.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { formatTodayWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { handleWriteUrl } from './date-time-picker-url-state.js';
import { syncForm } from './date-time-picker-form-state.js';
import { handleSelectedDay } from './date-time-picker-day-selection.js';
import { handleWriteRange } from './date-time-picker-range-values.js';
import { getTextLocale } from './date-time-picker-locale.js';

/** Executes syncRelativeTimer for WarDateTimePicker. */
export function syncRelativeTimer(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  if (
    !changed.has('relativeRefreshInterval') &&
    !changed.has('minTime') &&
    !changed.has('maxTime') &&
    host.relativeTimer !== undefined
  )
    return;
  if (host.relativeTimer !== undefined) clearInterval(host.relativeTimer);
  host.relativeTimer = undefined;
  const relative = [host.minTime, host.maxTime].some((t) =>
    /^now/i.test(t ?? ''),
  );
  const every = host.relativeRefreshInterval;
  if (!relative || !every || every <= 0) return;
  host.relativeTimer = setInterval(() => {
    host.refreshRelative();
  }, every);
}

/** Executes refreshRelative for WarDateTimePicker. */
export function syncRefreshRelative(host: DateTimePickerHost): void {
  const wall = handleSelectedWall(host);
  const problem =
    wall === undefined ? undefined : timeProblem(wall, host.getConstraints());
  if (problem && !host.wasViolating)
    host.emit('constraint-violation', {
      cause: 'time-elapsed',
      code: problem.code,
      value: host.getValue(),
    });
  host.wasViolating = !!problem;
  host.requestUpdate();
}

/** Executes pinRelative for WarDateTimePicker. */
export function handlePinRelative(host: DateTimePickerHost): void {
  host.relativeValue = undefined;
  host.presetValueMode = 'absolute';
  handleWriteUrl(host);
  syncForm(host);
}

/** Executes resolveRelative for WarDateTimePicker. */
export function resolveRelative(host: DateTimePickerHost): void {
  if (!host.relativeValue || !host.model) return;
  const range = host.getPresetRange(host.relativeValue);
  if (!range) return;
  const day = handleSelectedDay(host);
  const current =
    getSelectionMode(host) === 'range'
      ? host.rangeValue
      : day
        ? { start: day, end: day }
        : undefined;
  const single = getSelectionMode(host) !== 'range' && day === range.start;
  if (!single && !sameRange(current, range)) {
    handleWriteRange(host, range);
    host.emit('relative-resolve', { id: host.relativeValue, ...range });
  }
}

/** Executes relativeText for WarDateTimePicker. */
export function handleRelativeText(host: DateTimePickerHost): string {
  const day = handleSelectedDay(host);
  const wall = day ? dayWall(day) : undefined;
  return wall === undefined
    ? ''
    : relativeDay(
        Math.round((wall - formatTodayWall(host)) / DAY_MS),
        getTextLocale(host),
      );
}
