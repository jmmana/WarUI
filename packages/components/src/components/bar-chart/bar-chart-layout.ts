/** Pure geometry of `war-bar-chart`: scales, ticks and bar rectangles. */
export interface BarShape {
  id: string;
  category: number;
  series: number;
  datum: unknown;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

type Accessor = string | number | ((datum: unknown) => unknown);

/** Reads a dot path or applies a function to a datum. */
export function readPath(datum: unknown, accessor: Accessor): unknown {
  if (typeof accessor === 'function') return accessor(datum);
  return String(accessor)
    .split('.')
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      datum,
    );
}

/** Round tick values covering `min` to `max`, about `count` of them. */
export function niceTicks(min: number, max: number, count: number): number[] {
  const span = max - min || 1;
  const raw = span / Math.max(1, (count || 5) - 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  const step =
    (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) *
    power;
  const first = Math.floor(min / step);
  const last = Math.ceil((max === min ? min + 1 : max) / step);
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)),
  );
}

export function barLayout(input: {
  data: readonly unknown[];
  keys: readonly Accessor[];
  /** Stack name per series; `undefined` places the series side by side. */
  stacks: readonly (string | undefined)[];
  horizontal: boolean;
  width: number;
  height: number;
  ratio: number;
  tickCount: number;
  labelLength: (ticks: number[]) => number;
}) {
  const { data, keys, stacks, horizontal, width, height } = input;
  const slots: string[] = [];
  const slotOf = stacks.map((stack, i) => {
    const name = stack === undefined ? `series:${i}` : `stack:${stack}`;
    if (!slots.includes(name)) slots.push(name);
    return slots.indexOf(name);
  });
  const spans: Omit<BarShape, 'x' | 'y' | 'width' | 'height'>[] = [];
  const ranges: [number, number][] = [];
  let min = 0;
  let max = 0;
  data.forEach((datum, category) => {
    const up: number[] = [];
    const down: number[] = [];
    keys.forEach((key, series) => {
      const raw = readPath(datum, key);
      const value = raw === null || raw === '' ? NaN : Number(raw);
      if (!Number.isFinite(value)) return;
      const slot = slotOf[series]!;
      const sums = value < 0 ? down : up;
      const from = sums[slot] ?? 0;
      const to = from + value;
      sums[slot] = to;
      min = Math.min(min, to);
      max = Math.max(max, to);
      spans.push({
        id: `${category}-${series}`,
        category,
        series,
        datum,
        value,
      });
      ranges.push([from, to]);
    });
  });
  const ticks = niceTicks(min, max, input.tickCount);
  const low = ticks[0]!;
  const high = ticks.at(-1)!;
  const left = Math.min(width / 3, input.labelLength(ticks) * 7 + 12);
  const plot = {
    x: left,
    y: 16,
    width: Math.max(0, width - left - (horizontal ? 40 : 8)),
    height: Math.max(0, height - 16 - 24),
  };
  const scale = (value: number) => {
    const share = (value - low) / (high - low);
    return horizontal
      ? plot.x + share * plot.width
      : plot.y + plot.height - share * plot.height;
  };
  const band =
    (horizontal ? plot.height : plot.width) / Math.max(1, data.length);
  const ratio = Math.min(1, Math.max(0.05, input.ratio || 0.8));
  const thickness = (band * ratio) / Math.max(1, slots.length);
  const shapes: BarShape[] = spans.map((span, i) => {
    const [from, to] = ranges[i]!;
    const a = scale(from);
    const b = scale(to);
    const offset =
      (horizontal ? plot.y : plot.x) +
      band * span.category +
      (band * (1 - ratio)) / 2 +
      thickness * slotOf[span.series]!;
    const start = Math.min(a, b);
    const size = Math.abs(a - b);
    return horizontal
      ? { ...span, x: start, y: offset, width: size, height: thickness }
      : { ...span, x: offset, y: start, width: thickness, height: size };
  });
  return { shapes, ticks, scale, plot, band };
}
