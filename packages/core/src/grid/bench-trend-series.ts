export interface WarGridTrendPoint {
  readonly version: string;
  readonly value: number;
  readonly resultFile: string;
  readonly commit: string;
}
export interface WarGridTrendAnnotation {
  readonly afterVersion: string;
  readonly text: string;
  readonly breaksLine: boolean;
}

/** Splits the series into segments at annotations that break the trend line. */
export function trendSegments(
  points: readonly WarGridTrendPoint[],
  annotations: readonly WarGridTrendAnnotation[],
): WarGridTrendPoint[][] {
  const breaks = new Set(
    annotations.filter((a) => a.breaksLine).map((a) => a.afterVersion),
  );
  const out: WarGridTrendPoint[][] = [[]];
  for (const p of points) {
    out[out.length - 1]?.push(p);
    if (breaks.has(p.version)) out.push([]);
  }
  return out.filter((s) => s.length);
}

/** Moving average for display; raw points stay available to the caller. */
export function smoothTrend(values: readonly number[], window = 3): number[] {
  return values.map((_, i) => {
    const slice = values.slice(Math.max(0, i - window + 1), i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

/** CSV of the chart data with raw file and commit links. */
export function trendToCsv(points: readonly WarGridTrendPoint[]): string {
  return [
    'version,value,resultFile,commit',
    ...points.map((p) =>
      [p.version, p.value, p.resultFile, p.commit].join(','),
    ),
  ].join('\n');
}
