import { resolveDefaultRaw } from './slider-value.js';
import { getNormalizedMarks, getNormalizedMarkers, getActiveZone, getEffectivePrecision } from './slider-scale-getters.js';
import { getEffectiveDisplayAs } from './slider-validation-getters.js';
import { getNormalizedRatingStops, isNeutralUntouchedState, getNormalizedChapters, isPendingStatus, getNormalizedStops, getBounds } from './slider-option-getters.js';
import { getEffectiveNotation, getEffectiveAxis, getEffectiveScale, getEffectiveType } from './slider-locale-props.js';
import { formatSliderMessage } from './slider-i18n.js';
import { applyValueTemplate, findActiveChapter, formatMediaTime, formatRemainingDuration, formatSliderValue, formatSpeedValue, scaledValueToPercent } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import { handleCaptureBoundaryError } from './slider-reliability-ops.js';
import { getCurrentTime } from './slider-clock.js';

/** Formats a rating value from its stop labels, or null when no stop matches. */
function formatRatingValue(host: SliderHost, rawValue: number, spoken: boolean): string | null {
  if (isNeutralUntouchedState(host)) {
    return host.getMessage('sliderRatingUnselected');
  }
  const stop = getNormalizedRatingStops(host).find(
    (s) => Math.abs(s.value - rawValue) < 1e-6,
  );
  if (stop) {
    return spoken ? `${stop.value}, ${stop.label}` : stop.label;
  }
  return null;
}

/** Runs the custom formatter, falling back to the last good text; null means use the built-in formatter. */
function formatWithCustomFormatter(host: SliderHost, format: NonNullable<SliderHost['format']> & ((...args: never[]) => unknown), rawValue: number): string | null {
  try {
    const arg = getEffectiveType(host) === 'date' ? new Date(rawValue) : rawValue;
    const customRes = (format as (v: number | Date, l: string) => unknown)(arg, host.resolvedLocale);
    if (typeof customRes === 'string' && customRes.length > 0) {
      host.lastGoodFormatted = customRes;
      return customRes;
    }
  } catch (err) {
    handleCaptureBoundaryError(host, 'formatter', err);
    if (host.lastGoodFormatted) {
      return host.lastGoodFormatted;
    }
  }
  return null;
}

/** Tells whether the slider shows a plain number with no custom format or stops. */
function isPlainNumberMode(host: SliderHost): boolean {
  return (
    !host.format &&
    getEffectiveType(host) === 'number' &&
    getNormalizedStops(host).length === 0
  );
}

/** Executes formatRawValue for the slider. */
export function formatRawValue(host: SliderHost, rawValue: number, spoken = false): string {
  if (host.seek && isPlainNumberMode(host)) {
    const { max } = getBounds(host);
    if (host.liveStream && Math.abs(rawValue - max) < 1e-6) {
      return host.getMessage('sliderLive');
    }
    return formatMediaTime(rawValue);
  }
  if (host.speed && isPlainNumberMode(host)) {
    return formatSpeedValue(
      host.isSpeedPaused ? 0 : rawValue,
      host.getMessage('sliderSpeedPaused'),
    );
  }
  if (host.rating && isPlainNumberMode(host)) {
    const rated = formatRatingValue(host, rawValue, spoken);
    if (rated !== null) return rated;
  }
  const { min, max } = getBounds(host);
  const base =
    host.relativeBase !== null && Number.isFinite(host.relativeBase)
      ? host.relativeBase
      : host.defaultValue !== null
        ? resolveDefaultRaw(host)
        : 0;
  if (typeof host.format === 'function') {
    const custom = formatWithCustomFormatter(host, host.format, rawValue);
    if (custom !== null) return custom;
  }
  const out = formatWithSliderOptions(rawValue, min, max, host, base, spoken);
  if (!spoken) {
    host.lastGoodFormatted = out;
  }
  if (
    host.zoom &&
    !host.unit &&
    !host.format &&
    getEffectiveDisplayAs(host) === 'value' &&
    getEffectiveType(host) === 'number' &&
    getNormalizedStops(host).length === 0 &&
    !out.endsWith('%')
  ) {
    return `${out}%`;
  }
  return out;
}

/** Formats the raw value with the options derived from the slider state. */
function formatWithSliderOptions(rawValue: number, min: number, max: number, host: SliderHost, base: number, spoken: boolean) {
  return formatSliderValue({
    rawValue,
    min,
    max,
    type: getEffectiveType(host),
    displayAs: getEffectiveDisplayAs(host),
    relativeBase: base,
    precision: getEffectivePrecision(host),
    precisionExplicit: host.precision !== null,
    locale: host.resolvedLocale,
    timeZone: host.timeZone,
    format: typeof host.format === 'function' ? null : host.format,
    numberFormat: host.numberFormat,
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    numberingSystem: host.numberingSystem,
    unit: host.unit,
    unitSystem: host.unitSystem,
    abbreviate: host.abbreviate,
    currency: host.currency,
    notation: getEffectiveNotation(host),
    axis: getEffectiveAxis(host),
    stops: getNormalizedStops(host),
    spoken,
    nowMs: getCurrentTime(host),
    durationUnit: (unit, count) => {
      const key = unit === 'hour'
        ? count === 1
          ? 'sliderHour'
          : 'sliderHours'
        : unit === 'minute'
          ? count === 1
            ? 'sliderMinute'
            : 'sliderMinutes'
          : count === 1
            ? 'sliderSecond'
            : 'sliderSeconds';
      return host.getMessage(key, { count });
    },
  });
}

