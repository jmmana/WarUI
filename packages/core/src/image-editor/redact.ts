/**
 * Redaction of raw pixels. Every pixel that the shape touches is overwritten,
 * so no partly covered (anti-aliased) pixel keeps any of the original.
 */
import { segmentDistance } from './annotations.js';
import type { Point } from './geometry.js';

export interface RedactOptions {
  mode: 'solid' | 'pixelate';
  /** `#rrggbb` for `solid`; alpha is always full. */
  color?: string;
  /** Side of a pixelation block. */
  block?: number;
  /** Also cover pixels this close to the shape. */
  pad?: number;
}

/** Whether a point is inside a convex polygon. */
function inside([x, y]: Point, polygon: readonly Point[]): boolean {
  let sign = 0;
  for (let i = 0; i < polygon.length; i++) {
    const [ax, ay] = polygon[i]!;
    const [bx, by] = polygon[(i + 1) % polygon.length]!;
    const side = Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
    if (side && sign && side !== sign) return false;
    sign ||= side;
  }
  return true;
}

/** Red, green and blue of a `#rgb` or `#rrggbb` colour. */
export function rgbOf(color: string): [number, number, number] {
  const hex = color.slice(1);
  const full = hex.length < 6 ? [...hex].map((c) => c + c).join('') : hex;
  const value = parseInt(full.slice(0, 6), 16) || 0;
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** The colour of each block: the average of the original pixels under it. */
function blockColors(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  block: number,
): (x: number, y: number) => number[] {
  const columns = Math.ceil(width / block);
  const sums = new Float64Array(columns * Math.ceil(height / block) * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (Math.floor(y / block) * columns + Math.floor(x / block)) * 4;
      const i = (y * width + x) * 4;
      sums[at] = sums[at]! + data[i]!;
      sums[at + 1] = sums[at + 1]! + data[i + 1]!;
      sums[at + 2] = sums[at + 2]! + data[i + 2]!;
      sums[at + 3] = sums[at + 3]! + 1;
    }
  return (x, y) => {
    const at = (Math.floor(y / block) * columns + Math.floor(x / block)) * 4;
    const count = sums[at + 3] || 1;
    return [sums[at]! / count, sums[at + 1]! / count, sums[at + 2]! / count];
  };
}

/** Destroys the pixels under a convex polygon given in pixels of `data`. */
export function redactPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  polygon: readonly Point[],
  options: RedactOptions,
): void {
  // Half the diagonal of a pixel: any square the shape touches is covered.
  const reach = Math.SQRT1_2 + (options.pad ?? 0);
  const block = Math.max(2, Math.round(options.block ?? 16));
  const solid = rgbOf(options.color ?? '#000000');
  const colorAt =
    options.mode === 'pixelate'
      ? blockColors(data, width, height, block)
      : () => solid;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p: Point = [x + 0.5, y + 0.5];
      const touched =
        inside(p, polygon) ||
        polygon.some(
          (from, i) =>
            segmentDistance(p, from, polygon[(i + 1) % polygon.length]!) <=
            reach,
        );
      if (!touched) continue;
      const i = (y * width + x) * 4;
      const [r, g, b] = colorAt(x, y);
      data[i] = r!;
      data[i + 1] = g!;
      data[i + 2] = b!;
      data[i + 3] = 255;
    }
}
