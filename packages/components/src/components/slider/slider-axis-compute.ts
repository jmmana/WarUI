import { type ComputeTicksOptions, generateTimeAxisValues, generateDateAxisValues, formatAxisTick } from './slider-axis-format.js';
import type { WarSliderAxis, WarSliderScale, WarSliderScaleFn, WarSliderTick } from './slider-option-types.js';
import { ratioToValue, scaledValueToPercent } from './slider-value-scale.js';

/** Generates major and minor ticks with automatic label thinning on narrow tracks. */
export function computeTicks(options: ComputeTicksOptions): WarSliderTick[] {
  const {
    ticks,
    minorTicks,
    min,
    max,
    step,
    scale,
    scaleExponent,
    scaleFn,
    axis,
    type,
    locale,
    timeZone,
    trackWidth,
    formatTick,
    tickFormat,
  } = options;

  const isDateTimeAxis =
    axis === 'date' || axis === 'time' || axis === 'datetime';
  const enabled =
    (ticks !== null && ticks !== false && ticks !== 0) || isDateTimeAxis;
  if (!enabled || max <= min) return [];

  const span = max - min;
  let majorValues: number[] = [];

  majorValues = collectMajorValues(ticks, span, min, max, majorValues, isDateTimeAxis, axis, scale, scaleExponent, scaleFn, step);

  // Deduplicate closely spaced major values.
  const dedupedMajor: number[] = dedupeMajorValues(majorValues);

  const effectiveWidth = trackWidth > 0 ? trackWidth : 320;
  const maxVisibleLabels = Math.max(2, Math.floor(effectiveWidth / 56));
  const labelStride =
    dedupedMajor.length > maxVisibleLabels
      ? Math.ceil((dedupedMajor.length - 1) / (maxVisibleLabels - 1))
      : 1;

  const formatOne = createTickLabeler(tickFormat, type, axis, locale, isDateTimeAxis, span, timeZone, formatTick);

  const result: WarSliderTick[] = [];
  const minorCount =
    Number.isInteger(minorTicks) && minorTicks > 0 ? Math.min(minorTicks, 10) : 0;

  appendTickEntries(dedupedMajor, min, max, scale, scaleExponent, scaleFn, labelStride, result, formatOne, minorCount);

  return result;
}

/** Creates the label formatter for major ticks. */
function createTickLabeler(tickFormat: ((value: number | Date, locale: string) => string) | null | undefined, type: string, axis: WarSliderAxis, locale: string, isDateTimeAxis: boolean, span: number, timeZone: string, formatTick: (raw: number) => string) {
  return (raw: number): string => {
    if (typeof tickFormat === 'function') {
      try {
        const arg = type === 'date' || axis === 'date' || axis === 'datetime' ? new Date(raw) : raw;
        const custom = tickFormat(arg, locale);
        if (typeof custom === 'string') return custom;
      } catch {
        // Fallback below.
      }
    }
    if (isDateTimeAxis) {
      return formatAxisTick(raw, axis, span, locale, timeZone);
    }
    return formatTick(raw);
  };
}

/** Collects the major tick values for the configured scale and axis. */
function collectMajorValues(ticks: number | boolean | null, span: number, min: number, max: number, majorValues: number[], isDateTimeAxis: boolean, axis: WarSliderAxis, scale: WarSliderScale, scaleExponent: number, scaleFn: WarSliderScaleFn | null | undefined, step: number) {
  if (typeof ticks === 'number' && Number.isFinite(ticks) && ticks > 0) {
    const maxCount = 200;
    const count = Math.min(maxCount, Math.floor(span / ticks));
    for (let i = 0; i <= count; i += 1) {
      const val = Number((min + i * ticks).toFixed(8));
      if (val <= max + 1e-9) majorValues.push(Math.min(max, val));
    }
    if (majorValues.length === 0 ||
      Math.abs(majorValues[majorValues.length - 1]! - max) > 1e-6) {
      majorValues.push(max);
    }
  } else if (isDateTimeAxis) {
    majorValues =
      axis === 'time'
        ? generateTimeAxisValues(min, max)
        : generateDateAxisValues(min, max);
  } else if (scale === 'log' && min > 0 && max > min) {
    const minExp = Math.floor(Math.log10(min));
    const maxExp = Math.ceil(Math.log10(max));
    const set = new Set<number>();
    set.add(min);
    for (let exp = minExp; exp <= maxExp; exp += 1) {
      const val = Math.pow(10, exp);
      if (val > min && val < max) set.add(val);
    }
    set.add(max);
    majorValues = Array.from(set).sort((a, b) => a - b);
  } else if (scale !== 'linear') {
    const count = 4;
    for (let i = 0; i <= count; i += 1) {
      const r = i / count;
      majorValues.push(
        ratioToValue(r, min, max, scale, scaleExponent, scaleFn)
      );
    }
  } else {
    // Auto interval: target ~5 major ticks aligned to nice steps.
    const rawInterval = span / 5;
    const effective = step > 0 && span / step <= 10 ? step : Math.max(step, rawInterval);
    const count = Math.min(20, Math.max(1, Math.round(span / effective)));
    for (let i = 0; i <= count; i += 1) {
      const val = i === count ? max : Number((min + (span * i) / count).toFixed(8));
      majorValues.push(val);
    }
  }
  return majorValues;
}

/** Drops major values that sit closer than a rounding step. */
function dedupeMajorValues(majorValues: number[]) {
  const dedupedMajor: number[] = [];
  for (const val of majorValues) {
    const prev = dedupedMajor[dedupedMajor.length - 1];
    if (prev === undefined || Math.abs(val - prev) > 1e-9) {
      dedupedMajor.push(val);
    }
  }
  return dedupedMajor;
}

/** Appends the major and minor tick entries for each major value. */
function appendTickEntries(dedupedMajor: number[], min: number, max: number, scale: WarSliderScale, scaleExponent: number, scaleFn: WarSliderScaleFn | null | undefined, labelStride: number, result: WarSliderTick[], formatOne: (raw: number) => string, minorCount: number) {
  for (let i = 0; i < dedupedMajor.length; i += 1) {
    const raw = dedupedMajor[i]!;
    const pct = scaledValueToPercent(raw, min, max, scale, scaleExponent, scaleFn);
    const isLast = i === dedupedMajor.length - 1;
    const showLabel = i % labelStride === 0 || isLast;
    result.push({
      rawValue: raw,
      percent: pct,
      major: true,
      label: formatOne(raw),
      showLabel,
    });

    if (minorCount > 0 && i < dedupedMajor.length - 1) {
      const nextRaw = dedupedMajor[i + 1]!;
      const nextPct = scaledValueToPercent(
        nextRaw,
        min,
        max,
        scale,
        scaleExponent,
        scaleFn
      );
      for (let m = 1; m <= minorCount; m += 1) {
        const frac = m / (minorCount + 1);
        const mPct = pct + (nextPct - pct) * frac;
        const mRaw = ratioToValue(
          mPct / 100,
          min,
          max,
          scale,
          scaleExponent,
          scaleFn
        );
        result.push({
          rawValue: mRaw,
          percent: mPct,
          major: false,
          label: '',
          showLabel: false,
        });
      }
    }
  }
}
