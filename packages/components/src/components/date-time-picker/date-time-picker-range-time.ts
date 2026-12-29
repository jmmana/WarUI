import { setLive } from './announcement.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getShownHourCycle } from './date-time-picker-time-entry.js';
import { parseDurationMinutes } from './date-time-picker-text-parsing.js';
import { isoDay } from './day-rules.js';
import { EMPTY_RANGE } from './range-selection.js';
import { getRangeDays, handleStartMoved, isTimeOnlyRange, isTimeSpanBlocked } from './date-time-picker-range-endpoints.js';
import { normalizeTime, rangeDateTimes, rangeMinutes, timeMs, timeViolation, zonedInstant } from './range-time.js';
import type { RangeTimeRules, WarDateTimePickerRangeTimes } from './range-time.js';
import { syncForm } from './date-time-picker-form-state.js';
import { getFormatLocale, getNumberingSystem } from './date-time-picker-locale.js';

/** Executes getRangeDateTimes for WarDateTimePicker. */
export function getRangeDateTimes(host: DateTimePickerHost): { start: string | null; end: string | null } {
  const times = getRangeTimeValues(host);
  const found = rangeDateTimes(
    host.rangeValue ?? EMPTY_RANGE,
    times,
    !!host.allDay,
    host.endBoundary === 'exclusive',
  );
  // A cleared end time leaves no end to report.
  return times.end || host.allDay ? found : { ...found, end: null };
}

/** Executes timeOf for WarDateTimePicker. */
export function handleTimeOf(host: DateTimePickerHost, which: 'start' | 'end'): string {
  return (
    host.rangeClock[which] ??
    (which === 'start'
      ? (host.defaultStartTime ?? '00:00')
      : (host.defaultEndTime ?? '23:59'))
  );
}

/** Executes setRangeTime for WarDateTimePicker. */
export function setRangeTime(host: DateTimePickerHost, which: 'start' | 'end', value: string): void {
  host.rangeClock[which] = value;
  const times = host.getRangeDateTimes();
  const order = !!times.start && !!times.end && times.end < times.start;
  host.rangeProblem = order ? 'order' : undefined;
  host.emit(order ? 'range-invalid' : 'range-time-change', times);
  host.requestUpdate();
  syncForm(host);
}

/** Executes typeRangeEnd for WarDateTimePicker. */
export function handleTypeRangeEnd(host: DateTimePickerHost, which: 'start' | 'end', text: string): void {
  const date = text.trim() ? host.parseDate(text) : null;
  if (text.trim() && !date) {
    host.typedRangeBad = true;
    host.requestUpdate();
    syncForm(host);
    return;
  }
  const range = {
    ...(host.rangeValue ?? EMPTY_RANGE),
    [which]: date ? isoDay(date.getTime()) : null,
  };
  host.applyRange(range);
}

/** Computes rangeTimeValues for WarDateTimePicker. */
export function getRangeTimeValues(host: DateTimePickerHost): WarDateTimePickerRangeTimes {
  return { start: handleTimeOf(host, 'start'), end: handleTimeOf(host, 'end') };
}

/** Executes rangeTimeRules for WarDateTimePicker. */
export function handleRangeTimeRules(host: DateTimePickerHost): RangeTimeRules {
  return {
    precision: host.rangeTimePrecision ?? 'minute',
    steps: {
      hour: host.hourStep || 1,
      minute: host.minuteStep || 1,
      second: host.secondStep || 1,
    },
    minTime: host.rangeMinTime,
    maxTime: host.rangeMaxTime,
    minDuration: parseDurationMinutes(host.minDuration),
    maxDuration: parseDurationMinutes(host.maxDuration),
    overnight: host.allowOvernight,
    disabled: host.disabledRangeTime,
  };
}

