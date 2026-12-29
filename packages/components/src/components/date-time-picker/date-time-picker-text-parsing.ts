import type { InvalidReason } from '@warlockcode/warui-core/datetime/codec';
import { getShownHourCycle } from './date-time-picker-time-entry.js';
import { analyzeFormat, defaultPattern, formatTokens, parseTokens } from '@warlockcode/warui-core/datetime/format';
import type { ParsedParts } from '@warlockcode/warui-core/datetime/format';
import { periodBounds, representative, startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { completeDate, looseDate } from './entry.js';
import { localeSeparator } from './format-options.js';
import { fromAnyDigits, fromDigits } from './strings.js';
import { shorthandWall } from './text-formats.js';
import { minutesOfText } from './time-rules.js';
import { getFormatLocale, getNumberingSystem } from './date-time-picker-locale.js';
import { getFormatOptions, handleNowWall } from './date-time-picker-formatting.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleWallFromParts } from './date-time-picker-wall-time.js';

/** Splits a comma separated attribute value into a list of names. */
export const parseList = (value: string | null): string[] | undefined =>
  value === null
    ? undefined
    : value
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '');

export const TEXT =
  /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;

export const TIME_TEXT = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

/** ISO-style text (`2024-03-05 14:30`, `14:30`) as parts: the lenient fallback of typed input. */
export function parseIsoParts(text: string): ParsedParts | undefined {
  const time = TIME_TEXT.exec(text);
  if (time)
    return {
      hour: Number(time[1]),
      minute: Number(time[2]),
      second: Number(time[3] ?? 0),
      millisecond: Number((time[4] ?? '0').padEnd(3, '0')),
    };
  const m = TEXT.exec(text);
  if (!m) return undefined;
  return {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
    ...(m[4] === undefined
      ? {}
      : {
          hour: Number(m[4]),
          minute: Number(m[5]),
          second: Number(m[6] ?? 0),
          millisecond: Number((m[7] ?? '0').padEnd(3, '0')),
        }),
  };
}

/** A duration given as minutes, `HH:mm`, an ISO duration, or a numeric string, in minutes. */
export function parseDurationMinutes(
  value: string | number | undefined,
): number | undefined {
  if (typeof value === 'number') return value;
  const text = value?.trim();
  if (!text) return undefined;
  return (
    minutesOfText(text) ??
    (Number.isFinite(Number(text)) ? Number(text) : undefined)
  );
}

/** Executes basePattern for WarDateTimePicker. */
export function handleBasePattern(host: DateTimePickerHost): string {
  const fits = (format: string): boolean => {
    const { finer, coarser } = analyzeFormat(format, host.mode);
    return finer.length === 0 && coarser.length === 0;
  };
  if (host.format !== undefined && host.format !== '' && (host.formatFallback !== 'default' || fits(host.format))) return host.format;
  const hour12 = getShownHourCycle(host) === 'h12';
  if (getFormatLocale(host) !== undefined)
    return defaultPattern(host.mode, {
      locale: getFormatLocale(host),
      ...(host.hourCycle === undefined ? {} : { hourCycle: getShownHourCycle(host) }),
      showSeconds: host.withSeconds,
    });
  const time = `${hour12 ? 'hh' : 'HH'}:mm${host.withSeconds ? ':ss' : ''}${
    host.precision === 'millisecond' || host.showMilliseconds ? '.SSS' : ''
  }${hour12 ? ' a' : ''}`;
  switch (host.mode) {
    case 'date':
      return 'yyyy-MM-dd';
    case 'time':
      return time;
    case 'datetime':
      return `yyyy-MM-dd ${time}`;
    case 'month':
      return 'yyyy-MM';
    case 'quarter':
      return "yyyy-'Q'{q}";
    case 'year':
      return 'yyyy';
    case 'decade':
      return "yyyy's'";
    case 'week':
      return "YYYY-'W'ww";
  }
}

/** Executes patternText for WarDateTimePicker. */
export function handlePatternText(host: DateTimePickerHost, wall: number): string {
  return host.getDigits(
    formatTokens(
      host.mode === 'decade' ? periodBounds('decade', wall).start : wall,
      host.effectiveFormat,
      getFormatOptions(host),
    ),
  );
}

/** Executes parseTextBase for WarDateTimePicker. */
export function parseTextBase(host: DateTimePickerHost, text: string,): { wall: number } | { reason: InvalidReason } | 'empty' {
  const first = parseTextCore(host, text);
  const others = (host.parseSeparators ?? []).filter((x) => x !== '');
  if (others.length === 0 || first === 'empty' || 'wall' in first)
    return first;
  const own =
    host.separator === undefined || host.separator === ''
      ? ':'
      : host.separator === 'auto'
        ? localeSeparator(getFormatLocale(host))
        : host.separator;
  const pattern = new RegExp(
    others
      .sort((x, y) => y.length - x.length)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|'),
    'g',
  );
  const swapped = text.replace(pattern, own);
  return swapped === text ? first : parseTextCore(host, swapped);
}

type TextParseResult = { wall: number } | { reason: InvalidReason };

