import { clamp } from './gauge-core.js';
import {
  registerGaugeGeometry,
  type WarGaugeGeometryInput,
} from './gauge-geometry.js';

/** Geometry of the bar gauge. Importing this module registers the shape. */
export function linearGeometry(input: WarGaugeGeometryInput) {
  const { pad, extra, thickness, reverse, vertical } = input;
  const at = (ratio: number) => (reverse ? 1 - ratio : ratio);
  const length = 200;
  // Offsets grow from the far side of the bar towards the tick side.
  const point = (ratio: number, offset: number): [number, number] =>
    vertical
      ? [offset, length * (1 - at(ratio))]
      : [length * at(ratio), offset];
  const band = (
    from: number,
    to: number,
    o0: number,
    o1: number,
    corner = 0,
  ) => {
    const [x0, y0] = point(from, o0);
    const [x1, y1] = point(to, o1);
    const x = Math.min(x0, x1);
    const y = Math.min(y0, y1);
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    if (w < 0.01 || h < 0.01) return '';
    const c = Math.min(corner, w / 2, h / 2);
    return `M ${x + c} ${y} h ${w - 2 * c} q ${c} 0 ${c} ${c} v ${h - 2 * c} q 0 ${c} ${-c} ${c} h ${2 * c - w} q ${-c} 0 ${-c} ${-c} v ${2 * c - h} q 0 ${-c} ${c} ${-c} Z`;
  };
  const side = thickness + extra + 8;
  const view = vertical
    ? { x: -pad, y: -pad, width: side + 2 * pad, height: length + 2 * pad }
    : {
        x: -pad - 6,
        y: -pad - 4,
        width: length + 2 * pad + 12,
        height: side + 2 * pad,
      };
  return {
    linear: true as const,
    thickness,
    inner: 0,
    outer: thickness,
    view,
    point,
    band,
    angle: () => (vertical ? 90 : 0),
    ratioAt: (x: number, y: number) =>
      at(clamp(vertical ? 1 - y / length : x / length, 0, 1)),
  };
}

registerGaugeGeometry('linear', linearGeometry);