/** Executes setRangeTimeValue for WarDateTimePicker. */
export function setRangeTimeValue(host: DateTimePickerHost, edge: 'start' | 'end', value: string): boolean {
  const rules = handleRangeTimeRules(host);
  const time = normalizeTime(value, rules);
  if (Number.isNaN(timeMs(time))) {
    host.timeProblem = 'time-order';
    host.emit('range-invalid', { reason: 'bad-input', day: value });
    host.requestUpdate();
    return false;
  }
  const before = getRangeTimeValues(host);
  // A length is there to keep only once both ends were given, by the page or the person.
  const hadLength = !!(host.rangeClock.start ?? host.defaultStartTime) && !!(host.rangeClock.end ?? host.defaultEndTime);
  const next = { ...before, [edge]: time };
  // With a start policy the end follows the start, so only the start's own limits apply.
  const follows = edge === 'start' && !!host.rangeStartPolicy;
  const range = follows ? EMPTY_RANGE : getRangeDays(host);
  const found = timeViolation(range, next, rules, edge);
  const problem = !found && isTimeSpanBlocked(host, next, rules) ? 'disabled-time' : found;
  host.timeProblem = problem;
  if (problem && problem !== 'time-order') {
    host.emit('range-invalid', { reason: problem, day: time });
    host.requestUpdate();
    return false;
  }
  host.rangeClock[edge] = time;
  if (follows) handleStartMoved(host, next, rules, hadLength ? before : undefined);
  emitRangeTime(host);
  return follows || !problem;
}

/** Executes emitRangeTime for WarDateTimePicker. */
export function emitRangeTime(host: DateTimePickerHost): void {
  host.requestUpdate();
  const detail = host.getRangeDateTimes();
  host.emit('range-time-change', {
    times: { ...getRangeTimeValues(host) },
    allDay: !!host.allDay,
    ...detail,
    minutes: handleRangeDurationMinutes(host),
  });
  if (isTimeOnlyRange(host)) {
    const { start, end } = getRangeTimeValues(host);
    host.emit('range-change', { start, end: end || null, overnight: !!end && timeMs(end) < timeMs(start) });
  }
  if (host.rangeAnnouncements) {
    setLive(host, 'range', `Time range ${getRangeTimeValues(host).start} to ${getRangeTimeValues(host).end}`);
  }
  syncForm(host);
}

/** Executes rangeDurationMinutes for WarDateTimePicker. */
export function handleRangeDurationMinutes(host: DateTimePickerHost): number | undefined {
  let m = rangeMinutes(getRangeDays(host), getRangeTimeValues(host));
  // Real elapsed time: a clock change between the two ends counts.
  if (m !== undefined && host.timeZone && !isTimeOnlyRange(host)) {
    const { start, end } = getRangeInstants(host);
    if (start !== null && end !== null) m = (end - start) / 60_000;
  }
  return m === undefined
    ? undefined
    : m < 0 && host.allowOvernight
      ? m + 1440
      : m;
}

/** Executes getRangeInstants for WarDateTimePicker. */
export function getRangeInstants(host: DateTimePickerHost): { start: number | null; end: number | null } {
  const { start, end } = host.getRangeDateTimes();
  const zone = host.timeZone ?? 'UTC';
  const gap = host.dstGapPolicy ?? 'forward';
  return {
    start: start ? zonedInstant(start, zone, gap) : null,
    end: end ? zonedInstant(end, zone, gap) : null,
  };
}

/** Executes fmtTime for WarDateTimePicker. */
export function handleFmtTime(host: DateTimePickerHost, time: string): string {
  const t = timeMs(time);
  if (Number.isNaN(t)) return time;
  return new Intl.DateTimeFormat(getFormatLocale(host) ?? 'en', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: host.hourCycle && getShownHourCycle(host),
    numberingSystem: getNumberingSystem(host),
  }).format(t);
}

/** Executes nowRangeTime for WarDateTimePicker. */
export function handleNowRangeTime(host: DateTimePickerHost): string {
  const d = new Date();
  const hhmm =
    host.nowTime ??
    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return host.nowRounding === 'step'
    ? normalizeTime(hhmm, handleRangeTimeRules(host))
    : hhmm;
}
