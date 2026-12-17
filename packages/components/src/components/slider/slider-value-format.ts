import { getSharedDateTimeFormatter } from './slider-reliability.js';
import { convertSliderUnit } from './slider-i18n.js';
import { type FormatValueOptions, formatNumSafe, appendUnitSymbol, formatRelativeDateMs } from './slider-value-format-parts.js';
import type { WarSliderNotation } from './slider-option-types.js';

/** Formats the slider's current value for visual display or screen-reader announcement. */
export function formatSliderValue(options: FormatValueOptions): string {
  const {
    rawValue,
    min,
    max,
    type,
    displayAs,
    relativeBase,
    precision,
    precisionExplicit = false,
    locale,
    timeZone,
    format,
    numberFormat = null,
    dateFormat = null,
    calendar = '',
    numberingSystem = '',
    unit = '',
    unitSystem = 'auto',
    abbreviate = false,
    currency = '',
    notation = 'standard',
    axis = 'none',
    stops,
    spoken = false,
    durationUnit,
    nowMs,
  } = options;

  const numFormatObj: Intl.NumberFormatOptions =
    numberFormat && typeof numberFormat === 'object' ? numberFormat : {};
  const numFormatPreset =
    typeof numberFormat === 'string' ? numberFormat.trim() : '';
  const ns = numberingSystem.trim();
  const cal = calendar.trim();
  const isAbbr = Boolean(abbreviate) && !spoken;

  if (stops.length > 0) {
    const idx = Math.min(stops.length - 1, Math.max(0, Math.round(rawValue)));
    return stops[idx]?.label ?? String(rawValue);
  }

  if (displayAs === 'percentage') {
    const span = max - min;
    const ratio = span <= 0 ? 0 : (rawValue - min) / span;
    return formatNumSafe(
      ratio,
      locale,
      {
        style: 'percent',
        maximumFractionDigits: Math.min(precision, 2),
        ...numFormatObj,
      },
      ns,
    );
  }

  if (displayAs === 'relative') {
    const delta = Number((rawValue - relativeBase).toFixed(precision));
    const normalized = Object.is(delta, -0) ? 0 : delta;
    const formattedDelta = formatNumSafe(
      normalized,
      locale,
      {
        signDisplay: normalized === 0 ? 'auto' : 'always',
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
        ...numFormatObj,
      },
      ns,
    );
    return unit ? appendUnitSymbol(formattedDelta, unit) : formattedDelta;
  }

  if (typeof format === 'function') {
    try {
      const arg = type === 'date' ? new Date(rawValue) : rawValue;
      const result = format(arg, locale);
      if (typeof result === 'string' && result.length > 0) return result;
    } catch {
      // Fall back to built-in formatting.
    }
  }

  if (type === 'date') {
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

  if (type === 'time') {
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

  if (type === 'duration') {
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

  // Numeric formatting: currency, percent, compact, unit, or decimal.
  const formatStr = typeof format === 'string' ? format.trim() : '';
  const effectiveNotation: WarSliderNotation =
    formatStr === 'compact'
      ? 'compact'
      : numFormatPreset === 'compact' ||
          numFormatPreset === 'scientific' ||
          numFormatPreset === 'engineering' ||
          numFormatPreset === 'standard'
        ? numFormatPreset
        : numFormatObj.notation ?? notation;

  const trimmedCurrency = currency.trim().toUpperCase();
  if (
    formatStr === 'currency' ||
    formatStr.startsWith('currency:') ||
    (trimmedCurrency && formatStr !== 'percent')
  ) {
    const currCode = formatStr.includes(':')
      ? formatStr.split(':')[1]?.trim().toUpperCase() || trimmedCurrency || 'USD'
      : trimmedCurrency || 'USD';
    let minFrac = effectiveNotation === 'compact' ? 0 : precision;
    let maxFrac =
      effectiveNotation === 'compact' ? Math.max(precision, 1) : precision;
    if (!precisionExplicit && effectiveNotation === 'standard') {
      try {
        const currDefaults = new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: currCode,
        }).resolvedOptions();
        if (currDefaults.maximumFractionDigits === 0) {
          minFrac = 0;
          maxFrac = 0;
        }
      } catch {
        // Keep precision fallback.
      }
    }
    const currOpts: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: currCode,
      currencyDisplay: spoken ? 'name' : isAbbr ? 'narrowSymbol' : 'symbol',
      notation: effectiveNotation,
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
      ...numFormatObj,
    };
    try {
      return formatNumSafe(rawValue, locale, currOpts, ns);
    } catch {
      return `${currCode} ${rawValue.toFixed(precision)}`;
    }
  }

  if (formatStr === 'percent') {
    const ratio = max > 1 || min < 0 ? rawValue / 100 : rawValue;
    return formatNumSafe(
      ratio,
      locale,
      {
        style: 'percent',
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
        ...numFormatObj,
      },
      ns,
    );
  }

  const trimmedUnit = unit.trim();
  if (trimmedUnit) {
    const converted = convertSliderUnit(rawValue, trimmedUnit, unitSystem);
    const displayVal = converted.value;
    const displayUnit = converted.unit;
    const unitPrecision = converted.converted ? Math.max(precision, 1) : precision;
    const unitOpts: Intl.NumberFormatOptions = {
      style: 'unit',
      unit: displayUnit,
      unitDisplay: spoken ? 'long' : isAbbr ? 'narrow' : 'short',
      notation: effectiveNotation,
      minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
      maximumFractionDigits:
        effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
      ...numFormatObj,
      ...(ns ? { numberingSystem: ns } : {}),
    };
    try {
      return new Intl.NumberFormat(locale, unitOpts).format(displayVal);
    } catch {
      if (ns) {
        try {
          const withoutNs = { ...unitOpts };
          delete withoutNs.numberingSystem;
          return new Intl.NumberFormat(locale, withoutNs).format(displayVal);
        } catch {
          // Fall through to custom unit symbol.
        }
      }
      // Custom unit symbol not in Intl unit list (e.g. "dB", "Hz", "px").
      const numText = formatNumSafe(
        displayVal,
        locale,
        {
          notation: effectiveNotation,
          minimumFractionDigits: effectiveNotation === 'compact' ? 0 : unitPrecision,
          maximumFractionDigits:
            effectiveNotation === 'compact' ? Math.max(unitPrecision, 1) : unitPrecision,
          ...numFormatObj,
        },
        ns,
      );
      return appendUnitSymbol(numText, displayUnit);
    }
  }

  if (effectiveNotation !== 'standard' || Object.keys(numFormatObj).length > 0) {
    return formatNumSafe(
      rawValue,
      locale,
      {
        notation: effectiveNotation,
        minimumFractionDigits: effectiveNotation === 'compact' ? 0 : precision,
        maximumFractionDigits:
          effectiveNotation === 'compact' ? Math.max(precision, 1) : precision,
        ...numFormatObj,
      },
      ns,
    );
  }

  return formatNumSafe(
    rawValue,
    locale,
    {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    },
    ns,
  );
}
