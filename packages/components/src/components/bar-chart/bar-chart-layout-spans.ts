/** Collects the bar spans, value ranges and stack totals of `war-bar-chart`. */
import { getPath } from './bar-chart-layout-shape.js';
import type { Accessor, BarShape } from './bar-chart-layout-shape.js';
import type { BarLayoutInput } from './bar-chart-layout.js';

export type BarSpan = Omit<BarShape, 'x' | 'y' | 'width' | 'height'>;

export interface LayoutSpans {
  slots: string[];
  slotOf: number[];
  base: number;
  spans: BarSpan[];
  ranges: [number, number][];
  values: number[];
  totals: { category: number; slot: number; value: number }[];
}

type Reach = { negative: number; positive: number; neutral: number };

/** Reads a number from a datum; empty values read as NaN. */
function getNumber(datum: unknown, key: Accessor): number {
  const raw = getPath(datum, key);
  return raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
}

/** Assigns every series a slot; stacked and overlaid series share one. */
function resolveSlots(input: BarLayoutInput) {
  const slots: string[] = [];
  const slotOf = input.stacks.map((stack, i) => {
    const axis = input.axisIndex?.[i] ?? -1;
    const over = input.overlays?.[i];
    const target = over ?? stack;
    const name =
      target === undefined ? `series:${i}` : `stack:${target}@${axis}`;
    if (!slots.includes(name)) slots.push(name);
    return slots.indexOf(name);
  });
  return { slots, slotOf };
}

/** Collects the span of one waterfall datum. */
function computeWaterfallSpan(
  input: BarLayoutInput,
  acc: LayoutSpans,
  cursor: { running: number },
  datum: unknown,
  category: number,
): void {
  const value = getNumber(datum, input.keys[0]!);
  if (!Number.isFinite(value)) return;
  const role = input.waterfall!(datum);
  const from = role === 'delta' ? cursor.running : acc.base;
  const to = role === 'delta' ? cursor.running + value : cursor.running;
  cursor.running = to;
  acc.values.push(from, to);
  acc.spans.push({
    id: `${category}-0`,
    category,
    series: 0,
    datum,
    value: role === 'delta' ? value : to,
    kind: role === 'delta' ? (value < 0 ? 'decrease' : 'increase') : role,
  });
  acc.ranges.push([from, to]);
}

/** Computes the order in which the series of one datum are stacked. */
function computeSeriesOrder(input: BarLayoutInput, datum: unknown): number[] {
  const order = input.keys.map((_, i) => i);
  if (input.stackOrder === 'reverse') order.reverse();
  else if (input.stackOrder && input.stackOrder !== 'none') {
    const sign = input.stackOrder === 'ascending' ? 1 : -1;
    order.sort(
      (a, b) =>
        sign *
        (getNumber(datum, input.keys[a]!) - getNumber(datum, input.keys[b]!)),
    );
  }
  return order;
}

/** Creates the running reach of a diverging stack, or undefined when not diverging. */
function createDivergeReach(
  input: BarLayoutInput,
  datum: unknown,
  order: number[],
): Reach | undefined {
  const side = input.diverge;
  if (!side) return undefined;
  const neutral = order.reduce(
    (sum, i) =>
      side.sides[i] === 'neutral'
        ? sum + (getNumber(datum, input.keys[i]!) || 0)
        : sum,
    0,
  );
  // Neutral responses straddle the centre, or sit to its right.
  const reach = { negative: 0, positive: 0, neutral: 0 };
  if (side.neutralSplit) {
    reach.negative = -neutral / 2;
    reach.positive = neutral / 2;
    reach.neutral = -neutral / 2;
  } else reach.positive = neutral;
  return reach;
}

/** Collects the span of one series of a diverging stack. */
function computeDivergeSpan(
  input: BarLayoutInput,
  acc: LayoutSpans,
  reach: Reach,
  at: { datum: unknown; category: number; series: number; value: number },
): void {
  const { datum, category, series, value } = at;
  const role = input.diverge!.sides[series] ?? 'positive';
  const from = reach[role];
  const to =
    role === 'negative' ? from - Math.abs(value) : from + Math.abs(value);
  reach[role] = to;
  acc.values.push(from, to);
  acc.spans.push({
    id: `${category}-${series}`,
    category,
    series,
    datum,
    value,
  });
  acc.ranges.push([from, to]);
}

/** Adds a stacked value to the running total of its category and slot. */
function applyStackTotal(
  acc: LayoutSpans,
  category: number,
  slot: number,
  value: number,
): void {
  const total = acc.totals.find(
    (t) => t.category === category && t.slot === slot,
  );
  if (total) total.value += value;
  else acc.totals.push({ category, slot, value });
}

/** Collects the span of one plain, range or stacked series value. */
function computeBarSpan(
  input: BarLayoutInput,
  acc: LayoutSpans,
  sums: { up: number[]; down: number[] },
  at: { datum: unknown; category: number; series: number; value: number },
): void {
  const { datum, category, series, value } = at;
  const slot = acc.slotOf[series]!;
  const stacked =
    input.stacks[series] !== undefined &&
    input.overlays?.[series] === undefined;
  const lowKey = input.lowKeys?.[series];
  let from = acc.base;
  let to = value;
  let low: number | undefined;
  if (lowKey !== undefined) {
    low = getNumber(datum, lowKey);
    if (!Number.isFinite(low)) return;
    from = low;
  } else if (stacked) {
    const list = value < 0 ? sums.down : sums.up;
    from = list[slot] ?? acc.base;
    to = from + value;
    list[slot] = to;
    applyStackTotal(acc, category, slot, value);
  }
  acc.values.push(from, to);
  acc.spans.push({
    id: `${category}-${series}`,
    category,
    series,
    datum,
    value,
    ...(low === undefined ? {} : { low }),
  });
  acc.ranges.push([from, to]);
}

/** Collects the spans of every series of one datum. */
function computeSeriesSpans(
  input: BarLayoutInput,
  acc: LayoutSpans,
  datum: unknown,
  category: number,
): void {
  const sums = { up: [] as number[], down: [] as number[] };
  const order = computeSeriesOrder(input, datum);
  const reach = createDivergeReach(input, datum, order);
  for (const series of order) {
    const value = getNumber(datum, input.keys[series]!);
    if (!Number.isFinite(value)) continue;
    const at = { datum, category, series, value };
    if (reach) computeDivergeSpan(input, acc, reach, at);
    else computeBarSpan(input, acc, sums, at);
  }
}

/** Collects every bar span with its value range, slot and stack total. */
export function computeLayoutSpans(input: BarLayoutInput): LayoutSpans {
  const { slots, slotOf } = resolveSlots(input);
  const acc: LayoutSpans = {
    slots,
    slotOf,
    base: input.baseline ?? 0,
    spans: [],
    ranges: [],
    values: [],
    totals: [],
  };
  const cursor = { running: acc.base };
  input.data.forEach((datum, category) => {
    if (input.waterfall)
      computeWaterfallSpan(input, acc, cursor, datum, category);
    else computeSeriesSpans(input, acc, datum, category);
  });
  return acc;
}
