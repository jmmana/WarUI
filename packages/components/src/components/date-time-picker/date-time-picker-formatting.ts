import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import type { FormatOptions, TwoDigitYearOptions } from '@warlockcode/warui-core/datetime/format';
import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { instantToWall } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall } from './day-rules.js';
import { closeQuotes, localeSeparator, withMeridiemPosition, withSeparator } from './format-options.js';
import { styledText, zoneText } from './text-formats.js';
import { handleSystem } from './date-time-picker-api-events.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';
import { handleBasePattern, handlePatternText } from './date-time-picker-text-parsing.js';
import { handleWarnOnce } from './date-time-picker-validation.js';

/** Executes formatDay for WarDateTimePicker. */
export function formatDay(host: DateTimePickerHost, day: string | null): string {
  const wall = day ? dayWall(day) : undefined;
  return wall === undefined
    ? ''
    : formatTokens(wall, host.effectiveFormat, getFormatOptions(host));
}

/** Executes todayWall for WarDateTimePicker. */
export function formatTodayWall(host: DateTimePickerHost): number {
  const t = host.today;
  if (t instanceof Date && !Number.isNaN(t.getTime()))
    return startOfDay(
      host.model ? host.model.toWall(t.getTime()) : t.getTime(),
    );
  if (typeof t === 'number' && Number.isFinite(t))
    return startOfDay(host.model ? host.model.toWall(t) : t);
  return startOfDay(handleNowWall(host));
}

/** Computes formatOptions for WarDateTimePicker. */
export function getFormatOptions(host: DateTimePickerHost): FormatOptions {
  const system = handleSystem(host);
  return {
    ...(host.locale === undefined ? {} : { locale: getFormatLocale(host) }),
    fiscalYearStartMonth: host.fiscalYearStartMonth,
    weekStartsOn: system.weekStartsOn,
    minimalDaysInFirstWeek: system.minimalDaysInFirstWeek,
    twoDigitYear: getTwoDigitYearOptions(host),
    ...(handleMeridiemLabelsValid(host)
      ? { meridiemLabels: host.dayPeriodLabels ?? host.meridiemLabels }
      : {}),
    ...(host.meridiemParseAliases
      ? { meridiemAliases: host.meridiemParseAliases }
      : {}),
  };
}

/** Computes twoDigitYearOptions for WarDateTimePicker. */
export function getTwoDigitYearOptions(host: DateTimePickerHost): TwoDigitYearOptions {
  return {
    strategy: host.twoDigitYear,
    pivot: host.twoDigitYearPivot,
    ...(host.yearWindow?.past === undefined
      ? {}
      : { past: host.yearWindow.past }),
    ...(host.yearWindow?.future === undefined
      ? {}
      : { future: host.yearWindow.future }),
  };
}

/** Computes withSeconds for WarDateTimePicker. */
export function getWithSeconds(host: DateTimePickerHost): boolean {
  return (
    host.showSeconds ||
    host.precision === 'second' ||
    host.precision === 'millisecond' ||
    !!host.showMilliseconds
  );
}

/** Computes effectiveFormat for WarDateTimePicker. */
export function getEffectiveFormat(host: DateTimePickerHost): string {
  const closed = closeQuotes(
    host.editFocused && host.editFormat
      ? host.editFormat
      : handleBasePattern(host),
  );
  if (closed.closed)
    handleWarnOnce(host, 'format-quote', 'WarDateTimePicker: the format has an unterminated quote; it is closed at the end.');
  let pattern = closed.pattern;
  if (host.separator !== undefined && host.separator !== '')
    pattern = withSeparator(
      pattern,
      host.separator === 'auto'
        ? localeSeparator(getFormatLocale(host))
        : host.separator,
    );
  if (host.meridiemPosition === 'before' || host.meridiemPosition === 'after')
    pattern = withMeridiemPosition(pattern, host.meridiemPosition);
  return pattern;
}

/** Executes wallOfMs for WarDateTimePicker. */
export function handleWallOfMs(host: DateTimePickerHost, ms: number): number {
  return host.model ? host.model.toWall(ms) : ms;
}

/** Executes formatMs for WarDateTimePicker. */
export function formatMs(host: DateTimePickerHost, ms: number | null): string {
  if (ms === null || !host.model) return '';
  const wall = handleWallOfMs(host, ms);
  let text = host.formatStyle
    ? styledText(
        wall,
        host.formatStyle,
        getFormatLocale(host),
        host.mode === 'datetime',
      )
    : handlePatternText(host, wall);
  if (host.zoneDisplay)
    text += ` ${zoneText(ms, host.zoneDisplay, host.timeZone, getFormatLocale(host))}`;
  const custom = host.formatter?.(new Date(wall), {
    locale: getFormatLocale(host),
    format: host.effectiveFormat,
    target: 'input',
    defaultFormat: () => text,
  });
  return host.formatValue?.(new Date(wall), custom ?? text) ?? custom ?? text;
}

/** Executes nowWall for WarDateTimePicker. */
export function handleNowWall(host: DateTimePickerHost): number {
  const instant = host.now?.() ?? Date.now();
  if (host.todayTimeZone) {
    try {
      return instantToWall(instant, host.todayTimeZone);
    } catch {
      /* unknown zone: fall back to the display zone */
    }
  }
  return host.model ? host.model.toWall(instant) : instant;
}

/** Executes selectedWall for WarDateTimePicker. */
export function handleSelectedWall(host: DateTimePickerHost): number | undefined {
  const ms = host.model?.displayMs;
  return ms === null || ms === undefined ? undefined : handleWallOfMs(host, ms);
}

/** Executes getEffectiveFormat for WarDateTimePicker. */
export function getEffectiveFormatValue(host: DateTimePickerHost): string {
  return host.effectiveFormat;
}

/** Executes formatDate for WarDateTimePicker. */
export function formatDate(host: DateTimePickerHost, date: Date): string {
  return formatMs(host, date.getTime());
}
