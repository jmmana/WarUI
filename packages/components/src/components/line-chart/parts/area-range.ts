/** `xRange`: the part of the x axis a fill covers, cut exactly by a clip path. */
import { svg } from 'lit';
import type { LineXRange } from '../line-chart-fill-types.js';

/** A category label, a number or a date as one comparable number. */
function getValue(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : Date.parse(String(value));
}

/**
 * The position, in categories, of one end of a range: the category itself, or
 * between the two whose values surround it.
 */
export function getRangePosition(
  value: string | number,
  categories: readonly string[],
): number {
  const exact = categories.indexOf(String(value));
  if (exact >= 0) return exact;
  const wanted = getValue(value);
  const values = categories.map(getValue);
  if (values.some(Number.isNaN) || Number.isNaN(wanted)) {
    const index = Number(value);
    return Number.isFinite(index) ? index : NaN;
  }
  const after = values.findIndex((v) => v > wanted);
  if (after === 0) return -1;
  if (after < 0) return categories.length;
  const before = values[after - 1]!;
  return after - 1 + (wanted - before) / (values[after]! - before);
}

/** The pixel of a position in categories, between the pixels of its neighbours. */
export function getRangePixel(
  position: number,
  xAt: (index: number) => number,
  count: number,
): number {
  const last = count - 1;
  const at = Math.max(0, Math.min(last, position));
  const low = Math.floor(at);
  const x = xAt(low) + (xAt(Math.min(last, low + 1)) - xAt(low)) * (at - low);
  // Outside the data there is nothing to draw: one category further is enough.
  const step = count > 1 ? Math.abs(xAt(1) - xAt(0)) : 0;
  return position < 0 ? x - step : position > last ? x + step : x;
}

/** The fill content, clipped to its range; as it is without one. */
export function renderClipped(
  content: unknown,
  range: LineXRange | undefined,
  id: string,
  categories: readonly string[],
  xAt: (index: number) => number,
): unknown {
  if (!range) return content;
  const count = categories.length;
  const [start, end] = range.map((value, side) =>
    value === null
      ? side === 0
        ? -1
        : count
      : getRangePosition(value, categories),
  );
  const ends = [start!, end!].sort((a, b) => a - b);
  const [a, b] = ends.map((p) => getRangePixel(p, xAt, count));
  return svg`<clipPath id=${id}><rect x=${Math.min(a!, b!)} y="-10000" width=${Math.abs(b! - a!)} height="20000"></rect></clipPath><g clip-path=${`url(#${id})`}>${content}</g>`;
}
