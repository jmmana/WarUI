import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { analyzeFormat } from '@warlockcode/warui-core/datetime/format';
import { resolveViews, viewLadder } from '@warlockcode/warui-core/datetime/period';
import { constraintConflicts, dayPredicate } from './constraints.js';
import type { ConstraintSet } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { DayRuleSet } from './day-rules.js';
import { disabledByLists, resolveRelativeTime } from './time-rules.js';
import { handlePresetValues } from './date-time-picker-presets.js';
import { handleLinkedWindow } from './date-time-picker-linked-ranges.js';
import { formatTodayWall, handleNowWall } from './date-time-picker-formatting.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleHolidayFor } from './date-time-picker-day-meta.js';

type TimeRule = NonNullable<DateTimePickerHost['isTimeDisabled']>;

/** The answers of `isTimeDisabled` in the current render, per picker. */
const answers = new WeakMap<DateTimePickerHost, Map<string, boolean>>();

/** The pickers that already logged a rule that threw. */
const reported = new WeakSet<DateTimePickerHost>();

/** Asks the app's rule once per value and render; a rule that throws leaves the value enabled. */
function getCachedTimeRule(host: DateTimePickerHost, rule: TimeRule): TimeRule {
  return (unit, value, date) => {
    let known = answers.get(host);
    if (!known) {
      answers.set(host, (known = new Map<string, boolean>()));
      queueMicrotask(() => answers.delete(host));
    }
    const key = `${unit}:${value}:${date.getTime()}`;
    const cached = known.get(key);
    if (cached !== undefined) return cached;
    let isOff = false;
    try {
      isOff = rule(unit, value, date);
    } catch (error) {
      if (!reported.has(host)) console.error('WarDateTimePicker: isTimeDisabled threw; the time stays enabled.', error);
      reported.add(host);
    }
    known.set(key, isOff);
    return isOff;
  };
}

/** Executes constraints for WarDateTimePicker. */
export function handleConstraints(host: DateTimePickerHost): ConstraintSet {
  const preset = handlePresetValues(host);
  const over = host.presetOverrides ?? {};
  const link = handleLinkedWindow(host);
  const now = handleNowWall(host);
  const lists = disabledByLists(
    {
      hours: host.disabledHours,
      minutes: host.disabledMinutes,
      seconds: host.withSeconds ? host.disabledSeconds : undefined,
    },
    (message) => {
      handleWarnOnce(host, `lists-${message}`, `WarDateTimePicker: ${message}`);
    },
  );
  if (host.disabledSeconds?.length && !host.withSeconds)
    handleWarnOnce(host, 'seconds-hidden', 'WarDateTimePicker: disabledSeconds is ignored while seconds are hidden.');
  const own = host.isTimeDisabled ? getCachedTimeRule(host, host.isTimeDisabled) : undefined;
  return {
    minTime:
      link?.min ??
      resolveRelativeTime(
        host.minTime ?? over.minTime ?? preset?.minTime,
        now,
      ),
    maxTime:
      link === undefined
        ? resolveRelativeTime(
            host.maxTime ?? over.maxTime ?? preset?.maxTime,
            now,
          )
        : (link.max ?? host.maxTime ?? over.maxTime ?? preset?.maxTime),
    minDateTime: host.minDateTime,
    maxDateTime: host.maxDateTime,
    disabledTimes:
      host.disabledTimes ?? over.disabledTimes ?? preset?.disabledTimes,
    isTimeDisabled:
      lists || own
        ? (unit, value, date) =>
            (lists?.(unit, value) ?? false) ||
            (own?.(unit, value, date) ?? false)
        : undefined,
    disablePast: host.disablePast,
    disableFuture: host.disableFuture,
    enabledDates: host.enabledDates,
    allowOvernight:
      host.allowOvernight ?? over.allowOvernight ?? preset?.allowOvernight,
  };
}

/** Executes getConstraintConflicts for WarDateTimePicker. */
export function getConstraintConflicts(host: DateTimePickerHost): string[] {
  return constraintConflicts({
    ...host.getConstraints(),
    min: host.min,
    max: host.max,
    disabledWeekdays: host.disabledWeekdays,
  });
}

/** Executes rules for WarDateTimePicker. */
export function handleRules(host: DateTimePickerHost): DayRuleSet {
  return {
    weekdays: host.disabledWeekdays,
    dates: host.disabledDates,
    ranges: host.disabledRanges,
    predicate: dayPredicate(
      host.getConstraints(),
      formatTodayWall(host),
      host.disableHolidays
        ? (d: Date) =>
            !!handleHolidayFor(host, d.toISOString().slice(0, 10)) ||
            (host.isDateDisabled?.(d) ?? false)
        : host.isDateDisabled,
    ),
    unavailable: host.availability.days,
  };
}

/** Executes checkConfiguration for WarDateTimePicker. */
export function handleCheckConfiguration(host: DateTimePickerHost): void {
  const views = resolveViews(host.mode, handleViewConfig(host));
  for (const warning of views.warnings)
    handleWarnOnce(host, `view:${warning}`, `war-date-time-picker: ${warning}`);
  const analysis = analyzeFormat(host.effectiveFormat, host.mode);
  if (analysis.finer.length > 0 || analysis.coarser.length > 0) {
    const key = `format:${host.mode}:${host.effectiveFormat}`;
    if (!host.warned.has(key)) {
      host.emit('format-warning', {
        format: host.effectiveFormat,
        mode: host.mode,
        finer: analysis.finer,
        coarser: analysis.coarser,
      });
      handleWarnOnce(host, key, `war-date-time-picker: format "${host.effectiveFormat}" does not match mode "${host.mode}" (finer: ${analysis.finer.join(', ') || 'none'}; missing: ${analysis.coarser.join(', ') || 'none'}).`);
    }
  }
}

/** Executes viewConfig for WarDateTimePicker. */
export function handleViewConfig(host: DateTimePickerHost) {
  return {
    ...(host.startView === undefined ? {} : { startView: host.startView }),
    ...(host.minView === undefined ? {} : { minView: host.minView }),
    ...(host.maxView === undefined ? {} : { maxView: host.maxView }),
    showQuarterView: !!host.showQuarterView,
  };
}

/** The views of this picker, finest first. */
export function getLadder(host: DateTimePickerHost): ViewName[] {
  return viewLadder(host.mode, host.showQuarterView);
}
