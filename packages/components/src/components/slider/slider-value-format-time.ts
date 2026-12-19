import { getSharedDateTimeFormatter } from './slider-reliability.js';
import { formatNumSafe, formatRelativeDateMs } from './slider-value-format-parts.js';
import type { FormatContext } from './slider-value-format-context.js';

/** Formats a date value, honouring relative, styled and custom formats. */
export function formatDateValue(ctx: FormatContext): string {
  const { rawValue, relativeBase, locale, timeZone, dateFormat, spoken, nowMs, ns } = ctx;
  if (!Number.isFinite(rawValue)) return '';
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) return '';
  const tz = timeZone || 'UTC';

  if (dateFormat === 'relative') {
    const baseMs = Number.isFinite(relativeBase) && relativeBase !== 0
      ? relativeBase
      : (typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now());
    return formatRelativeDateMs(rawValue, baseMs, locale, spoken, ns);
  }

  const formatWithDateFallback = createDateFallbackFormatter(ctx, date, tz);
  return formatDateStyled(ctx, formatWithDateFallback, tz);
}

/** Creates a date formatter that falls back to a fixed ISO date. */
function createDateFallbackFormatter(ctx: FormatContext, date: Date, tz: string): (opts: Intl.DateTimeFormatOptions) => string {
  const { locale, timeZone, calendar, numberingSystem, ns, cal } = ctx;
  const baseDateOpts: Intl.DateTimeFormatOptions = {
    timeZone: tz,
    ...(cal ? { calendar: cal } : {}),
    ...(ns ? { numberingSystem: ns } : {}),
  };

  const formatWithDateFallback = (opts: Intl.DateTimeFormatOptions): string => {
    try {
      return getSharedDateTimeFormatter(locale, {
        ...baseDateOpts,
        ...opts,
      }).format(date);
    } catch {
      try {
        return getSharedDateTimeFormatter(locale, {
          timeZone: tz,
          ...opts,
        }).format(date);
      } catch {
        return date.toISOString().slice(0, 10);
      }
    }
  };
  return formatWithDateFallback;
}

/** Formats a date with the configured style or axis defaults. */
function formatDateStyled(ctx: FormatContext, formatWithDateFallback: (opts: Intl.DateTimeFormatOptions) => string, tz: string): string {
  const { dateFormat, axis, spoken, isAbbr } = ctx;
  if (dateFormat && typeof dateFormat === 'object') {
    return formatWithDateFallback(dateFormat);
  }
  if (
    dateFormat === 'short' ||
    dateFormat === 'medium' ||
    dateFormat === 'long' ||
    dateFormat === 'full'
  ) {
    const style = spoken && dateFormat === 'short' ? 'long' : dateFormat;
    if (axis === 'datetime') {
      return formatWithDateFallback({
        dateStyle: style,
        timeStyle: style === 'full' || style === 'long' ? 'long' : 'short',
      });
    }
    return formatWithDateFallback({ dateStyle: style });
  }

  if (axis === 'datetime') {
    return formatWithDateFallback({
      dateStyle: spoken ? 'full' : isAbbr ? 'short' : 'medium',
      timeStyle: spoken ? 'long' : 'short',
    });
  }
  if (spoken && axis === 'date') {
    const dateStr = formatWithDateFallback({ dateStyle: 'full' });
    return `${dateStr} (${tz})`;
  }
  return formatWithDateFallback({
    dateStyle: spoken ? 'long' : isAbbr ? 'short' : 'medium',
  });
}

/** Formats a time-of-day value from seconds. */
export function formatTimeValue(ctx: FormatContext): string {
  const { rawValue, locale, timeZone, dateFormat, calendar, numberingSystem, axis, spoken, ns, cal } = ctx;
  const totalSec = Math.max(0, Math.round(rawValue));
  const date = new Date(Date.UTC(2000, 0, 1, 0, 0, totalSec));
  const tz = timeZone || 'UTC';
  const timeStyle =
    dateFormat === 'short' || dateFormat === 'medium' || dateFormat === 'long' || dateFormat === 'full'
      ? dateFormat
      : totalSec % 60 !== 0
        ? 'medium'
        : 'short';
  try {
    const timeStr = getSharedDateTimeFormatter(locale, {
      ...(dateFormat && typeof dateFormat === 'object'
        ? dateFormat
        : { timeStyle }),
      timeZone: tz,
      ...(cal ? { calendar: cal } : {}),
      ...(ns ? { numberingSystem: ns } : {}),
    }).format(date);
    return spoken && axis === 'time' ? `${timeStr} (${tz})` : timeStr;
  } catch {
    try {
      const timeStr = getSharedDateTimeFormatter(locale, {
        timeStyle: totalSec % 60 !== 0 ? 'medium' : 'short',
        timeZone: tz,
      }).format(date);
      return spoken && axis === 'time' ? `${timeStr} (${tz})` : timeStr;
    } catch {
      const h = Math.floor(totalSec / 3600) % 24;
      const m = Math.floor((totalSec % 3600) / 60);
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }
}

/** Formats a duration value as clock, spoken or short text. */
export function formatDurationValue(ctx: FormatContext): string {
  const { rawValue, locale, format, spoken, durationUnit, ns } = ctx;
  const totalSec = Math.max(0, Math.round(rawValue));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad2 = (n: number) =>
    formatNumSafe(n, locale, { minimumIntegerDigits: 2, useGrouping: false }, ns);

  if (format === 'clock' && !spoken) {
    if (h > 0) {
      return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    }
    return `${pad2(m)}:${pad2(s)}`;
  }

  if (spoken && durationUnit) {
    const parts: string[] = [];
    if (h > 0) parts.push(durationUnit('hour', h));
    if (m > 0) parts.push(durationUnit('minute', m));
    if (s > 0 || parts.length === 0) parts.push(durationUnit('second', s));
    return parts.join(', ');
  }

  const fmtInt = (n: number) =>
    formatNumSafe(n, locale, { maximumFractionDigits: 0, useGrouping: false }, ns);
  const parts: string[] = [];
  if (h > 0) parts.push(`${fmtInt(h)}h`);
  if (m > 0) parts.push(`${fmtInt(m)}m`);
  if (s > 0 || parts.length === 0) parts.push(`${fmtInt(s)}s`);
  return parts.join(' ');
}
