/** Major and minor tick marks of the axes. */
import { nothing, svg } from 'lit';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartMinorTicks } from '../line-chart-types.js';
import {
  getTickReach,
  getTickSize,
  type DrawnAxis,
  type TickOptions,
} from './value-axis-axes.js';

/** Minor marks and lines closer than this are left out. */
export const MIN_TICK_GAP = 2;

/** The minor ticks, or none when they would sit closer than `gap` pixels. */
export function getSpacedMinor(axis: DrawnAxis, gap: number): number[] {
  const { minor = [], ticks } = axis.domain;
  const at = [...minor, ...ticks].map(axis.at).sort((a, b) => a - b);
  const isCrowded = at.some((v, i) => i > 0 && v - at[i - 1]! < gap);
  return isCrowded ? [] : minor;
}

/** One mark across an axis at `base`: `sign` points out of the plot. */
function renderMark(
  name: string,
  options: TickOptions & { color?: string; width?: number },
  place: {
    base: number;
    sign: number;
    pos: number;
    size: number;
    isX: boolean;
  },
) {
  const { base, sign, pos, size, isX } = place;
  const reach = getTickReach(options, size);
  const from = base - sign * reach.in;
  const to = base + sign * reach.out;
  const { color = options.tickStyle?.color, width = options.tickStyle?.width } =
    options;
  return svg`<line class=${name} x1=${isX ? pos : from} x2=${isX ? pos : to} y1=${isX ? from : pos} y2=${isX ? to : pos} stroke=${color ?? nothing} stroke-width=${width ?? nothing}></line>`;
}

/** The minor marks of a value axis. */
function renderMinorMarks(
  axis: DrawnAxis,
  place: { base: number; sign: number; size: number },
) {
  const { minorTicks } = axis.options;
  const look: WarLineChartMinorTicks =
    typeof minorTicks === 'object' ? minorTicks : {};
  if (!minorTicks || look.visible === false) return nothing;
  const size = look.length ?? place.size * 0.6;
  const options = {
    ...axis.options,
    ...(look.color && { color: look.color }),
    ...(look.width !== undefined && { width: look.width }),
  };
  return getSpacedMinor(axis, MIN_TICK_GAP).map((v) =>
    renderMark('minor-tick', options, {
      ...place,
      size,
      pos: axis.at(v),
      isX: false,
    }),
  );
}

/** Tick marks of one value axis. */
export function renderValueMarks(scene: LineScene, axis: DrawnAxis) {
  const size = getTickSize(axis.options);
  if (!size || axis.options.tickStyle?.visible === false) return nothing;
  const base = axis.isEnd ? scene.left + scene.pw : scene.left;
  const sign = axis.isEnd ? 1 : -1;
  return [
    ...axis.domain.ticks.map((v) =>
      renderMark('tick-mark', axis.options, {
        base,
        sign,
        size,
        pos: axis.at(v),
        isX: false,
      }),
    ),
    renderMinorMarks(axis, { base, sign, size }),
  ];
}

/** Tick marks under the category positions. */
export function renderCategoryMarks(scene: LineScene) {
  const options = scene.chart.xAxis ?? {};
  const size = getTickSize(options);
  if (!size || options.tickStyle?.visible === false) return nothing;
  const base = scene.top + scene.ph;
  return scene.cats.map((_, i) =>
    renderMark('tick-mark', options, {
      base,
      sign: 1,
      size,
      pos: scene.xAt(i),
      isX: true,
    }),
  );
}
