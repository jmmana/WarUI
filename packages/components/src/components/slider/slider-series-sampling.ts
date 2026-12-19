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
    return createEmptySeries(method);
  }

  const list = rawValues as readonly number[];
  const totalPoints = list.length;
  const limit =
    Number.isFinite(maxPoints) && maxPoints >= 2 ? Math.floor(maxPoints) : 200;
  const effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'> =
    method === 'auto' ? (options.defaultMethod ?? 'aggregate') : method;

  if (effectiveMethod === 'none' || totalPoints <= limit) {
    return sampleAllPoints(totalPoints, list, effectiveMethod);
  }

  if (options.windowing) {
    return sampleWindowedPoints(options, totalPoints, limit, list, effectiveMethod);
  }

  const out: number[] = [];
  if (effectiveMethod === 'uniform') {
    sampleUniformPoints(limit, totalPoints, list, out);
  } else if (effectiveMethod === 'min-max') {
    sampleMinMaxPoints(limit, totalPoints, list, out);
  } else {
    // 'aggregate': bucket mean preserving overall shape and energy.
    sampleAggregatePoints(limit, totalPoints, list, out);
  }

  return createSampledSeries(out, totalPoints, effectiveMethod);
}

/** Builds the result of an unwindowed sampling pass. */
function createSampledSeries(out: number[], totalPoints: number, effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'>): WarSliderSampledSeries {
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

/** Builds the empty result for missing data. */
function createEmptySeries(method: WarSliderSamplingMethod): WarSliderSampledSeries {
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

/** Returns every point when no sampling is needed. */
function sampleAllPoints(totalPoints: number, list: readonly number[], effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'>) {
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

/** Returns the focused window of points. */
function sampleWindowedPoints(options: { windowing?: boolean; focusRatio?: number; defaultMethod?: Exclude<WarSliderSamplingMethod, "auto">; }, totalPoints: number, limit: number, list: readonly number[], effectiveMethod: Exclude<WarSliderSamplingMethod, 'auto'>) {
  const { start, end } = computeFocusWindow(options, totalPoints, limit);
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

/** Computes the focused window range around the focus ratio. */
function computeFocusWindow(options: { windowing?: boolean; focusRatio?: number; defaultMethod?: Exclude<WarSliderSamplingMethod, "auto">; }, totalPoints: number, limit: number) {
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
  return { start, end };
}

/** Samples evenly spaced points from the list. */
function sampleUniformPoints(limit: number, totalPoints: number, list: readonly number[], out: number[]) {
  const denom = Math.max(1, limit - 1);
  for (let i = 0; i < limit; i += 1) {
    const idx = Math.min(
      totalPoints - 1,
      Math.round((i / denom) * (totalPoints - 1))
    );
    const n = list[idx] ?? 0;
    out.push(Number.isFinite(n) ? n : 0);
  }
}

/** Samples the bucket mean, preserving overall shape and energy. */
function sampleAggregatePoints(limit: number, totalPoints: number, list: readonly number[], out: number[]) {
  for (let b = 0; b < limit; b += 1) {
    const start = Math.floor((b * totalPoints) / limit);
    const end = Math.max(
      start + 1,
      Math.floor(((b + 1) * totalPoints) / limit)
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

/** Samples the minimum and maximum of each bucket. */
function sampleMinMaxPoints(
  limit: number,
  totalPoints: number,
  list: readonly number[],
  out: number[],
): void {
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
}