/** Parses with the parser hook, or returns undefined when it has no answer. */
function parseWithParserHook(host: DateTimePickerHost, trimmed: string): TextParseResult | undefined {
  if (host.parser) {
    const out = host.parser(trimmed, {
      locale: getFormatLocale(host),
      format: host.effectiveFormat,
      defaultParse: (value) => {
        const saved = host.parser;
        host.parser = undefined;
        try {
          const r = parseTextBase(host, value);
          return typeof r === 'object' && 'wall' in r
            ? new Date(host.model ? host.model.toInstant(r.wall) : r.wall)
            : null;
        } finally {
          host.parser = saved;
        }
      },
    });
    if (out !== undefined) {
      const ms = out instanceof Date ? out.getTime() : out;
      if (ms === null || !Number.isFinite(ms))
        return { reason: 'unparseable' };
      host.parsedWith = 'hook';
      return {
        wall: representative(
          host.mode,
          host.model ? host.model.toWall(ms) : ms,
          host.periodValue,
          getPeriodOptions(host),
        ),
      };
    }
  }
  return undefined;
}

/** Parses with the parse hook, or returns undefined when it has no answer. */
function parseWithParseHook(host: DateTimePickerHost, trimmed: string): TextParseResult | undefined {
  if (host.parse) {
    const out = host.parse(trimmed, {
      mode: host.mode,
      format: host.effectiveFormat,
      ...(host.locale === undefined ? {} : { locale: getFormatLocale(host) }),
    });
    if (out !== undefined && out !== null) {
      const ms = out instanceof Date ? out.getTime() : out;
      if (Number.isFinite(ms)) {
        host.parsedWith = 'hook';
        const wall = host.model ? host.model.toWall(ms) : ms;
        return { wall: representative(host.mode, wall, host.periodValue, getPeriodOptions(host)) };
      }
    }
  }
  return undefined;
}

/** Tries each date pattern and the lenient fallbacks, returning the parsed parts. */
function parseWithPatterns(host: DateTimePickerHost, trimmed: string): ParsedParts | undefined {
  let parts: ParsedParts | undefined;
  for (const pattern of [
    host.effectiveFormat,
    ...(host.parseFormats ?? []),
    ...handleLocalePatterns(host),
  ]) {
    parts = parseTokens(trimmed, pattern, getFormatOptions(host));
    if (parts !== undefined) {
      host.parsedWith = pattern;
      break;
    }
  }
  if (parts === undefined && !host.strictFormat) {
    parts = parseIsoParts(trimmed);
    if (parts !== undefined) host.parsedWith = 'iso';
  }
  if (parts === undefined && host.lenient && host.mode === 'date') {
    parts = looseDate(trimmed, host.effectiveFormat, getFormatLocale(host));
    if (parts !== undefined) host.parsedWith = 'lenient';
  }
  if (parts === undefined && host.partialDateCompletion) {
    const reference = host.referenceDate;
    parts =
      host.mode === 'date'
        ? completeDate(
            trimmed,
            host.effectiveFormat,
            reference === undefined ? handleNowWall(host) : Number(reference),
          )
        : undefined;
    if (parts !== undefined) host.parsedWith = 'partial';
  }
  return parts;
}

/** Executes parseTextCore for WarDateTimePicker. */
export function parseTextCore(host: DateTimePickerHost, text: string,): { wall: number } | { reason: InvalidReason } | 'empty' {
  const clean =
    host.sanitizeInput === false
      ? text
      : text.replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, '');
  let trimmed = host.parseAnyDigits || host.numberingSystem === 'locale'
    ? fromAnyDigits(clean.trim())
    : fromDigits(clean.trim(), getNumberingSystem(host));
  if (trimmed === '') return 'empty';
  if (host.ambiguityMode === 'reject') {
    const m = /^(\d{1,2})[/.-](\d{1,2})[/.-]\d{2,4}$/.exec(trimmed);
    if (m && Number(m[1]) <= 12 && Number(m[2]) <= 12 && m[1] !== m[2])
      return { reason: 'unparseable' };
  }
  host.parsedWith = undefined;
  if (host.shorthand || host.shorthands) {
    const wall = shorthandWall(trimmed, handleNowWall(host), host.shorthands);
    if (wall !== undefined) {
      host.parsedWith = 'shorthand';
      return { wall: host.mode === 'date' ? startOfDay(wall) : wall };
    }
  }
  if (host.zoneDisplay)
    trimmed = trimmed.replace(/\s+([+-]\d\d:\d\d|[A-Z]{2,5}([+-]\d+)?)$/, '');
  const hooked = parseWithParserHook(host, trimmed) ?? parseWithParseHook(host, trimmed);
  if (hooked) return hooked;
  const parts = parseWithPatterns(host, trimmed);
  if (parts === undefined) return { reason: 'unparseable' };
  const wall = handleWallFromParts(host, parts);
  if (wall === 'bad') return { reason: 'unparseable' };
  return wall === undefined ? { reason: 'impossible-date' } : { wall };
}

/** Executes localePatterns for WarDateTimePicker. */
export function handleLocalePatterns(host: DateTimePickerHost): string[] {
  if (
    host.mode !== 'date' ||
    host.strictFormat ||
    host.format ||
    getFormatLocale(host)
  )
    return [];
  const short = defaultPattern('date', { locale: host.i18n.locale });
  return [short.replace(/y+/, 'yyyy')];
}

/** Executes parseDate for WarDateTimePicker. */
export function parseDate(host: DateTimePickerHost, text: string): Date | null {
  const parsed = parseText(host, text);
  return parsed !== 'empty' && 'wall' in parsed
    ? new Date(parsed.wall)
    : null;
}

/** Executes parseText for WarDateTimePicker. */
export function parseText(host: DateTimePickerHost, text: string,): { wall: number } | { reason: InvalidReason } | 'empty' {
  const typed = host.zones?.convertTyped(text) ?? { text, shift: undefined };
  const parsed = parseTextBase(host, typed.text);
  if (typed.shift && parsed !== 'empty' && 'wall' in parsed)
    return { wall: typed.shift(parsed.wall) };
  return parsed;
}
