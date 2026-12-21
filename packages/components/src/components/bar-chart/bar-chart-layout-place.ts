/** Band placement, bar rectangles and stack totals of `war-bar-chart`. */
import type { BarShape } from './bar-chart-layout-shape.js';
import type { LayoutSpans } from './bar-chart-layout-spans.js';
import type { BarLayoutInput } from './bar-chart-layout.js';

type Plot = { x: number; y: number; width: number; height: number };
type Place = (
  category: number,
  slot: number,
) => { offset: number; thickness: number };

/** Computes the bar thickness and the advance between bars of one group. */
function computeBarSize(input: BarLayoutInput, step: number, overlap: number) {
  let thickness = input.barWidth ?? step * (1 - (input.barPadding ?? 0));
  thickness = Math.min(thickness, input.maxWidth ?? Infinity);
  thickness = Math.max(thickness, input.minWidth ?? 0);
  const advance =
    input.barWidth === undefined && input.maxWidth === undefined
      ? step * (1 - overlap)
      : thickness * (1 - overlap) + step * (input.barPadding ?? 0);
  return { thickness, advance };
}

/** Creates the band geometry and the per-slot bar placement. */
export function createBandPlacer(
  input: BarLayoutInput,
  acc: LayoutSpans,
  plot: Plot,
) {
  const { data, horizontal } = input;
  const categoryAxis = input.categoryAxis ?? {};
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
  const place: Place = (category, slot) => {
    // With collapsed slots, series without a value give their room away.
    const used = input.collapse
      ? [
          ...new Set(
            acc.spans
              .filter((s) => s.category === category)
              .map((s) => acc.slotOf[s.series]!),
          ),
        ].sort((a, b) => a - b)
      : acc.slots.map((_, i) => i);
    const n = Math.max(1, used.length);
    const room = band * ratio;
    const step = room / (n - (n - 1) * overlap);
    const { thickness, advance } = computeBarSize(input, step, overlap);
    const groupSize = advance * (n - 1) + thickness;
    const offset =
      bandStart(category) +
      (band - groupSize) / 2 +
      advance * Math.max(0, used.indexOf(slot));
    return { offset, thickness };
  };
  return { band, bandStart, place };
}

/** Creates the rectangle of every bar from its value range. */
export function createBarShapes(
  input: BarLayoutInput,
  acc: LayoutSpans,
  scaleFor: (series: number) => (value: number) => number,
  place: Place,
): BarShape[] {
  const { horizontal } = input;
  const valueAxis = input.valueAxis ?? {};
  return acc.spans.map((span, i) => {
    const [from, to] = acc.ranges[i]!;
    const own = scaleFor(span.series);
    const a = own(from);
    let b = own(to);
    const min = input.minLength ?? 0;
    if (span.value !== 0 && Math.abs(b - a) < min) {
      const towardsHigh = to >= from !== Boolean(valueAxis.reverse);
      const sign = towardsHigh === horizontal ? 1 : -1;
      b = a + sign * min;
    }
    const { offset, thickness } = place(
      span.category,
      acc.slotOf[span.series]!,
    );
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
}

/** Creates the total label position of every stack. */
export function createStackTotals(
  acc: LayoutSpans,
  place: Place,
  scale: (value: number) => number,
) {
  return acc.totals.map((t) => {
    const { offset, thickness } = place(t.category, t.slot);
    return {
      category: t.category,
      value: t.value,
      along: offset + thickness / 2,
      end: scale(acc.base + t.value),
    };
  });
}
