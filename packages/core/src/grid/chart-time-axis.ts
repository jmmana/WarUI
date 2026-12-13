export type GridTimeUnit = 'day' | 'week' | 'month' | 'year';

export interface GridTimePoint {
  readonly time: number;
  readonly value: number;
}

/** Position of a point along a time axis (0..1), positioned by time rather than index. */
export function gridTimePosition(
  time: number,
  min: number,
  max: number,
): number {
  return max === min ? 0 : (time - min) / (max - min);
}

export function gridTimeTicks(
  min: number,
  max: number,
  unit: GridTimeUnit,
): number[] {
  const out: number[] = [];
  const d = new Date(min);
  d.setUTCHours(0, 0, 0, 0);
  if (unit === 'month') d.setUTCDate(1);
  if (unit === 'year') d.setUTCMonth(0, 1);
  while (d.getTime() <= max) {
    if (d.getTime() >= min) out.push(d.getTime());
    if (unit === 'day') d.setUTCDate(d.getUTCDate() + 1);
    else if (unit === 'week') d.setUTCDate(d.getUTCDate() + 7);
    else if (unit === 'month') d.setUTCMonth(d.getUTCMonth() + 1);
    else d.setUTCFullYear(d.getUTCFullYear() + 1);
  }
  return out;
}

/** Tick label formatted for the locale. */
export function gridTimeTickLabel(
  time: number,
  unit: GridTimeUnit,
  locale: string,
): string {
  const opts: Intl.DateTimeFormatOptions =
    unit === 'year'
      ? { year: 'numeric' }
      : unit === 'month'
        ? { month: 'short', year: 'numeric' }
        : { day: 'numeric', month: 'short' };
  return new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(
    new Date(time),
  );
}

/** Layout of points for combination charts: every series shares one time scale. */
export function gridTimeLayout(series: readonly (readonly GridTimePoint[])[]): {
  min: number;
  max: number;
  x: number[][];
} {
  const all = series.flat().map((p) => p.time);
  const min = Math.min(...all);
  const max = Math.max(...all);
  return {
    min,
    max,
    x: series.map((s) => s.map((p) => gridTimePosition(p.time, min, max))),
  };
}
