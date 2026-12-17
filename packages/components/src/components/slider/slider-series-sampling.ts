import type { WarSliderSamplingMethod, WarSliderSampledSeries } from './slider-reliability-types.js';

/** Sanitizes an arbitrary numeric array, filtering non-finite values without throwing. */
export function sanitizeSliderSeries(
  values: readonly unknown[] | null | undefined,
): {
  validValues: number[];
  invalidCount: number;
  totalCount: number;
  partial: boolean;
} {
  if (!values || !Array.isArray(values) || values.length === 0) {
    return { validValues: [], invalidCount: 0, totalCount: 0, partial: false };
  }
  const list = values as readonly unknown[];
  const validValues: number[] = [];
  let invalidCount = 0;
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    if (typeof v === 'number' && Number.isFinite(v)) {
      validValues.push(v);
    } else {
      invalidCount += 1;
    }
  }
  return {
    validValues,
    invalidCount,
    totalCount: list.length,
    partial: invalidCount > 0 && validValues.length > 0,
  };
}


export function resolveAccuracyNote(
  method: WarSliderSamplingMethod,
  windowed: boolean,
): string {
  const base =
    method === 'aggregate'
      ? 'Bucket means preserve overall distribution shape; narrow single-bin spikes are averaged.'
      : method === 'min-max'
        ? 'Bucket min/max pairs preserve extreme peaks and troughs while bounding DOM elements.'
        : method === 'uniform'
          ? 'Uniform stride sampling preserves endpoints and spacing; intermediate points between strides are omitted.'
          : 'All points are rendered without downsampling.';
  return windowed
    ? `${base} Windowing restricts the rendered range to the region surrounding the current value.`
    : base;
}


/**
 * Aggregates, samples, or windows large numeric series (e.g. histograms up to 1M+ points)
 * within `maxPoints` while documenting the accuracy rule.
 */
export function sampleSliderSeries(
  rawValues: readonly number[] | null | undefined,
  maxPoints: number,
  method: WarSliderSamplingMethod = 'auto',
  options: {
    windowing?: boolean;
    focusRatio?: number;
    defaultMethod?: Exclude<WarSliderSamplingMethod, 'auto'>;
  } = {},
): WarSliderSampledSeries {
  if (!rawValues || !Array.isArray(rawValues) || rawValues.length === 0) {
    return {
      values: [],
      summary: {
        totalPoints: 0,
        renderedPoints: 0,
        hiddenPoints: 0,
        method,
        windowed: false,
        windowStart: 0,
        windowEnd: 0,
        accuracyNote: 'No data points supplied.',
      },
    };
  }

  const list = rawValues as readonly number[];
  const totalPoints = list.length;
  const limit =
    Number.isFinite(maxPoints) && maxPoints >= 2 ? Math.floor(maxPoints) : 200;
  const effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'> =
    method === 'auto' ? (options.defaultMethod ?? 'aggregate') : method;

  if (effectiveMethod === 'none' || totalPoints <= limit) {
    const out = new Array<number>(totalPoints);
    for (let i = 0; i < totalPoints; i += 1) {
      const n = list[i] ?? 0;
      out[i] = Number.isFinite(n) ? n : 0;
    }
    return {
      values: out,
      summary: {
        totalPoints,
        renderedPoints: totalPoints,
        hiddenPoints: 0,
        method: effectiveMethod,
        windowed: false,
        windowStart: 0,
        windowEnd: totalPoints,
        accuracyNote: resolveAccuracyNote(effectiveMethod, false),
      },
    };
  }

  if (options.windowing) {
    const ratio = Number.isFinite(options.focusRatio)
      ? Math.min(1, Math.max(0, options.focusRatio ?? 0.5))
      : 0.5;
    const center = Math.round(ratio * (totalPoints - 1));
    const half = Math.floor(limit / 2);
    let start = Math.max(0, center - half);
    let end = start + limit;
    if (end > totalPoints) {
      end = totalPoints;
      start = Math.max(0, end - limit);
    }
    const out: number[] = [];
    for (let i = start; i < end; i += 1) {
      const n = list[i] ?? 0;
      out.push(Number.isFinite(n) ? n : 0);
    }
    return {
      values: out,
      summary: {
        totalPoints,
        renderedPoints: out.length,
        hiddenPoints: Math.max(0, totalPoints - out.length),
        method: effectiveMethod,
        windowed: true,
        windowStart: start,
        windowEnd: end,
        accuracyNote: resolveAccuracyNote(effectiveMethod, true),
      },
    };
  }

  const out: number[] = [];
  if (effectiveMethod === 'uniform') {
    const denom = Math.max(1, limit - 1);
    for (let i = 0; i < limit; i += 1) {
      const idx = Math.min(
        totalPoints - 1,
        Math.round((i / denom) * (totalPoints - 1)),
      );
      const n = list[idx] ?? 0;
      out.push(Number.isFinite(n) ? n : 0);
    }
  } else if (effectiveMethod === 'min-max') {
    const buckets = Math.max(1, Math.floor(limit / 2));
    for (let b = 0; b < buckets; b += 1) {
      const start = Math.floor((b * totalPoints) / buckets);
      const end = Math.max(
        start + 1,
        Math.floor(((b + 1) * totalPoints) / buckets),
      );
      let minVal = Infinity;
      let maxVal = -Infinity;
      for (let i = start; i < end && i < totalPoints; i += 1) {
        const n = list[i] ?? 0;
        const safe = Number.isFinite(n) ? n : 0;
        if (safe < minVal) minVal = safe;
        if (safe > maxVal) maxVal = safe;
      }
      if (Number.isFinite(minVal)) out.push(minVal);
      if (Number.isFinite(maxVal) && maxVal !== minVal && out.length < limit) {
        out.push(maxVal);
      }
    }
  } else {
    // 'aggregate': bucket mean preserving overall shape and energy.
    for (let b = 0; b < limit; b += 1) {
      const start = Math.floor((b * totalPoints) / limit);
      const end = Math.max(
        start + 1,
        Math.floor(((b + 1) * totalPoints) / limit),
      );
      let sum = 0;
      let count = 0;
      for (let i = start; i < end && i < totalPoints; i += 1) {
        const n = list[i] ?? 0;
        if (Number.isFinite(n)) {
          sum += n;
          count += 1;
        }
      }
      out.push(count > 0 ? sum / count : 0);
    }
  }

  return {
    values: out,
    summary: {
      totalPoints,
      renderedPoints: out.length,
      hiddenPoints: Math.max(0, totalPoints - out.length),
      method: effectiveMethod,
      windowed: false,
      windowStart: 0,
      windowEnd: totalPoints,
      accuracyNote: resolveAccuracyNote(effectiveMethod, false),
    },
  };
}
