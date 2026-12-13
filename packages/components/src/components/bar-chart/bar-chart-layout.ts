/** Pure geometry of `war-bar-chart`: scales, ticks and bar rectangles. */
import { breakTicks, breakUnit, normalizeBreaks } from './bar-chart-breaks.js';
import { durationTicks, timeTicks } from './bar-chart-time.js';
import type { WarBarChartValueAxisRef } from './bar-chart-annotation-types.js';
import { alignDomain, syncZero, ticksAt } from './bar-chart-axes.js';
import { customScale } from './bar-chart-scales.js';
import type {
  WarBarChartCategoryAxis,
  WarBarChartPadding,
  WarBarChartValueAxis,
} from './bar-chart-types.js';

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
  /** Start of a floating range bar. */
  low?: number;
  /** Role of a waterfall bar. */
  kind?: 'increase' | 'decrease' | 'subtotal' | 'total';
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

/** Domain and ticks of the value axis. */
export function valueTicks(
  min: number,
  max: number,
  count: number,
  axis: WarBarChartValueAxis,
): { low: number; high: number; ticks: number[] } {
  if (axis.type === 'time' || axis.type === 'duration') {
    const low = axis.min ?? min;
    const high = axis.max ?? (max > low ? max : low + 1);
    const ticks =
      axis.type === 'time'
        ? timeTicks(low, high, count, axis.timeZone ?? 'UTC', axis.timeInterval)
        : durationTicks(low, high, count);
    return { low, high, ticks };
  }
  if (axis.type === 'log') {
    const low = axis.min && axis.min > 0 ? axis.min : 1;
    const top = Math.ceil(Math.log10(Math.max(axis.max ?? max, low * 10)));
    const first = Math.floor(Math.log10(low));
    const ticks = Array.from(
      { length: top - first + 1 },
      (_, i) => 10 ** (first + i),
    );
    return { low: ticks[0]!, high: ticks.at(-1)!, ticks };
  }
  const custom = customScale(axis.type)?.({
    min,
    max,
    constant: axis.symlogConstant,
  });
  if (custom) {
    const [from, to] = custom.nice?.(min, max) ?? [min, max];
    const low = axis.min ?? (axis.nice === false ? min : from);
    const high = axis.max ?? (axis.nice === false ? max : to);
    return { low, high, ticks: custom.ticks(low, high, count) };
  }
  const span = max - min || 1;
  const extra = span * (axis.padding ?? 0);
  const from = axis.min ?? (min < 0 ? min - extra : min);
  const to = axis.max ?? (max > 0 ? max + extra : max);
  const nice = niceTicks(from, to, count);
  const low = axis.min ?? (axis.nice === false ? from : nice[0]!);
  const high = axis.max ?? (axis.nice === false ? to : nice.at(-1)!);
  let ticks = axis.tickValues;
  const step = axis.tickInterval;
  if (!ticks && step && step > 0) {
    const start = Math.ceil(low / step);
    const length = Math.floor(high / step) - start + 1;
    ticks = Array.from({ length: Math.min(200, length) }, (_, i) =>
      Number(((start + i) * step).toPrecision(12)),
    );
  }
  ticks ??= niceTicks(low, high, count);
  return {
    low,
    high: high === low ? low + 1 : high,
    ticks: ticks.filter((t) => t >= low && t <= high),
  };
}

