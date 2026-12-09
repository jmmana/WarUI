/** Input hardening of `war-bar-chart`: unsafe keys and resource limits. */

const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);

export interface WarBarChartLimits {
  maxDataPoints?: number;
  maxSeries?: number;
  maxLabelLength?: number;
  /** Longest tooltip template, in characters. */
  maxTemplateLength?: number;
}

export interface LimitHit {
  limit: keyof WarBarChartLimits;
  max: number;
  actual: number;
}

/** Copies plain objects and arrays with own, safe keys only. */
export function cleanOptions<T>(value: T, ignored: string[] = []): T {
  if (Array.isArray(value))
    return (value as unknown[]).map((item) => cleanOptions(item, ignored)) as T;
  if (
    typeof value !== 'object' ||
    value === null ||
    Object.getPrototypeOf(value) !== Object.prototype
  )
    return value;
  const copy: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    if (UNSAFE.has(key)) ignored.push(key);
    else
      copy[key] = cleanOptions(
        (value as Record<string, unknown>)[key],
        ignored,
      );
  }
  return copy as T;
}

/** Truncates a label to `max` characters, ending with an ellipsis. */
export function clipLabel(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, Math.max(0, max - 1))}…` : text;
}

/** Applies the limits to the input; returns what was cut. */
export function applyLimits<R extends { category: string }>(
  rows: R[],
  seriesCount: number,
  limits: WarBarChartLimits,
): { rows: R[]; series: number; hits: LimitHit[] } {
  const hits: LimitHit[] = [];
  let out = rows;
  let series = seriesCount;
  const { maxDataPoints, maxSeries, maxLabelLength } = limits;
  if (maxSeries !== undefined && series > maxSeries) {
    hits.push({ limit: 'maxSeries', max: maxSeries, actual: series });
    series = maxSeries;
  }
  if (maxDataPoints !== undefined && out.length * series > maxDataPoints) {
    const keep = Math.max(0, Math.floor(maxDataPoints / Math.max(1, series)));
    hits.push({
      limit: 'maxDataPoints',
      max: maxDataPoints,
      actual: out.length * series,
    });
    out = out.slice(0, keep);
  }
  if (maxLabelLength !== undefined) {
    const longest = Math.max(0, ...out.map((r) => r.category.length));
    if (longest > maxLabelLength) {
      hits.push({
        limit: 'maxLabelLength',
        max: maxLabelLength,
        actual: longest,
      });
      out = out.map((r) => ({
        ...r,
        category: clipLabel(r.category, maxLabelLength),
      }));
    }
  }
  return { rows: out, series, hits };
}
