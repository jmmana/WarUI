export interface DataBarOptions {
  readonly min: number;
  readonly max: number;
  /** When the range crosses zero the bar grows from the zero line. Defaults to true. */
  readonly zeroBased?: boolean;
}

export interface DataBar {
  /** Where the bar starts, as a percentage of the cell width. */
  readonly offset: number;
  /** Bar length as a percentage of the cell width. */
  readonly width: number;
  readonly negative: boolean;
}

/** Geometry of an in-cell bar for a value. Out-of-range values are clamped, blanks give an empty bar. */
export function dataBar(
  value: number | null | undefined,
  options: DataBarOptions,
): DataBar {
  const { min, max } = options;
  if (
    value === null ||
    value === undefined ||
    Number.isNaN(value) ||
    max <= min
  )
    return { offset: 0, width: 0, negative: false };
  const v = Math.min(max, Math.max(min, value));
  const zero =
    options.zeroBased === false ? min : Math.min(max, Math.max(min, 0));
  const span = max - min;
  const a = ((Math.min(v, zero) - min) / span) * 100;
  const b = ((Math.max(v, zero) - min) / span) * 100;
  return { offset: round(a), width: round(b - a), negative: v < zero };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Text alternative: the bar is decoration, the value stays readable. */
export function dataBarLabel(
  value: number | null | undefined,
  options: DataBarOptions,
): string {
  if (value === null || value === undefined) return '';
  const pct = Math.round(
    ((Math.min(options.max, Math.max(options.min, value)) - options.min) /
      (options.max - options.min)) *
      100,
  );
  return `${String(value)} (${String(pct)}% of the range)`;
}