export function barLayout(input: {
  data: readonly unknown[];
  keys: readonly Accessor[];
  /** Accessor of the start of a range bar, per series. */
  lowKeys?: readonly (Accessor | undefined)[];
  /** Stack name per series; `undefined` places the series side by side. */
  stacks: readonly (string | undefined)[];
  stackOrder?: 'none' | 'reverse' | 'ascending' | 'descending';
  /** Stack a series overlays: it takes that stack's slot and adds nothing to its totals. */
  overlays?: readonly (string | undefined)[];
  /** Share of the slot a series fills, centred on it. */
  widthRatios?: readonly (number | undefined)[];
  horizontal: boolean;
  /** Category labels of horizontal bars sit on the right. */
  categoryEnd?: boolean;
  /** Labels of vertical bars sit above the plot. */
  categoryTop?: boolean;
  /** Height of the labels of vertical bars. */
  categoryRoom?: number;
  /** Extra room for the labels of parent levels. */
  levelRoom?: number;
  width: number;
  height: number;
  ratio: number;
  tickCount: number;
  labelLength: (ticks: number[]) => number;
  categoryAxis?: WarBarChartCategoryAxis;
  valueAxis?: WarBarChartValueAxis;
  padding?: number | WarBarChartPadding;
  gapRatio?: number;
  outerRatio?: number;
  barPadding?: number;
  overlap?: number;
  barWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  baseline?: number;
  minLength?: number;
  collapse?: boolean;
  /** Floats each bar from the running total of the first series. */
  /** Centres stacks: `negative` series extend one way, `positive` the other. */
  diverge?: {
    sides: ('negative' | 'neutral' | 'positive' | undefined)[];
    neutralSplit: boolean;
  };
  waterfall?: (datum: unknown) => 'delta' | 'subtotal' | 'total';
  /** Extra value axes that series can be bound to. */
  valueAxes?: WarBarChartValueAxisRef[];
  /** Index into `valueAxes` per series; -1 is the primary axis. */
  axisIndex?: number[];
  /** Axes of one group share the position of zero. */
  syncZero?: boolean;
  /** Secondary ticks line up with the primary ticks. */
  alignTicks?: boolean;
}) {
  const { data, keys, stacks, horizontal, width, height } = input;
  const categoryAxis = input.categoryAxis ?? {};
  const valueAxis = input.valueAxis ?? {};
  const log = valueAxis.type === 'log';
  const slots: string[] = [];
  const slotOf = stacks.map((stack, i) => {
    const axis = input.axisIndex?.[i] ?? -1;
    const over = input.overlays?.[i];
    const target = over ?? stack;
    const name =
      target === undefined ? `series:${i}` : `stack:${target}@${axis}`;
    if (!slots.includes(name)) slots.push(name);
    return slots.indexOf(name);
  });
  const base = input.baseline ?? 0;
  const spans: Omit<BarShape, 'x' | 'y' | 'width' | 'height'>[] = [];
  const ranges: [number, number][] = [];
  const values: number[] = [];
  const totals: { category: number; slot: number; value: number }[] = [];
  const read = (datum: unknown, key: Accessor) => {
    const raw = readPath(datum, key);
    return raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
  };
  let running = base;
  data.forEach((datum, category) => {
    if (input.waterfall) {
      const value = read(datum, keys[0]!);
      if (!Number.isFinite(value)) return;
      const role = input.waterfall(datum);
      const from = role === 'delta' ? running : base;
      const to = role === 'delta' ? running + value : running;
      running = to;
      values.push(from, to);
      spans.push({
        id: `${category}-0`,
        category,
        series: 0,
        datum,
        value: role === 'delta' ? value : to,
        kind: role === 'delta' ? (value < 0 ? 'decrease' : 'increase') : role,
      });
      ranges.push([from, to]);
      return;
    }
    const up: number[] = [];
    const down: number[] = [];
    const order = keys.map((_, i) => i);
    if (input.stackOrder === 'reverse') order.reverse();
    else if (input.stackOrder && input.stackOrder !== 'none') {
      const sign = input.stackOrder === 'ascending' ? 1 : -1;
      order.sort(
        (a, b) => sign * (read(datum, keys[a]!) - read(datum, keys[b]!)),
      );
    }
    const side = input.diverge;
    const neutral = side
      ? order.reduce(
          (sum, i) =>
            side.sides[i] === 'neutral'
              ? sum + (read(datum, keys[i]!) || 0)
              : sum,
          0,
        )
      : 0;
    // Neutral responses straddle the centre, or sit to its right.
    const reach = { negative: 0, positive: 0, neutral: 0 };
    if (side?.neutralSplit) {
      reach.negative = -neutral / 2;
      reach.positive = neutral / 2;
      reach.neutral = -neutral / 2;
    } else reach.positive = neutral;
    for (const series of order) {
      const value = read(datum, keys[series]!);
      if (!Number.isFinite(value)) continue;
      const slot = slotOf[series]!;
      if (side) {
        const role = side.sides[series] ?? 'positive';
        const from = reach[role];
        const to =
          role === 'negative' ? from - Math.abs(value) : from + Math.abs(value);
        reach[role] = to;
        values.push(from, to);
        spans.push({
          id: `${category}-${series}`,
          category,
          series,
          datum,
          value,
        });
        ranges.push([from, to]);
        continue;
      }
      const stacked =
        stacks[series] !== undefined && input.overlays?.[series] === undefined;
      const lowKey = input.lowKeys?.[series];
      let from = base;
      let to = value;
      let low: number | undefined;
      if (lowKey !== undefined) {
        low = read(datum, lowKey);
        if (!Number.isFinite(low)) continue;
        from = low;
      } else if (stacked) {
        const sums = value < 0 ? down : up;
        from = sums[slot] ?? base;
        to = from + value;
        sums[slot] = to;
        const total = totals.find(
          (t) => t.category === category && t.slot === slot,
        );
        if (total) total.value += value;
        else totals.push({ category, slot, value });
      }
      values.push(from, to);
      spans.push({
        id: `${category}-${series}`,
        category,
        series,
        datum,
        value,
        ...(low === undefined ? {} : { low }),
      });
      ranges.push([from, to]);
    }
  });
  const timed = valueAxis.type === 'time' || valueAxis.type === 'duration';
  const includeZero =
    valueAxis.includeZero ?? (timed ? false : input.lowKeys?.every((k) => !k));
  const axisIndexOf = (series: number) => input.axisIndex?.[series] ?? -1;
  const extents = new Map<number, number[]>();
  ranges.forEach((range, i) => {
    const k = axisIndexOf(spans[i]!.series);
    extents.set(k, [...(extents.get(k) ?? []), ...range]);
  });
  const specs = input.valueAxes ?? [];
  const bound = [...extents.keys()].filter((k) => k >= 0 && specs[k]).sort();
  const own = bound.length ? [...(extents.get(-1) ?? [])] : values;
  if (includeZero !== false) own.push(base);
  const primary = valueTicks(
    own.length ? Math.min(...own) : 0,
    own.length ? Math.max(...own) : 0,
    input.tickCount,
    valueAxis,
  );
  let { low, high, ticks } = primary;
  const linear = (type: string | undefined) => !type || type === 'linear';
  const second = bound.map((k) => {
    const spec = specs[k]!;
    const vals = [...(extents.get(k) ?? [])];
    if (includeZero !== false) vals.push(base);
    const view = valueTicks(
      vals.length ? Math.min(...vals) : 0,
      vals.length ? Math.max(...vals) : 0,
      input.tickCount,
      { type: spec.type, min: spec.min, max: spec.max },
    );
    return { index: k, spec, ...view };
  });
  const warnings: { code: string; axes: string[] }[] = [];
  // Shared zero line, per group; the primary axis is in the group `*` and in valueAxis.syncGroup.
  const groups = new Map<string, number[]>();
  const join = (group: string | undefined, k: number) => {
    if (group) groups.set(group, [...(groups.get(group) ?? []), k]);
  };
  if (linear(valueAxis.type)) {
    if (input.syncZero) join('*', -1);
    join(valueAxis.syncGroup, -1);
  }
  for (const a of second) {
    if (!linear(a.spec.type)) continue;
    if (input.syncZero) join('*', a.index);
    join(a.spec.syncGroup, a.index);
  }
  const stepOf = (list: number[]) =>
    list.length > 1 ? Math.abs(list[1]! - list[0]!) : 0;
  for (const [, members] of groups) {
    if (members.length < 2) continue;
    const domain = (k: number) =>
      k === -1
        ? {
            low,
            high,
            fixedLow: valueAxis.min !== undefined,
            fixedHigh: valueAxis.max !== undefined,
          }
        : (() => {
            const a = second.find((x) => x.index === k)!;
            return {
              low: a.low,
              high: a.high,
              fixedLow: a.spec.min !== undefined,
              fixedHigh: a.spec.max !== undefined,
            };
          })();
    const result = syncZero(members.map(domain));
    if (result.conflict)
      warnings.push({
        code: 'zero-sync-conflict',
        axes: members.map((k) => (k === -1 ? 'primary' : specs[k]!.id)),
      });
    members.forEach((k, i) => {
      const d = result.domains[i]!;
      if (k === -1) {
        const step = stepOf(ticks);
        low = d.low;
        high = d.high;
        if (step) ticks = ticksAt(low, high, step);
      } else {
        const a = second.find((x) => x.index === k)!;
        const step = stepOf(a.ticks);
        a.low = d.low;
        a.high = d.high;
        if (step) a.ticks = ticksAt(a.low, a.high, step);
      }
    });
  }
  // Ticks of secondary axes on the grid of the primary axis.
  for (const a of second) {
    if (!linear(a.spec.type) || !linear(valueAxis.type)) continue;
    const target =
      a.spec.alignTo && a.spec.alignTo !== 'primary'
        ? second.find((x) => x.spec.id === a.spec.alignTo)
        : input.alignTicks || a.spec.alignTo === 'primary'
          ? { low, high, ticks }
          : undefined;
    if (!target || target.ticks.length < 2) continue;
    const zero = target.ticks.findIndex((t) => Math.abs(t) < 1e-9);
    const shared =
      input.syncZero ||
      (a.spec.syncGroup && a.spec.syncGroup === valueAxis.syncGroup);
    const aligned = alignDomain(
      {
        low: a.low,
        high: a.high,
        fixedLow: a.spec.min !== undefined,
        fixedHigh: a.spec.max !== undefined,
      },
      target.ticks.length,
      shared && zero > 0 && a.low < 0 ? zero : undefined,
    );
    a.low = aligned.low;
    a.high = aligned.high;
    a.ticks = aligned.ticks;
  }
  const pad =
    typeof input.padding === 'number'
      ? {
          top: input.padding,
          right: input.padding,
          bottom: input.padding,
          left: input.padding,
        }
      : (input.padding ?? {});
  const levelRoom = input.levelRoom ?? 0;
  const labels =
    Math.min(
      width / 3,
      Math.min(
        input.labelLength(ticks) * 7,
        horizontal ? (categoryAxis.maxWidth ?? Infinity) : Infinity,
      ) + 12,
    ) + (horizontal ? levelRoom : 0);
  const valueTitle = valueAxis.title ? 18 : 0;
  const categoryTitle = categoryAxis.title ? 18 : 0;
  const atEnd = valueAxis.position === 'end';
  const flip = horizontal && input.categoryEnd;
  const startRoom = horizontal
    ? flip
      ? 40
      : labels + categoryTitle
    : atEnd
      ? 8
      : labels + valueTitle;
  const endRoom = horizontal
    ? flip
      ? labels + categoryTitle
      : 40
    : atEnd
      ? labels + valueTitle
      : 8;
  const categoryRoom = horizontal ? 24 : (input.categoryRoom ?? 24) + levelRoom;
  const onTop = !horizontal && input.categoryTop;
  const bottomRoom = onTop
    ? 12
    : categoryRoom + (horizontal ? valueTitle : categoryTitle);
  // Further axes stack outward from the primary axis on their side.
  const seed = { start: 0, end: 0 };
  if (horizontal) seed.start = 16 + valueTitle;
  else seed[atEnd ? 'end' : 'start'] = labels + valueTitle;
  const room = { ...seed };
  const placedAxes = second.map((a) => {
    const side = a.spec.position ?? 'end';
    const width_ =
      a.spec.visible === false
        ? 0
        : Math.min(width / 4, input.labelLength(a.ticks) * 7 + 12) +
          (a.spec.title ? 18 : 0);
    const gapPx = room[side] ? (a.spec.gap ?? 8) : 0;
    const distance = room[side] + gapPx + (a.spec.offset ?? 0);
    room[side] = distance + width_;
    return { ...a, side, distance, size: width_ };
  });
  const primarySide =
    (valueAxis.position === 'end') === !horizontal ? 'end' : 'start';
  const extra = { start: room.start - seed.start, end: room.end - seed.end };
  const left = startRoom + (!horizontal ? extra.start : 0) + (pad.left ?? 0);
  const top =
    16 +
    (pad.top ?? 0) +
    (onTop ? categoryRoom + categoryTitle - 16 : 0) +
    (horizontal ? extra.end : 0);
  const rightRoom = endRoom + (!horizontal ? extra.end : 0);
  const lowerRoom = bottomRoom + (horizontal ? extra.start : 0);
  const plot = {
    x: left,
    y: top,
    width: Math.max(0, width - left - rightRoom - (pad.right ?? 0)),
    height: Math.max(0, height - top - lowerRoom - (pad.bottom ?? 0)),
  };
  const custom = customScale(valueAxis.type)?.({
    min: low,
    max: high,
    constant: valueAxis.symlogConstant,
  });
  const axisBreaks = normalizeBreaks(valueAxis.breaks, low, high).breaks;
  const plotLength = horizontal ? plot.width : plot.height;
  const removed = axisBreaks.reduce((sum, b) => sum + b.to - b.from, 0);
  const gapPx = axisBreaks.reduce((sum, b) => sum + (b.gapSize ?? 12), 0);
  const gapUnits =
    axisBreaks.length && plotLength > gapPx
      ? ((high - low - removed) * (gapPx / axisBreaks.length)) /
        (plotLength - gapPx)
      : 0;
  const broken = axisBreaks.length
    ? breakUnit(axisBreaks, gapUnits)
    : undefined;
  const unit = (v: number) =>
    broken
      ? broken(v)
      : custom
        ? custom.map(v)
        : log
          ? Math.log10(Math.max(v, low))
          : v;
  const scale = (value: number) => {
    let share = (unit(value) - unit(low)) / (unit(high) - unit(low));
    if (valueAxis.reverse) share = 1 - share;
    return horizontal
      ? plot.x + share * plot.width
      : plot.y + plot.height - share * plot.height;
  };
  const scaleOf = (a: (typeof placedAxes)[number]) => {
    const own = customScale(a.spec.type)?.({ min: a.low, max: a.high });
    const isLog = a.spec.type === 'log';
    const u = (v: number) =>
      own ? own.map(v) : isLog ? Math.log10(Math.max(v, a.low)) : v;
    return (value: number) => {
      const share = (u(value) - u(a.low)) / (u(a.high) - u(a.low));
      return horizontal
        ? plot.x + share * plot.width
        : plot.y + plot.height - share * plot.height;
    };
  };
  const axes = placedAxes.map((a) => ({
    id: a.spec.id,
    index: a.index,
    side: a.side,
    distance: a.distance,
    size: a.size,
    visible: a.spec.visible !== false,
    low: a.low,
    high: a.high,
    ticks: a.ticks,
    scale: scaleOf(a),
  }));
  const scaleFor = (series: number) => {
    const k = axisIndexOf(series);
    return k < 0 ? scale : (axes.find((a) => a.index === k)?.scale ?? scale);
  };
  const length = horizontal ? plot.height : plot.width;
  const count = Math.max(1, data.length);
  const outer = Math.max(0, categoryAxis.paddingOuter ?? input.outerRatio ?? 0);
  const band = length / (count + outer * 2);
  const gap = categoryAxis.paddingInner ?? input.gapRatio;
  const ratio = Math.min(
    1,
    Math.max(0.05, gap === undefined ? input.ratio || 0.8 : 1 - gap),
  );
  const start = (horizontal ? plot.y : plot.x) + band * outer;
  const bandStart = (category: number) =>
    start +
    band * (categoryAxis.reverse ? data.length - 1 - category : category);
  const overlap = Math.min(1, Math.max(0, input.overlap ?? 0));
  const place = (category: number, slot: number) => {
    // With collapsed slots, series without a value give their room away.
    const used = input.collapse
      ? [
          ...new Set(
            spans
              .filter((s) => s.category === category)
              .map((s) => slotOf[s.series]!),
          ),
        ].sort((a, b) => a - b)
      : slots.map((_, i) => i);
    const n = Math.max(1, used.length);
    const room = band * ratio;
    const step = room / (n - (n - 1) * overlap);
    let thickness = input.barWidth ?? step * (1 - (input.barPadding ?? 0));
    thickness = Math.min(thickness, input.maxWidth ?? Infinity);
    thickness = Math.max(thickness, input.minWidth ?? 0);
    const advance =
      input.barWidth === undefined && input.maxWidth === undefined
        ? step * (1 - overlap)
        : thickness * (1 - overlap) + step * (input.barPadding ?? 0);
    const groupSize = advance * (n - 1) + thickness;
    const offset =
      bandStart(category) +
      (band - groupSize) / 2 +
      advance * Math.max(0, used.indexOf(slot));
    return { offset, thickness };
  };
  const shapes: BarShape[] = spans.map((span, i) => {
    const [from, to] = ranges[i]!;
    const own = scaleFor(span.series);
    const a = own(from);
    let b = own(to);
    const min = input.minLength ?? 0;
    if (span.value !== 0 && Math.abs(b - a) < min) {
      const towardsHigh = to >= from !== Boolean(valueAxis.reverse);
      const sign = towardsHigh === horizontal ? 1 : -1;
      b = a + sign * min;
    }
    const { offset, thickness } = place(span.category, slotOf[span.series]!);
    const near = Math.min(a, b);
    const size = Math.abs(a - b);
    const ratio = input.widthRatios?.[span.series];
    const fit = ratio === undefined ? 1 : Math.max(0, Math.min(1, ratio));
    const across = thickness * fit;
    const start = offset + (thickness - across) / 2;
    return horizontal
      ? { ...span, x: near, y: start, width: size, height: across }
      : { ...span, x: start, y: near, width: across, height: size };
  });
  const stackTotals = totals.map((t) => {
    const { offset, thickness } = place(t.category, t.slot);
    return {
      category: t.category,
      value: t.value,
      along: offset + thickness / 2,
      end: scale(base + t.value),
    };
  });
  return {
    shapes,
    ticks: axisBreaks.length ? breakTicks(ticks, axisBreaks) : ticks,
    breaks: axisBreaks,
    axes,
    primarySide,
    warnings,
    scale,
    plot,
    band,
    bandStart,
    stackTotals,
    low,
    high,
  };
}