/** Executes formatTemplateVars for the slider. */
export function formatTemplateVars(host: SliderHost, spoken = false) {
  const { min, max } = getBounds(host);
  const pct = Math.round(
    scaledValueToPercent(
      host.internalRaw,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn,
    ),
  );
  const zone = getActiveZone(host);
  const pctFormatted = (() => {
    try {
      return new Intl.NumberFormat(host.resolvedLocale, {
        style: 'percent',
        maximumFractionDigits: 0,
        ...(host.numberingSystem ? { numberingSystem: host.numberingSystem } : {}),
      }).format(pct / 100);
    } catch {
      return `${pct}%`;
    }
  })();
  return {
    value: formatRawValue(host, host.internalRaw, spoken),
    raw: host.internalRaw,
    percent: pctFormatted,
    min: formatRawValue(host, min, false),
    max: formatRawValue(host, max, false),
    zone: zone?.label ?? '',
  };
}

/** Executes getFormattedValue for the slider. */
export function getFormattedValue(host: SliderHost, spoken = false): string {
  let formatted = formatRawValue(host, host.internalRaw, spoken);
  if (host.messageFormat) {
    const msgVars = formatTemplateVars(host, spoken);
    const formattedMsg = formatSliderMessage(
      host.messageFormat,
      host.resolvedLocale,
      { ...msgVars, count: host.internalRaw },
      host.pluralRules,
      host.numberingSystem,
    );
    if (formattedMsg) {
      formatted = formattedMsg;
    }
  } else if (host.readoutTemplate) {
    formatted = applyValueTemplate(
      host.readoutTemplate,
      formatTemplateVars(host, spoken),
    );
  }
  if (spoken) {
    const extras: string[] = collectSpokenExtras(host, formatted);
    if (extras.length > 0) {
      return `${formatted}, ${extras.join(', ')}`;
    }
  }
  return formatted;
}

/** Collects the mark, marker, zone, mute, chapter and status phrases added to spoken text. */
function collectSpokenExtras(host: SliderHost, formatted: string) {
  const extras: string[] = [];
  const matchingMark = getNormalizedMarks(host).find(
    (m) => m.label && Math.abs(m.rawValue - host.internalRaw) < 1e-6
  );
  if (matchingMark) extras.push(matchingMark.label);
  const matchingMarker = getNormalizedMarkers(host).find(
    (m) => m.label && Math.abs(m.rawValue - host.internalRaw) < 1e-6
  );
  if (matchingMarker && matchingMarker.label !== matchingMark?.label) {
    extras.push(matchingMarker.label);
  }
  const zone = getActiveZone(host);
  if (zone?.label && !formatted.includes(zone.label)) {
    extras.push(zone.label);
  }
  if (host.muted) {
    extras.push(host.getMessage('sliderMuted'));
  }
  if (host.seek && getNormalizedChapters(host).length > 0) {
    const ch = findActiveChapter(host.internalRaw, getNormalizedChapters(host));
    if (ch?.label) {
      extras.push(host.getMessage('sliderChapter', { label: ch.label }));
    }
  }
  if (isPendingStatus(host)) {
    extras.push(host.getMessage('sliderPending'));
  }
  if (host.isScheduleActive && host.scheduleRemainingMs > 0) {
    extras.push(
      host.getMessage('sliderScheduleActive', {
        remaining: formatRemainingDuration(host.scheduleRemainingMs),
      })
    );
  }
  return extras;
}

/** Executes getTooltipText for the slider. */
export function getTooltipText(host: SliderHost): string {
  if (typeof host.tooltipFormat === 'function') {
    try {
      const arg =
        getEffectiveType(host) === 'date'
          ? new Date(host.internalRaw)
          : host.internalRaw;
      const result = host.tooltipFormat(arg, host.resolvedLocale);
      if (typeof result === 'string' && result.length > 0) return result;
    } catch (err) {
      handleCaptureBoundaryError(host, 'formatter', err);
    }
  }
  if (typeof host.tooltipFormat === 'string' && host.tooltipFormat) {
    return applyValueTemplate(
      host.tooltipFormat,
      formatTemplateVars(host, false),
    );
  }
  return host.getFormattedValue(false);
}
